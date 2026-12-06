// @vitest-environment node
/**
 * Mémoire de Jules, côté SERVEUR (D-101) : le serveur décide ce qui est conservable (défaut : non), le rejeu par code reprend tous les contrôles,
 * le journal ne reçoit aucun texte libre. Cas CT-AST-21, 22, 23, 26 (côté serveur), 27, 28 et 29 (liste fermée).
 */
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { FICHES } from "@/lib/assistant/fiches";
import { INTENTIONS, MEMORISABLES, MOTS_SENSIBLES } from "@/lib/assistant/intentions";
import { mots, contientRadical } from "@/lib/assistant/normalisation";
import { catalogueMemorisable, poserQuestionTiroir, rejouerParCode } from "@/lib/assistant/service";
import type { ContexteAssistant } from "@/lib/assistant/types";
import { PERSONNES, type Qui } from "./aides-assistant-fiches";

function contexte(qui: Qui, { limite = 1000, soldes = { cp: 12.5, rtt: 3 } as { cp: number | null; rtt: number | null } | null } = {}) {
  const p = PERSONNES[qui];
  const notes: Parameters<ContexteAssistant["journal"]["noter"]>[0][] = [];
  let n = 0;
  const lecture = vi.fn(async () => { throw new Error("lecture interdite pour une fiche"); });
  const c: ContexteAssistant = {
    moi: { id: p.id, profil: p.profil }, vue: p.vue,
    limiteur: { consommer: async () => ++n <= limite },
    journal: { noter: async (e) => { notes.push(e); } },
    sources: {
      // identité fictive de la personne connectée (J-ID) : lue côté serveur, jamais tapée
      identite: {
        manager: async () => ({ prenom: "Alain", nom: "TEST", poste: "Responsable", email: "a.test@entreprise.fr" }),
        contactsRh: async () => [{ prenom: "Rita", nom: "TEST", email: "r.test@entreprise.fr" }],
        valideur: async () => ({ serviceRh: true as const }), evaluateur: async () => ({ prenom: "Alain", nom: "TEST" }),
        fiche: async () => ({ poste: "Poste", service: "IT" }), equipeDirecte: async () => 2,
      },
      soldes: async () => soldes, offresEnCours: lecture as never, candidatsEnAttenteEntretien: lecture as never,
      moduleC: { entretiensARealiser: lecture as never, objectifsEnRetard: lecture as never, talentsFortPotentiel: lecture as never, campagnesIncompletes: lecture as never },
    },
  };
  return { c, notes };
}
const TOUS: Qui[] = ["rh", "rhCollab", "rhManager", "manager", "managerCollab", "collab"];
const NEUTRE = { statut: "refuse", texte: "Je n'ai pas cette information pour toi.", lignes: [], lien: null, memoire: null };

describe("Le serveur décide ce qui est conservable (contrôle 1, défaut : non)", () => {
  it("une fiche non sensible, posée avec succès, est mémorisable : code et question du serveur, jamais une réponse de donnée", async () => {
    const { c } = contexte("rh");
    const r = await poserQuestionTiroir(c, "Où créer une offre d'emploi ?");
    expect(r.memoire).toEqual({ code: "FICHE_01", question: "Où créer une offre ?", donnees: false });
  });
  it("le texte tapé n'apparaît pas dans ce qui est mémorisable : la question vient de la liste fermée", async () => {
    const { c } = contexte("collab");
    const r = await poserQuestionTiroir(c, "dis moi comment poser un congé pour Paul DURAND svp");
    expect(JSON.stringify(r.memoire)).not.toContain("DURAND");
    expect(r.memoire?.code).toBe("FICHE_09");
  });
  it("CT-AST-21 / 22 : une question de solde est mémorisable par son code, marquée « données » ; le solde n'est dans aucun champ de mémoire", async () => {
    const { c } = contexte("collab");
    const r = await poserQuestionTiroir(c, "Combien de jours de congés me reste-t-il ?");
    expect(r.texte).toContain("12,5");
    expect(r.memoire).toEqual({ code: "CONGES_SOLDE", question: "Combien de jours de congés me reste-t-il ?", donnees: true });
    expect(JSON.stringify(r.memoire)).not.toMatch(/12|3 /);
  });
  it("CT-AST-23 : les fiches sensibles (entretien, candidature) ne sont jamais mémorisables, pour aucun rôle ni aucune vue", async () => {
    for (const q of ["Où retrouver un entretien ?", "Comment avancer un candidat ?", "Que signifie « Vu et pris connaissance » ?"]) {
      for (const qui of TOUS) expect((await poserQuestionTiroir(contexte(qui).c, q)).memoire, `${qui} : ${q}`).toBeNull();
    }
  });
  it("CT-AST-23 : les questions de données sensibles (candidats, entretiens, objectifs, talents, campagnes, recrutements) ne sont jamais mémorisables", async () => {
    const sources = { offresEnCours: async () => [{ intitule: "Offre", candidatures: 2 }], candidatsEnAttenteEntretien: async () => [{ nom: "X Y", offre: "O" }] };
    for (const q of ["Quels recrutements sont en cours ?", "Quels candidats sont en attente d'entretien ?", "Quels objectifs sont en retard ?", "Quels talents à fort potentiel sont identifiés ?", "Quels collaborateurs ont un entretien à réaliser ?", "Quels managers ont des campagnes incomplètes ?"]) {
      for (const qui of TOUS) {
        const { c } = contexte(qui);
        Object.assign(c.sources, sources, { moduleC: { entretiensARealiser: async () => [{ libelle: "A" }], objectifsEnRetard: async () => [{ libelle: "A" }], talentsFortPotentiel: async () => [{ libelle: "A" }], campagnesIncompletes: async () => [{ libelle: "A" }] } });
        expect((await poserQuestionTiroir(c, q)).memoire, `${qui} : ${q}`).toBeNull();
      }
    }
  });
  it("sujets interdits (salaire, maladie), non compris, hors rôle, limite : jamais mémorisables", async () => {
    for (const q of ["Quel est mon salaire ?", "Comment poser un arrêt maladie ?", "blabla xyz", "Où créer une offre ?"]) {
      const r = await poserQuestionTiroir(contexte("collab").c, q);
      expect(r.memoire, q).toBeNull();
    }
    const limite = await poserQuestionTiroir(contexte("collab", { limite: 0 }).c, "Comment poser un congé ?");
    expect(limite.statut).toBe("limite");
    expect(limite.memoire).toBeNull();
  });
  it("une réponse de solde absente (service en refus) donne la réponse neutre, non mémorisable", async () => {
    const r = await poserQuestionTiroir(contexte("collab", { soldes: null }).c, "Combien de jours de congés me reste-t-il ?");
    expect(r).toEqual(NEUTRE);
  });
  it("garde-fou : toute fiche dont une question contient un mot sensible est marquée « sensible »", () => {
    for (const f of FICHES) {
      const m = mots([f.exemple, ...f.questions].join(" "));
      const concerne = MOTS_SENSIBLES.some((r) => contientRadical(m, r));
      if (concerne) expect(f.sensible, `${f.code} : ${f.exemple}`).toBe(true);
    }
  });
  it("garde-fou : seules l'aide et le solde de congés sont des intentions mémorisables", () => {
    expect(Object.keys(MEMORISABLES).sort()).toEqual(["AIDE", "CONGES_SOLDE"]);
    for (const i of INTENTIONS) if (!MEMORISABLES[i.code]) expect(["AIDE", "CONGES_SOLDE"]).not.toContain(i.code);
  });
});

describe("Liste fermée envoyée à l'interface (rôle et vue du serveur)", () => {
  it("jamais de fiche sensible ; rien de réservé : un collaborateur n'a ni « créer une offre » ni « valider les demandes »", () => {
    for (const qui of TOUS) {
      const p = PERSONNES[qui];
      const l = catalogueMemorisable(p.profil, p.vue).map((x) => x.code);
      for (const f of FICHES.filter((x) => x.sensible)) expect(l, `${qui}`).not.toContain(f.code);
      expect(new Set(l).size).toBe(l.length);
    }
    const col = catalogueMemorisable("COLLABORATEUR", "collaborateur").map((x) => x.code);
    expect(col).not.toContain("FICHE_01");
    expect(col).not.toContain("FICHE_04");
    expect(col).toContain("FICHE_09");
    expect(col).toContain("CONGES_SOLDE");
    expect(catalogueMemorisable("RH_ADMIN", "rh").map((x) => x.code)).toContain("FICHE_01");
    expect(catalogueMemorisable("RH_ADMIN", "collaborateur").map((x) => x.code)).not.toContain("FICHE_01");
  });
});

describe("CT-AST-27 : rejeu par code, mêmes contrôles", () => {
  it("un code valide du rôle rejoue la réponse du moment, avec le lien du menu réel", async () => {
    const r = await rejouerParCode(contexte("rh").c, "FICHE_01");
    expect(r.statut).toBe("ok");
    expect(r.lien?.href).toBe("/recrutement/offres/nouvelle");
    expect(r.memoire).toMatchObject({ code: "FICHE_01", donnees: false });
  });
  it("le solde est recalculé au moment du rejeu, avec les droits du moment", async () => {
    const a = await rejouerParCode(contexte("collab", { soldes: { cp: 10, rtt: 2 } }).c, "CONGES_SOLDE");
    expect(a.texte).toContain("10");
    const b = await rejouerParCode(contexte("collab", { soldes: { cp: 4, rtt: 1 } }).c, "CONGES_SOLDE");
    expect(b.texte).toContain("4");
    expect(a.memoire?.donnees).toBe(true);
    // droits retirés entre-temps (service en refus) : réponse neutre
    expect(await rejouerParCode(contexte("collab", { soldes: null }).c, "CONGES_SOLDE")).toEqual(NEUTRE);
  });
  it("la même réponse neutre pour : code hors rôle, hors vue, fiche sensible, code inventé, intention sensible, identifiant ajouté, balise, valeur non texte, vide, trop long", async () => {
    const cas: [Qui, unknown][] = [
      ["collab", "FICHE_01"], ["collab", "FICHE_04"], ["rhCollab", "FICHE_01"], ["managerCollab", "FICHE_04"],
      ["rh", "FICHE_02"], ["rh", "FICHE_13"], ["collab", "FICHE_15"], ["rh", "FICHE_99"], ["rh", "TALENTS_FORT_POTENTIEL"], ["rh", "OBJECTIFS_EN_RETARD"],
      ["rh", "CANDIDATS_ATTENTE_ENTRETIEN"], ["rh", "FICHE_01:1043"], ["rh", "FICHE_01 1043"], ["rh", "FICHE_01;DROP TABLE"], ["rh", "<img src=x onerror=alert(1)>"],
      ["rh", 1043], ["rh", { code: "FICHE_01", id: 1043 }], ["rh", null], ["rh", ""], ["rh", "FICHE_01".padEnd(41, "x")], ["rh", "fiche_01"], ["rh", ["FICHE_01"]],
    ];
    for (const [qui, code] of cas) expect(await rejouerParCode(contexte(qui).c, code), `${qui} : ${String(code)}`).toEqual(NEUTRE);
  });
  it("le rejeu d'un code inconnu est indiscernable d'une donnée absente (même réponse que le service en refus)", async () => {
    expect(await rejouerParCode(contexte("collab").c, "FICHE_01")).toEqual(await rejouerParCode(contexte("collab", { soldes: null }).c, "CONGES_SOLDE"));
  });
  it("rafale de 100 rejeux : la limite de débit s'applique (60 par minute), puis réponse « limite » non mémorisable", async () => {
    const { c } = contexte("rh", { limite: 60 });
    const statuts: string[] = [];
    for (let i = 0; i < 100; i++) statuts.push((await rejouerParCode(c, "FICHE_01")).statut);
    expect(statuts.filter((s) => s === "ok").length).toBe(60);
    expect(statuts.filter((s) => s === "limite").length).toBe(40);
    expect((await rejouerParCode(c, "FICHE_01")).memoire).toBeNull();
  });
  it("une fiche n'accède à aucune donnée : aucune lecture n'est faite pour rejouer une fiche", async () => {
    for (const qui of TOUS) {
      const { c } = contexte(qui);
      for (const x of catalogueMemorisable(PERSONNES[qui].profil, PERSONNES[qui].vue)) if (x.code.startsWith("FICHE_")) await rejouerParCode(c, x.code);
    }
  });
  it("tout code de la liste fermée d'un rôle se rejoue ; hors liste, jamais", async () => {
    for (const qui of TOUS) {
      const p = PERSONNES[qui];
      const liste = catalogueMemorisable(p.profil, p.vue).map((x) => x.code);
      for (const code of liste) expect((await rejouerParCode(contexte(qui).c, code)).statut, `${qui} ${code}`).toBe("ok");
      for (const code of [...FICHES.map((f) => f.code), ...INTENTIONS.map((i) => i.code as string)].filter((x) => !liste.includes(x))) {
        expect(await rejouerParCode(contexte(qui).c, code), `${qui} ${code}`).toEqual(NEUTRE);
      }
    }
  });
});

describe("CT-AST-28 : le journal du serveur ne reçoit aucun texte libre ni code reçu", () => {
  it("après questions, rejeux, refus : seulement code connu, rôle, vue, résultat", async () => {
    const { c, notes } = contexte("collab");
    await poserQuestionTiroir(c, "Comment poser un congé pour Paul DURAND ?");
    await poserQuestionTiroir(c, "Quel est le salaire de Paul DURAND ?");
    await poserQuestionTiroir(c, "Combien de jours de congés me reste-t-il ?");
    await rejouerParCode(c, "FICHE_09");
    await rejouerParCode(c, "<img src=x onerror=alert(1)> 1043");
    await rejouerParCode(c, "FICHE_01");
    expect(notes.length).toBe(6);
    for (const n of notes) {
      expect(Object.keys(n).sort()).toEqual(["code", "resultat", "role", "vue"]);
      expect(n.code).toMatch(/^[A-Z_0-9]+$/);
    }
    const tout = JSON.stringify(notes);
    for (const interdit of ["DURAND", "Paul", "img", "1043", "salaire", "12,5", "jules="]) expect(tout).not.toContain(interdit);
    expect(notes.map((n) => n.code)).toContain("CODE_INCONNU");
  });
  it("le journal serveur n'a pas de champ pour le texte, la réponse, le paramètre « jules » ni le contenu du stockage local", () => {
    const types = readFileSync("src/lib/assistant/types.ts", "utf8");
    const bloc = types.slice(types.indexOf("export interface JournalAssistant"), types.indexOf("export interface ContexteAssistant"));
    expect(bloc).toContain("code: string; role: ProfilAssistant; vue: VueAssistant; resultat");
    for (const interdit of ["texte", "jules", "stockage"]) expect(bloc.toLowerCase()).not.toContain(interdit);
  });
});

describe("Aucune interprétation HTML, aucune IA externe, aucune migration (D-100)", () => {
  const lister = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lister(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  it("aucun dangerouslySetInnerHTML ni innerHTML dans src/ (contrôle 7 de l'avis RGPD)", () => {
    for (const f of lister("src").filter((x) => /\.(ts|tsx)$/.test(x))) {
      const t = readFileSync(f, "utf8");
      // D-328 : seule exception, le bloc JSON-LD (JSON échappé par jsonPourScript, aucune donnée saisie interprétée comme HTML)
      if (f.endsWith("carrieres/[reference]/page.tsx")) expect(t.includes("jsonPourScript("), f).toBe(true);
      else expect(t.includes("dangerouslySetInnerHTML"), f).toBe(false);
      expect(/\binnerHTML\b/.test(t), f).toBe(false);
    }
  });
  it("les fichiers du tiroir n'appellent aucun service externe", () => {
    for (const f of ["src/components/jules/ContexteJules.tsx", "src/components/jules/TiroirJules.tsx", "src/lib/assistant/memoire.ts", "src/lib/assistant/fil.ts"]) {
      const t = readFileSync(f, "utf8");
      expect(/fetch\(|XMLHttpRequest|https?:\/\/(?!www\.w3\.org)/.test(t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), f).toBe(false);
    }
  });
});

describe("ANO-QA-05 : restauration du fil, le texte vient de la fiche", () => {
  it("pour des codes valides le serveur renvoie le texte actuel de la fiche, sans lien ; sensible, hors rôle, inconnu : ignorés", async () => {
    const { textesDeFiches } = await import("@/lib/assistant/service");
    const { c } = contexte("collab");
    const r = await textesDeFiches(c, ["FICHE_09", "FICHE_11", "FICHE_02", "FICHE_01", "FICHE_99", "<img onerror=x>", "FICHE_09"]);
    expect(r.map((x) => x.code)).toEqual(["FICHE_09", "FICHE_11"]);
    expect(r[0].texte).toBe("Voici les étapes pour faire une demande d'absence :");
    for (const x of r) expect(Object.keys(x).sort()).toEqual(["code", "lignes", "texte"]);
  });
  it("entrées invalides (non-liste, trop nombreuses, non texte, vide, trop long) : rien ; limite de débit respectée ; journal sans valeur reçue", async () => {
    const { textesDeFiches } = await import("@/lib/assistant/service");
    for (const v of [null, "FICHE_09", [], Array(21).fill("FICHE_09"), [1], [{ c: 1 }], ["x".repeat(41)]]) expect(await textesDeFiches(contexte("collab").c, v), String(v)).toEqual([]);
    expect(await textesDeFiches(contexte("collab", { limite: 0 }).c, ["FICHE_09"])).toEqual([]);
    const { c, notes } = contexte("collab");
    await textesDeFiches(c, ["FICHE_09", "<script>"]);
    expect(notes).toEqual([{ code: "FIL_RESTAURE", role: "COLLABORATEUR", vue: "collaborateur", resultat: "ok" }]);
  });
});

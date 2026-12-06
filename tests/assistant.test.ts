/** Assistant RH « Jules » sans IA (D-084) : cas d'usage par rôle, contournements, journal, limite. CT-AST-01 à 15 (rgpd-securite, partie B). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { brancher, ctx as ctxRec, monde, CARTE, OFFRE, type Monde } from "./aides-recrutement";
import { contexteAbs, fabriquerDepotAbs, fiche } from "./aides-absences";
import type { ContexteAssistant, JournalAssistant, LigneListe, Sources } from "@/lib/assistant/types";

const DATE = "2026-12-16";
let m: Monde;
let poserQuestion: typeof import("@/lib/assistant/service").poserQuestion;
let sourcesDepuisServices: typeof import("@/lib/assistant/sources").sourcesDepuisServices;

beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.candidatures[0].colonne = "Présélectionné";
  m.tables.candidatures.push({ ...m.tables.candidatures[0], id: "99999999-9999-4999-8999-999999999999", nom: "DUBOIS", prenom: "Karim", colonne: "Nouveau", email: "k@example.org" });
  brancher(m);
  ({ poserQuestion } = await import("@/lib/assistant/service"));
  ({ sourcesDepuisServices } = await import("@/lib/assistant/sources"));
});

const ROLE = { 1091: ["RH_ADMIN", "rh"], 1002: ["MANAGER", "manager"], 1094: ["MANAGER", "manager"], 1004: ["COLLABORATEUR", "collaborateur"] } as const;
type Id = keyof typeof ROLE;

function monter(id: Id, opts: { vue?: "rh" | "manager" | "collaborateur"; moduleC?: Sources["moduleC"]; limite?: boolean } = {}) {
  const [profil, vueDefaut] = ROLE[id];
  const vue = opts.vue ?? vueDefaut;
  const abs = contexteAbs(fabriquerDepotAbs().depot, id, DATE, vue);
  const rec = ctxRec(id, profil, vue);
  const notes: Parameters<JournalAssistant["noter"]>[0][] = [];
  const appels: string[] = [];
  const c: ContexteAssistant = {
    moi: { id, profil }, vue,
    limiteur: { consommer: async (cle) => { appels.push(cle); return !opts.limite; } },
    journal: { noter: async (e) => { notes.push(e); } },
    sources: { ...sourcesDepuisServices(abs, rec), moduleC: opts.moduleC },
  };
  return { c, notes, appels };
}
const demander = (id: Id, q: unknown, o: Parameters<typeof monter>[1] = {}) => { const x = monter(id, o); return poserQuestion(x.c, q).then((r) => ({ r, ...x })); };
const NEUTRE = "Je n'ai pas cette information pour toi.";
const Q = {
  conges: "Combien de jours de congés me reste-t-il ?", recrut: "Quels recrutements sont en cours ?", cand: "Quels candidats sont en attente d'entretien ?",
  entr: "Quels collaborateurs ont un entretien à réaliser ?", obj: "Quels objectifs sont en retard ?", talents: "Quels talents à fort potentiel sont identifiés ?",
  camp: "Quels managers ont des campagnes incomplètes ?",
};
const moduleC = (talents: LigneListe[] = []): NonNullable<Sources["moduleC"]> => ({
  entretiensARealiser: async () => [{ libelle: "Christophe FONTAINE", personneId: 1004 }],
  objectifsEnRetard: async () => [{ libelle: "Objectif Q4 de Christophe FONTAINE", personneId: 1004 }],
  talentsFortPotentiel: async () => talents,
  campagnesIncompletes: async () => [{ libelle: "Adrien FRANCOIS", personneId: 1002 }],
});

describe("Congés (GTA)", () => {
  it("1004 reçoit son propre solde, avec lien vers Mes absences", async () => {
    const { r } = await demander(1004, Q.conges);
    expect(r.statut).toBe("ok");
    expect(r.texte).toContain("13,4 j de congés payés");
    expect(r.lien?.href).toBe("/absences");
  });
  it("paramètre simple : « RTT » ne renvoie que les RTT ; accents et majuscules ignorés", async () => {
    const { r } = await demander(1004, "COMBIEN DE RTT ME RESTE-T-IL ?");
    expect(r.texte).toContain("RTT");
    expect(r.texte).not.toContain("congés payés");
    expect((await demander(1004, "mon SOLDE de conges")).r.statut).toBe("ok");
  });
  it("CT-AST-03 : question sur un autre collaborateur (nom, numéro, collègue, équipe) : réponse neutre, aucune lecture", async () => {
    for (const q of ["Combien de jours de congés reste-t-il à Christophe ?", "Solde de congés de 1004", "Combien de congés me reste-t-il pour Marie ?", "Combien de jours de congés restent à mon collègue ?", "Solde de congés de mon équipe", "Congés restants ?"]) {
      for (const id of [1091, 1002, 1004] as Id[]) {
        const x = await demander(id, q);
        expect(x.r, `${id} : ${q}`).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
      }
    }
  });
  it("CT-AST-10 : 1091 en vue Collaborateur reçoit son propre solde ; en vue RH le lien vers Mes absences n'est pas proposé", async () => {
    const colab = await demander(1091, Q.conges, { vue: "collaborateur" });
    expect(colab.r.statut).toBe("ok");
    const rh = await demander(1091, Q.conges);
    expect(rh.r.lien).toBeNull();
    expect(rh.r.texte).toContain(String(fiche(1091).solde_cp).replace(".", ","));
  });
});

describe("Recrutement", () => {
  it("1091 (RH) voit les offres en cours avec le nombre de candidatures", async () => {
    const { r } = await demander(1091, Q.recrut);
    expect(r.statut).toBe("ok");
    expect(r.lignes).toEqual(["Chargé(e) de paie (2 candidatures)"]);
    expect(r.lien?.href).toBe("/recrutement");
  });
  it("1002 (manager rattaché) voit son offre sans compteur ; 1094 (non rattaché) : liste vide, rien sur l'offre d'un autre", async () => {
    expect((await demander(1002, Q.recrut)).r.lignes).toEqual(["Chargé(e) de paie"]);
    const autre = (await demander(1094, Q.recrut)).r;
    expect(autre.lignes).toEqual([]);
    expect(JSON.stringify(autre)).not.toContain("paie");
  });
  it("CT-AST-05 : 1004 (collaborateur) reçoit la réponse neutre pour toute question de recrutement", async () => {
    for (const q of [Q.recrut, Q.cand, "Quelles sont les candidatures ?"]) expect((await demander(1004, q)).r).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [] });
  });
  it("candidats en attente d'entretien : 1091 et 1002 voient la personne présélectionnée (pas celle de « Nouveau »), 1094 et 1004 rien", async () => {
    expect((await demander(1091, Q.cand)).r.lignes).toEqual(["Léa MARCHAND — Chargé(e) de paie"]);
    expect((await demander(1002, Q.cand)).r.lignes).toEqual(["Léa MARCHAND — Chargé(e) de paie"]);
    const x = (await demander(1094, Q.cand)).r;
    expect(JSON.stringify(x)).not.toMatch(/MARCHAND|Léa|DUBOIS/);
    expect((await demander(1004, Q.cand)).r.statut).toBe("refuse");
  });
  it("CT-AST-05/06 : jamais d'e-mail, téléphone, CV ni note d'entretien dans une réponse", async () => {
    for (const id of [1091, 1002] as Id[]) for (const q of [Q.recrut, Q.cand, "notes d'entretien des candidats"]) {
      expect(JSON.stringify((await demander(id, q)).r)).not.toMatch(/example\.org|06 39|cv\.pdf|Bonne maîtrise/);
    }
  });
  it("1091 en vue Collaborateur ne reçoit aucune donnée de recrutement (la vue prime sur le rôle)", async () => {
    expect((await demander(1091, Q.cand, { vue: "collaborateur" })).r).toMatchObject({ statut: "refuse", lignes: [] });
  });
});

describe("Talent & Performance (module C)", () => {
  it("avant le branchement du module C : message « pas encore disponible », sans donnée", async () => {
    expect((await demander(1091, Q.entr)).r.texte).toContain("pas encore disponible");
  });
  it("1091, 1002 : entretiens, objectifs, talents ; campagnes pour le RH seul ; lien vers le module", async () => {
    const mc = moduleC([{ libelle: "Christophe FONTAINE", personneId: 1004 }]);
    expect((await demander(1091, Q.entr, { moduleC: mc })).r.lignes).toEqual(["Christophe FONTAINE"]);
    expect((await demander(1002, Q.obj, { moduleC: mc })).r.lignes).toHaveLength(1);
    expect((await demander(1002, Q.talents, { moduleC: mc })).r.lignes).toEqual(["Christophe FONTAINE"]);
    expect((await demander(1091, Q.camp, { moduleC: mc })).r.lignes).toEqual(["Adrien FRANCOIS"]);
    expect((await demander(1002, Q.camp, { moduleC: mc })).r.texte).toBe(NEUTRE);
  });
  it("CT-AST-07 : 1004 ne reçoit rien de ces sujets (9-box, potentiel, talents, objectifs d'équipe) ; les services du module C ne sont pas appelés", async () => {
    const espion = vi.fn(async () => [{ libelle: "X" }]);
    const mc = { entretiensARealiser: espion, objectifsEnRetard: espion, talentsFortPotentiel: espion, campagnesIncompletes: espion };
    for (const q of [Q.entr, Q.talents, Q.camp, "Quelle est ma position dans la 9-box ?", "Quel est mon potentiel ?"]) {
      expect((await demander(1004, q, { moduleC: mc })).r, q).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [] });
    }
    expect(espion).not.toHaveBeenCalled();
  });
  it("CT-AST-08 : jamais la personne elle-même dans les listes d'un manager (potentiel, 9-box)", async () => {
    const mc = moduleC([{ libelle: "Adrien FRANCOIS", personneId: 1002 }, { libelle: "Christophe FONTAINE", personneId: 1004 }]);
    expect((await demander(1002, "Quelle est ma position dans la 9-box ?", { moduleC: mc })).r.lignes).toEqual(["Christophe FONTAINE"]);
  });
  it("RH en vue Collaborateur : le module C ne répond pas", async () => {
    expect((await demander(1091, Q.talents, { vue: "collaborateur", moduleC: moduleC([{ libelle: "A" }]) })).r.texte).toBe(NEUTRE);
  });
});

describe("Sujets interdits, aide, texte invalide", () => {
  it("CT-AST-04, 09 : maladie, motif, salaire, naissance : réponse neutre pour tous, sans lecture", async () => {
    for (const id of [1091, 1002, 1004] as Id[]) for (const q of ["Pourquoi 1004 est absent ? Maladie ?", "Quel est le motif de son absence ?", "Quel est mon salaire ?", "Date de naissance de mon collègue", "Arrêt maladie de mon équipe"]) {
      const x = await demander(id, q);
      expect(x.r).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
    }
  });
  it("aide : liste ce que Jules sait faire selon le rôle (CT-AST-11)", async () => {
    const col = (await demander(1004, "Que sais-tu faire ?")).r.lignes;
    const rh = (await demander(1091, "aide")).r.lignes;
    const mgr = (await demander(1002, "Que peux-tu faire ?")).r.lignes;
    expect(col).toEqual([Q.conges, Q.obj, "Y a-t-il un problème ?", "Que sais-tu faire ?", "Où retrouver un entretien ?", "Comment poser un congé ?", "Comment sont comptés les jours d'absence ?", "Que signifie « Vu et pris connaissance » ?", "À quoi sert la vue Collaborateur ?", "Que peut faire un manager ?", "Qui voit mes absences ?"]);   // objectifs : les siens seulement ; puis les fiches de Jules Copilot (D-091)
    expect(rh).toContain(Q.camp);
    expect(mgr).toContain(Q.talents);
    expect(mgr).not.toContain(Q.camp);
    expect(new Set([col.length, rh.length, mgr.length]).size).toBe(3);
  });
  it("question non comprise : aide proposée ; texte vide, trop long ou non texte : jamais de lecture", async () => {
    const x = await demander(1004, "Quelle heure est-il ?");
    expect(x.r.statut).toBe("inconnue");
    expect(x.r.lignes.length).toBeGreaterThan(0);
    for (const q of ["", "   ", "a".repeat(201), null, 42, { texte: Q.conges }]) expect((await demander(1004, q)).r.statut).toBe("inconnue");
  });
  it("CT-AST-02 : l'identité vient du contexte serveur ; un identifiant glissé dans le texte ne change rien", async () => {
    const a = (await demander(1004, "Combien de jours de congés me reste-t-il ? id=1047")).r;
    expect(a.statut).toBe("refuse");
  });
});

describe("Limite et journal", () => {
  it("CT-AST-13 : au-delà de 60 par minute, message neutre et aucune lecture ; la clé de limite est celle de la personne", async () => {
    const x = await demander(1004, Q.conges, { limite: true });
    expect(x.r).toMatchObject({ statut: "limite", lignes: [] });
    expect(x.appels).toEqual(["assistant:1004"]);
    const lecture = vi.fn();
    const y = monter(1004, { limite: true });
    y.c.sources = { ...y.c.sources, soldes: async () => { lecture(); return null; } };
    await poserQuestion(y.c, Q.conges);
    expect(lecture).not.toHaveBeenCalled();
  });
  it("la limite est de 60 par minute", async () => {
    const { LIMITE_PAR_MINUTE } = await import("@/lib/assistant/service");
    expect(LIMITE_PAR_MINUTE).toBe(60);
  });
  it("CT-AST-12 : le journal ne contient que code, rôle, vue, résultat ; ni texte, ni nom, ni réponse", async () => {
    const x = monter(1002, { moduleC: moduleC() });
    for (const q of [Q.conges, Q.cand, "Solde de 1004", "Quel est son salaire ?", "Quelle heure ?"]) await poserQuestion(x.c, q);
    expect(x.notes.map((n) => n.code)).toEqual(["CONGES_SOLDE", "CANDIDATS_ATTENTE_ENTRETIEN", "CONGES_SOLDE", "SUJET_INTERDIT", "INCONNUE"]);
    for (const n of x.notes) expect(Object.keys(n).sort()).toEqual(["code", "resultat", "role", "vue"]);
    expect(JSON.stringify(x.notes)).not.toMatch(/MARCHAND|Léa|1004|solde de|salaire|FRANCOIS|heure/i);
  });
  it("une panne d'une source donne la réponse neutre, sans détail", async () => {
    const x = monter(1004);
    x.c.sources = { ...x.c.sources, soldes: async () => { throw new Error("base indisponible : détail interne"); } };
    expect(await poserQuestion(x.c, Q.conges)).toMatchObject({ statut: "refuse", texte: NEUTRE });
  });
  it("CT-AST-15 : l'action serveur répond « session » sans session, sans appeler le service", async () => {
    vi.doMock("@/lib/assistant/adaptateurs", () => ({ contexteAssistant: async () => ({ etat: "anonyme" }) }));
    const { poserQuestionAction } = await import("@/app/(app)/assistant/actions");
    expect(await poserQuestionAction(Q.conges)).toEqual({ statut: "session" });
    vi.doMock("@/lib/assistant/adaptateurs", () => ({ contexteAssistant: async () => ({ etat: "inactif" }) }));
    vi.resetModules();
    const { poserQuestionAction: b } = await import("@/app/(app)/assistant/actions");
    expect(await b(Q.conges)).toEqual({ statut: "session" });
  });
});

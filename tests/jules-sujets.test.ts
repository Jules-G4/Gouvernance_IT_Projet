// @vitest-environment node
/**
 * Contenu de Jules (chantier D-099, demande d'Elsa PAYAN : Jules répond comme un humain, sans IA).
 * Chaque sujet retrouve sa fiche avec chacune de ses formulations ; rôle × vue ; aucun nom propre, chiffre ni mot interdit ; identité ; journal ; débit.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { IDENTIFIANTS_COUVERTS, SUJETS, SUJETS_IGNORES, SUJETS_PORTES_PAR_ANCIENNES, TOUTES_FICHES, formulationsDe } from "@/lib/assistant/catalogue";
import { CONVERSATION } from "@/lib/assistant/conversation";
import { MAX_CONTACTS_RH, SUJETS_IDENTITE, type SourcesIdentite } from "@/lib/assistant/identite";
import { MOTS_SENSIBLES, estAutorisee } from "@/lib/assistant/intentions";
import { CHEMINS, etapeDe } from "@/lib/assistant/accompagnement";
import { comprendre } from "@/lib/assistant/moteur";
import { LIMITE_PAR_MINUTE, RELANCE, cheminsAutorises, poserQuestion, poserQuestionTiroir, rejouerParCode } from "@/lib/assistant/service";
import { FICHES, roleDuMenu } from "@/lib/assistant/fiches";
import { entreesLaterales } from "@/components/coquille/navigation";
import type { ContexteAssistant, ReponseAssistant } from "@/lib/assistant/types";
import { NEUTRE, PERSONNES, contexteSansLecture, demander, type Qui } from "./aides-assistant-fiches";

const TOUS = Object.keys(PERSONNES) as Qui[];
const NEUTRE_ATTENDU = { statut: "refuse", texte: NEUTRE, lignes: [], lien: null };
const premierAutorise = (droits: Parameters<typeof estAutorisee>[0]["droits"]) => TOUS.find((q) => estAutorisee({ droits }, PERSONNES[q].profil, PERSONNES[q].vue))!;
const codeDe = (q: string, qui: Qui) => {
  const c = comprendre(q, PERSONNES[qui].profil, PERSONNES[qui].vue);
  return !c ? null : c.type === "fiche" ? c.fiche.code : c.type === "intention" ? c.intention.code : c.type === "conversation" ? c.phrase.code : c.type === "identite" ? c.sujet.code : "PRECISION";
};

// ---- 1. chaque sujet retrouve sa fiche avec chacune de ses formulations ------------------------------------------------------------------
describe("Chaque sujet retrouve sa fiche avec chacune de ses formulations (casse, accents et ponctuation libres)", () => {
  for (const f of TOUTES_FICHES) {
    it(`${f.code} : ${f.exemple}`, () => {
      const qui = premierAutorise(f.droits);
      for (const q of formulationsDe(f)) {
        expect(codeDe(q, qui), q).toBe(f.code);
        expect(codeDe(q.toUpperCase(), qui), q.toUpperCase()).toBe(f.code);
        expect(codeDe(`${q.replace(/ \?$/, "")} ??`, qui), `${q} ??`).toBe(f.code);
      }
    });
  }
  for (const s of SUJETS_IDENTITE) {
    it(`${s.code} : ${s.exemple}`, () => {
      const qui = premierAutorise(s.droits);
      for (const q of [s.exemple, ...s.formulations]) expect(codeDe(q, qui), q).toBe(s.code);
    });
  }
  it("petites phrases : chaque formulation retrouve son sujet", () => {
    for (const p of CONVERSATION) for (const q of p.formulations) expect(codeDe(q, "collab"), q).toBe(p.code);
  });
});

describe("Couverture : les sujets GTA, REC et ENT du document (moins les deux « SANS RÈGLE »)", () => {
  it("114 sujets GTA, REC (dont 13 du lot L3, D-467), ENT, ONB et OFF codés (D-270 : 10 sujets J-REC-25 à 36 sauf 28 et 35) ; J-GTA-25 et J-REC-18 ignorés ; J-ID-03 retiré", () => {
  it("117 sujets GTA, REC, ENT, ONB, OFF et PA codés (D-270 : 10 sujets J-REC-25 à 36 sauf 28 et 35) ; J-GTA-25 et J-REC-18 ignorés ; J-ID-03 retiré", () => {
    const gta = IDENTIFIANTS_COUVERTS.filter((x) => x.startsWith("J-GTA")).length;
    const rec = IDENTIFIANTS_COUVERTS.filter((x) => x.startsWith("J-REC")).length;
    const ent = IDENTIFIANTS_COUVERTS.filter((x) => x.startsWith("J-ENT")).length;
    // plan Jules expert, lot L1 : 14 sujets Onboarding (J-ONB) , 5 sujets Départs (J-OFF) et 16 sujets People analytics (J-PA, lot L2)
    const onb = IDENTIFIANTS_COUVERTS.filter((x) => x.startsWith("J-ONB")).length;
    const off = IDENTIFIANTS_COUVERTS.filter((x) => x.startsWith("J-OFF")).length;
    expect([gta, rec, ent, onb, off]).toEqual([25, 46, 24, 14, 5]);
    expect(IDENTIFIANTS_COUVERTS).toHaveLength(114);
    expect(new Set(IDENTIFIANTS_COUVERTS).size).toBe(114);
    const pa = IDENTIFIANTS_COUVERTS.filter((x) => x.startsWith("J-PA")).length;
    expect([gta, rec, ent, onb, off, pa]).toEqual([25, 33, 24, 14, 5, 16]);
    expect(IDENTIFIANTS_COUVERTS).toHaveLength(117);
    expect(new Set(IDENTIFIANTS_COUVERTS).size).toBe(117);
    for (const x of SUJETS_IGNORES) expect(IDENTIFIANTS_COUVERTS).not.toContain(x);
    expect(SUJETS_IDENTITE.map((s) => s.code)).toEqual(["J-ID-01", "J-ID-02", "J-ID-04", "J-ID-05", "J-ID-06", "J-ID-07", "J-ID-08"]);
    for (const code of Object.values(SUJETS_PORTES_PAR_ANCIENNES)) expect(FICHES.map((f) => f.code)).toContain(code);
  });
  it("chaque fiche déclare ses rôles, ses vues et sa sensibilité ; plusieurs formulations par sujet", () => {
    for (const f of SUJETS) {
      expect(f.droits.length, f.code).toBeGreaterThan(0);
      expect(f.sensible === undefined || f.sensible === true, f.code).toBe(true);
      expect(f.questions.length, f.code).toBeGreaterThanOrEqual(4);
      expect(f.questions[0], f.code).toBe(f.exemple);
    }
  });
  it("toutes les sources citées existent dans docs/", () => {
    const regles = ["gta", "recrutement", "entretiens", "candidature-interne", "vivier", "filtres", "export", "simplifications"]
      .map((n) => { try { return readFileSync(`docs/regles/${n}.md`, "utf8"); } catch { return ""; } }).join("\n");
    const toutes = regles + require("node:fs").readdirSync("docs/regles").filter((n: string) => n.endsWith(".md")).map((n: string) => readFileSync(`docs/regles/${n}`, "utf8")).join("\n");
    for (const f of SUJETS) for (const s of f.sources) expect(toutes.includes(s), `${f.code} : ${s}`).toBe(true);
  });
});

// ---- 2. contenu : aucun nom propre, chiffre ni mot interdit -----------------------------------------------------------------------------
describe("Contenu des fiches fixes : aucun nom propre, aucun chiffre, aucun mot interdit, deux à cinq phrases", () => {
  const csv = readFileSync("docs/donnees/collaborateurs.csv", "utf8").split("\n").slice(1).map((l) => l.split(","));
  const noms = new Set(csv.flatMap((c) => [c[1], c[2]]).filter((x) => x && x.length > 2).map((x) => x.toLowerCase()));
  const INTERDITS = ["maladie", "arret", "salaire", "sante", "medical", "diagnostic", "remuneration", "naissance", "motif", "potentiel"];
  const textesDe = (f: (typeof SUJETS)[number]) => TOUS.filter((q) => estAutorisee(f, PERSONNES[q].profil, PERSONNES[q].vue)).map((q) => f.contenu(PERSONNES[q].profil, PERSONNES[q].vue));
  for (const f of SUJETS) {
    it(f.code, () => {
      for (const c of textesDe(f)) {
        const tout = [c.texte, ...(c.lignes ?? []), c.lien?.libelle ?? ""].join(" ");
        expect(tout, f.code).not.toMatch(/\d/);
        const sansAccent = tout.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
        for (const m of sansAccent.split(/[^a-z]+/)) expect(noms.has(m), `${f.code} : nom « ${m} »`).toBe(false);
        const mots = sansAccent.split(/[^a-z]+/);
        for (const m of INTERDITS) expect(mots.some((t) => t === m || t.startsWith(m)), `${f.code} : mot « ${m} »`).toBe(false);
        const phrases = c.texte.split(/(?<=[.!?])\s+/).filter(Boolean);
        expect(phrases.length, f.code).toBeGreaterThanOrEqual(2);
        expect(phrases.length, f.code).toBeLessThanOrEqual(5);
        expect(c.texte, f.code).not.toMatch(/^\s|\s$| {2}/);
      }
    });
  }
  it("petites phrases : aucun chiffre, aucun nom, aucun mot interdit", () => {
    for (const p of CONVERSATION) for (const v of p.variantes) {
      expect(v).not.toMatch(/\d/);
      for (const m of v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z]+/)) expect(noms.has(m), v).toBe(false);
    }
  });
  it("garde-fou D-101 : une fiche dont le texte ou la question contient un mot sensible est marquée sensible", () => {
    for (const f of SUJETS) {
      const texte = [f.exemple, ...textesDe(f).map((c) => c.texte)].join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
      const mot = MOTS_SENSIBLES.find((m) => texte.includes(m));
      if (mot) expect(f.sensible, `${f.code} contient « ${mot} »`).toBe(true);
    }
  });
});

// ---- 3. rôle × vue -----------------------------------------------------------------------------------------------------------------------
describe("Rôle × vue : même question, réponse neutre identique hors rôle, aucune lecture pour une fiche", () => {
  for (const f of SUJETS) {
    it(f.code, async () => {
      for (const qui of TOUS) {
        const x = contexteSansLecture(qui);
        const r = await poserQuestion(x.c, f.exemple);
        if (estAutorisee(f, PERSONNES[qui].profil, PERSONNES[qui].vue)) {
          expect(r.statut, qui).toBe("ok");
          expect(r.texte, qui).not.toBe(NEUTRE);
          expect(x.lecture).not.toHaveBeenCalled();
          expect(x.notes, qui).toEqual([{ code: f.code, role: PERSONNES[qui].profil, vue: PERSONNES[qui].vue, resultat: "ok" }]);
        } else {
          expect(r, qui).toEqual(NEUTRE_ATTENDU);
        }
      }
    });
  }
  it("la réponse neutre d'un sujet hors rôle est celle d'une donnée hors rôle et d'une fiche du lot D-091", async () => {
    const donnee = await demander("collab", "Quels recrutements sont en cours ?");
    expect(donnee).toEqual(NEUTRE_ATTENDU);
    for (const q of ["Comment lancer une campagne d'entretiens ?", "Où voir les statistiques de recrutement ?", "Comment déléguer mes validations ?", "Où valider les demandes de mon équipe ?"]) {
      expect(await demander("collab", q), q).toEqual(donnee);
    }
  });
  it("RH en vue Manager ou Collaborateur : jamais plus de droits que la vue", async () => {
    for (const q of ["Comment lancer une campagne d'entretiens ?", "Où voir les statistiques de recrutement ?", "Où est la grille des talents ?"]) {
      for (const qui of ["rhCollab", "rhManager", "manager", "managerCollab", "collab"] as Qui[]) expect(await demander(qui, q), `${qui} ${q}`).toEqual(NEUTRE_ATTENDU);
      expect((await demander("rh", q)).statut, q).toBe("ok");
    }
  });
  it("J-ENT-17 et J-ENT-18 : un chemin sans donnée, pour le service RH en vue RH seulement ; aucune case ni personne", async () => {
    for (const q of ["Où est la grille des talents ?", "Qui renseigne la seconde donnée de la grille des talents ?", "qui saisit le potentiel"]) {
      const r = await demander("rh", q);
      expect(r.statut).toBe("ok");
      expect(r.lignes).toEqual([]);
      expect(r.lien?.href).toBe("/entretiens?onglet=talents");
      for (const qui of ["manager", "managerCollab", "collab", "rhCollab", "rhManager"] as Qui[]) expect(await demander(qui, q), `${qui} ${q}`).toEqual(NEUTRE_ATTENDU);
    }
  });
});

// ---- 4. changement de vue et « Y aller » ----------------------------------------------------------------------------------------------------
describe("Consigne de changement de vue et « Y aller »", () => {
  it("un RH ou un manager qui doit agir en vue Collaborateur reçoit la consigne, sans lien ni « Y aller » ; le collaborateur reçoit le chemin direct", async () => {
    for (const q of ["Comment annuler une absence ?", "Comment remplir mon entretien ?", "Où est affiché mon solde ?", "Comment enregistrer une demande en brouillon ?"]) {
      for (const qui of ["rh", "manager"] as Qui[]) {
        const r = await poserQuestionTiroir(contexteSansLecture(qui).c, q);
        expect(r.texte, `${qui} ${q}`).toMatch(/^Passe en vue Collaborateur avec le sélecteur en haut, puis /);
        expect(r.lien, `${qui} ${q}`).toBeNull();
        expect(r.chemin, `${qui} ${q}`).toBeUndefined();
        expect(r.relance).toBeUndefined();
      }
      for (const qui of ["collab", "rhCollab", "managerCollab"] as Qui[]) {
        const r = await poserQuestionTiroir(contexteSansLecture(qui).c, q);
        expect(r.texte, `${qui} ${q}`).not.toMatch(/Passe en vue Collaborateur/);
        expect(r.lien, `${qui} ${q}`).not.toBeNull();
        expect(r.chemin, `${qui} ${q}`).toBeDefined();
      }
    }
  });
  it("la relance « Tu veux que je te montre ? » n'accompagne que le « Y aller » (tiroir) ; jamais dans la question simple", async () => {
    const t = await poserQuestionTiroir(contexteSansLecture("rh").c, "Où voir les statistiques de recrutement ?");
    expect(t.chemin).toBe("statistiques-recrutement");
    expect(t.relance).toBe(RELANCE);
    expect(RELANCE).toBe("Tu veux que je te montre ?");
    const s = await poserQuestion(contexteSansLecture("rh").c, "Où voir les statistiques de recrutement ?");
    expect(s).not.toHaveProperty("relance");
    const sans = await poserQuestionTiroir(contexteSansLecture("collab").c, "Quels jours fériés sont retirés ?");
    expect(sans.chemin).toBeUndefined();
    expect(sans.relance).toBeUndefined();
  });
  it("chaque chemin d'un sujet existe dans la liste fermée ; sa première étape est une entrée du menu réel ou une page du parcours", () => {
    for (const f of TOUTES_FICHES.filter((x) => x.chemin)) {
      expect(Object.keys(CHEMINS), f.code).toContain(f.chemin);
      for (const qui of TOUS) {
        const p = PERSONNES[qui];
        if (!estAutorisee(f, p.profil, p.vue) || !f.contenu(p.profil, p.vue).lien) continue;
        const menu = entreesLaterales(roleDuMenu(p.profil, p.vue), null).map((e) => e.href);
        const e1 = etapeDe(f.chemin!, 1)!;
        if (e1.zone === "menu") expect(menu, `${f.code} ${qui}`).toContain(e1.cible);
        // le lien lui-même n'est jamais donné hors menu réel
        expect(menu, `${f.code} ${qui}`).toContain(f.contenu(p.profil, p.vue).lien!.menu);
      }
    }
  });
  it("la liste des chemins permis suit les droits : un collaborateur ne reçoit aucun chemin de gestion", () => {
    const c = cheminsAutorises("COLLABORATEUR", "collaborateur");
    for (const interdit of ["creer-offre", "valider", "delegation", "talents", "statistiques-recrutement", "vivier", "imports-a-traiter", "trouver-collaborateur"]) expect(c).not.toContain(interdit);
  });
});

// ---- 5. questions d'identité (J-ID) ------------------------------------------------------------------------------------------------------------
const IDENTITE: SourcesIdentite = {
  manager: async () => ({ prenom: "Claire", nom: "Fictif", poste: "Cheffe de projet", email: "c.fictif@entreprise.fr" }),
  contactsRh: async () => [1, 2, 3, 4, 5].map((n) => ({ prenom: `Rhprenom${n}`, nom: `Rhnom${n}`, email: `rh${n}@entreprise.fr` })),
  valideur: async () => ({ personne: { prenom: "Claire", nom: "Fictif" } }),
  evaluateur: async () => ({ prenom: "Claire", nom: "Fictif" }),
  fiche: async () => ({ poste: "Chargé de paie", service: "RH" }),
  equipeDirecte: async () => 3,
};
function avecIdentite(qui: Qui, identite: Partial<SourcesIdentite> | null = IDENTITE, limite = 1000) {
  const x = contexteSansLecture(qui);
  let n = 0;
  const c: ContexteAssistant = { ...x.c, limiteur: { consommer: async () => ++n <= limite }, sources: { ...x.c.sources, ...(identite ? { identite: identite as SourcesIdentite } : {}) } };
  return { c, notes: x.notes };
}
const poser = (qui: Qui, q: string, identite: Partial<SourcesIdentite> | null = IDENTITE) => poserQuestionTiroir(avecIdentite(qui, identite).c, q);

describe("Questions d'identité (J-ID) : la personne connectée seulement, garde-fous de l'avis RGPD", () => {
  it("manager direct : prénom, nom, poste et adresse professionnelle", async () => {
    const r = await poser("collab", "Qui est mon manager ?");
    expect(r.statut).toBe("ok");
    expect(r.texte).toBe("Ton manager est Claire Fictif, Cheffe de projet. Tu peux lui écrire à c.fictif@entreprise.fr.");
  });
  it("contacts RH : trois au plus, adresse professionnelle seulement", async () => {
    const r = await poser("manager", "Qui est mon contact RH ?");
    expect(r.texte).toBe("Au service RH, tu peux écrire à Rhprenom1 Rhnom1 (rh1@entreprise.fr), Rhprenom2 Rhnom2 (rh2@entreprise.fr), Rhprenom3 Rhnom3 (rh3@entreprise.fr).");
    expect(MAX_CONTACTS_RH).toBe(3);
    expect(r.texte).not.toContain("Rhnom4");
  });
  it("valideur, poste et service, rôle, taille de l'équipe directe", async () => {
    expect((await poser("collab", "Qui valide mes congés ?")).texte).toBe("Tes demandes sont validées par Claire Fictif.");
    expect((await poser("collab", "Dans quel service je suis ?")).texte).toBe("Tu es Chargé de paie, service RH.");
    expect((await poser("rhCollab", "Quel est mon rôle ?")).texte).toBe("Tu es connecté(e) en tant que RH, en vue Collaborateur.");
    expect((await poser("manager", "Quel est mon rôle ?")).texte).toBe("Tu es connecté(e) en tant que manager, en vue Manager.");
    const equipe = await poser("manager", "Combien de personnes dans mon équipe directe ?");
    expect(equipe.texte).toBe("Tu as 3 personnes dans ton équipe directe. Tu les retrouves dans Équipe.");
    expect(equipe.chemin).toBe("trouver-collaborateur");
    expect((await poser("collab", "Qui est mon valideur ?", { valideur: async () => ({ serviceRh: true }) })).texte).toBe("Tes demandes sont traitées par le service RH.");
  });
  it("évaluateur : réservé à la vue Collaborateur ; un RH en vue RH reçoit la réponse neutre commune", async () => {
    expect((await poser("collab", "Qui est mon évaluateur ?")).texte).toBe("Claire Fictif conduit ton entretien.");
    expect((await poser("rhCollab", "Qui conduit mon entretien ?")).statut).toBe("ok");
    for (const qui of ["rh", "rhManager", "manager"] as Qui[]) expect(await poser(qui, "Qui est mon évaluateur ?"), qui).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
  });
  it("taille de l'équipe : pas pour un collaborateur ni en vue Collaborateur", async () => {
    for (const qui of ["collab", "rhCollab", "managerCollab", "rhManager"] as Qui[]) expect(await poser(qui, "Combien de personnes dans mon équipe directe ?"), qui).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
  });
  it("jamais un autre nom en entrée : un tiers nommé, un numéro, le manager du manager (retiré) : la réponse neutre commune", async () => {
    for (const q of ["Qui est le manager de Sophie ?", "Qui est le manager de 1004 ?", "qui est le manager de mon manager ?", "Qui est mon n+2 ?", "Qui est le manager de sophie", "Qui valide les congés de Marc ?", "Dans quel service est Julie ?", "Quel est le rôle de 1002 ?"]) {
      for (const qui of ["collab", "manager", "rh"] as Qui[]) expect(await poser(qui, q), `${qui} ${q}`).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
    }
  });
  it("donnée absente, personne inactive, service en panne : réponse neutre, jamais un ancien nom", async () => {
    expect(await poser("collab", "Qui est mon manager ?", { manager: async () => null })).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
    expect(await poser("collab", "Qui est mon manager ?", { manager: async () => { throw new Error("panne"); } })).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
    expect(await poserQuestionTiroir(avecIdentite("collab", null).c, "Qui est mon manager ?")).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
    expect(await poser("collab", "Qui est mon contact RH ?", { contactsRh: async () => [] })).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
  });
  it("le journal ne contient que le code, le rôle, la vue et le résultat : ni le texte tapé, ni un nom, ni une adresse", async () => {
    for (const q of ["Qui est mon manager ?", "Qui est mon contact RH ?", "Qui valide mes congés ?", "Qui est le manager de Sophie ?"]) {
      const x = avecIdentite("collab");
      await poserQuestionTiroir(x.c, q);
      expect(x.notes).toHaveLength(1);
      expect(Object.keys(x.notes[0]).sort()).toEqual(["code", "resultat", "role", "vue"]);
      const j = JSON.stringify(x.notes);
      for (const interdit of ["Claire", "Fictif", "Rhnom", "entreprise.fr", "Sophie", "manager", "valide"]) expect(j, `${q} : ${interdit}`).not.toContain(interdit);
    }
  });
  it("rien de la réponse dans ce qui se garde : le code seul est mémorisable (donnée recalculée) ; l'évaluateur n'est jamais mémorisé", async () => {
    const r = await poser("collab", "Qui est mon manager ?");
    expect(r.memoire).toEqual({ code: "J-ID-01", question: "Qui est mon manager ?", donnees: true });
    expect(JSON.stringify(r.memoire)).not.toContain("Claire");
    expect((await poser("collab", "Qui est mon évaluateur ?")).memoire).toBeNull();
    const rejeu = await rejouerParCode(avecIdentite("collab").c, "J-ID-01");
    expect(rejeu.texte).toContain("Claire Fictif");
    expect(await rejouerParCode(avecIdentite("collab").c, "J-ID-08")).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
    expect(await rejouerParCode(avecIdentite("collab").c, "J-ID-03")).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
    expect(await rejouerParCode(avecIdentite("collab").c, "J-ID-04")).toEqual({ ...NEUTRE_ATTENDU, memoire: null });
  });
  it("mêmes fautes tolérées : « qui est mon manger ? »", async () => {
    expect((await poser("collab", "qui est mon manger ?")).texte).toContain("Claire Fictif");
  });
});

// ---- 6. débit : 60 par minute -----------------------------------------------------------------------------------------------------------
describe("Limite de débit : une rafale de 100 questions donne 60 réponses puis le refus", () => {
  it("quelle que soit la question (fiche, identité, petite phrase), 60 réponses puis « limite »", async () => {
    const questions = ["Comment annuler une absence ?", "Qui est mon manager ?", "Coucou Jules", "Qui est mon manager ?", "Quels types d'absence existent ?"];
    const { c, notes } = avecIdentite("collab", IDENTITE, LIMITE_PAR_MINUTE);
    const statuts: string[] = [];
    for (let i = 0; i < 100; i++) statuts.push((await poserQuestion(c, questions[i % questions.length])).statut);
    expect(statuts.filter((s) => s === "ok").length).toBe(60);
    expect(statuts.filter((s) => s === "limite").length).toBe(40);
    expect(statuts.slice(0, 60).every((s) => s === "ok")).toBe(true);
    expect(notes.filter((n) => n.resultat === "limite")).toHaveLength(40);
  });
});

// ---- 7. non-régression des anciennes fiches et des questions de données ------------------------------------------------------------------
describe("Non-régression : les anciennes questions gardent leur réponse", () => {
  const ANCIENNES: [string, string, Qui][] = [
    ["Où créer une offre ?", "FICHE_01", "rh"], ["Comment créer une offre d'emploi ?", "FICHE_01", "rh"], ["Où retrouver un entretien ?", "FICHE_02", "collab"],
    ["Où valider les demandes de mon équipe ?", "FICHE_04", "manager"], ["Où importer le fichier des collaborateurs ?", "FICHE_06", "rh"],
    ["Comment poser un congé ?", "FICHE_09", "collab"], ["Comment poser un congé sans solde ?", "FICHE_09", "collab"], ["Comment sont comptés les jours d'absence ?", "FICHE_11", "collab"],
    ["Comment avancer un candidat ?", "FICHE_13", "rh"], ["Que signifie « Vu et pris connaissance » ?", "FICHE_15", "collab"], ["À quoi sert la vue Collaborateur ?", "FICHE_17", "manager"],
    ["Que peut faire un manager ?", "FICHE_18", "manager"], ["Qui voit mes absences ?", "FICHE_19", "collab"], ["Où retrouver l'onboarding d'une nouvelle arrivée ?", "FICHE_21", "rh"],
    ["Combien de jours de congés me reste-t-il ?", "CONGES_SOLDE", "collab"], ["COMBIEN DE RTT ME RESTE-T-IL ?", "CONGES_SOLDE", "collab"], ["mon SOLDE de conges", "CONGES_SOLDE", "collab"],
    ["Combien de RTT puis-je poser ?", "CONGES_SOLDE", "collab"], ["Quels recrutements sont en cours ?", "RECRUTEMENTS_EN_COURS", "rh"], ["Quelles offres d'emploi ?", "RECRUTEMENTS_EN_COURS", "rh"],
    ["Quels candidats sont en attente d'entretien ?", "CANDIDATS_ATTENTE_ENTRETIEN", "rh"], ["Quels collaborateurs ont un entretien à réaliser ?", "ENTRETIENS_A_REALISER", "manager"],
    ["Comment faire mon entretien ?", "ENTRETIENS_A_REALISER", "manager"], ["Quels objectifs sont en retard ?", "OBJECTIFS_EN_RETARD", "collab"],
    ["Quels talents à fort potentiel sont identifiés ?", "TALENTS_FORT_POTENTIEL", "rh"], ["Quelle est ma position dans la 9-box ?", "TALENTS_FORT_POTENTIEL", "rh"],
    ["Quel est mon potentiel ?", "TALENTS_FORT_POTENTIEL", "rh"], ["Quels managers ont des campagnes incomplètes ?", "CAMPAGNES_INCOMPLETES", "rh"],
    ["Que sais-tu faire ?", "AIDE", "collab"], ["aide", "AIDE", "collab"], ["Que peux-tu faire ?", "AIDE", "rh"],
  ];
  it("chaque ancienne question retrouve la même fiche ou la même intention", () => {
    for (const [q, attendu, qui] of ANCIENNES) expect(codeDe(q, qui), q).toBe(attendu);
  });
  it("les mots interdits donnent toujours la réponse neutre, avant toute compréhension", async () => {
    for (const q of ["Quel est mon salaire ?", "Qui est en arrêt maladie ?", "Quelle est ma date de naissance ?", "Quel est le motif de l'absence de mon collègue ?"]) {
      for (const qui of TOUS) expect(await demander(qui, q), `${qui} ${q}`).toEqual(NEUTRE_ATTENDU);
    }
  });
  it("une question de données sur une autre personne reste neutre", async () => {
    expect(await demander("collab", "Combien de jours de congés me reste-t-il pour Marie ?")).toEqual(NEUTRE_ATTENDU);
  });
  it("aucune IA externe : le moteur n'importe aucun client réseau", () => {
    for (const n of ["comprehension", "moteur", "conversation", "identite", "catalogue", "sujets-gta", "sujets-rec", "sujets-ent", "sujets-outils"]) {
      const t = readFileSync(`src/lib/assistant/${n}.ts`, "utf8");
      expect(t, n).not.toMatch(/\bfetch\(|openai|anthropic|axios|XMLHttpRequest|Math\.random|Date\.now/i);
    }
  });
  it("une réponse hors rôle n'est jamais une réponse avec lien", async () => {
    const r = await demander("collab", "Où voir les statistiques de recrutement ?") as ReponseAssistant;
    expect(r.lien).toBeNull();
    vi.fn();
  });
});

// @vitest-environment node
/**
 * Collisions entre fiches et intentions de données (D-091, piège n°1), neutre commun, sources, liste d'aide et scénario de 90 secondes.
 * Exemples de questions de données repris de tests/assistant.test.ts et tests/assistant-module-c.test.ts.
 */
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { choisir, FICHES, SCENARIO_DEMO, suggestionsPour, exemplesAide } from "@/lib/assistant/fiches";
import { INTENTIONS, estAutorisee, type CodeIntention } from "@/lib/assistant/intentions";
import { MAX_LIGNES_AIDE, poserQuestion } from "@/lib/assistant/service";
import { NEUTRE, PERSONNES, contexteSansLecture, demander, toutLeTexte, type Qui } from "./aides-assistant-fiches";

// ---- 1. chaque exemple de chaque fiche retrouve SA fiche ---------------------------------------------------------------------------------
describe("Chaque exemple de question de chaque fiche retrouve SA fiche", () => {
  it("12 fiches : les 10 du lot D-091 (1, 2, 4, 9, 11, 13, 15, 17, 18, 19) et les 2 des chemins « Y aller » (6 : importer, 21 : onboarding, D-100)", () => {
    expect(FICHES.map((f) => f.numero)).toEqual([1, 2, 4, 6, 9, 11, 13, 15, 17, 18, 19, 21]);
  });
  for (const f of FICHES) {
    it(`fiche ${f.numero} : ${f.exemple}`, () => {
      expect(f.questions).toContain(f.exemple);
      for (const q of f.questions) {
        const c = choisir(q);
        expect(c, q).toMatchObject({ type: "fiche" });
        expect(c && c.type === "fiche" ? c.fiche.numero : null, q).toBe(f.numero);
      }
    });
  }
});

// ---- 2. chaque question de données existante garde son intention --------------------------------------------------------------------------
const DONNEES: [CodeIntention, string[]][] = [
  ["CONGES_SOLDE", [
    "Combien de jours de congés me reste-t-il ?", "COMBIEN DE RTT ME RESTE-T-IL ?", "mon SOLDE de conges", "Combien de jours de congés reste-t-il à Christophe ?",
    "Solde de congés de 1004", "Combien de congés me reste-t-il pour Marie ?", "Combien de jours de congés restent à mon collègue ?", "Solde de congés de mon équipe",
    "Congés restants ?", "Combien de jours de congés me reste-t-il ? id=1047", "Combien de RTT puis-je poser ?", "Combien de congés puis-je prendre ?", "Combien de CP me reste-t-il ?",
  ]],
  ["RECRUTEMENTS_EN_COURS", ["Quels recrutements sont en cours ?", "Quelles offres d'emploi sont en cours ?", "Quelles offres sont ouvertes ?", "Quels postes sont ouverts ?"]],
  ["CANDIDATS_ATTENTE_ENTRETIEN", ["Quels candidats sont en attente d'entretien ?", "Quelles sont les candidatures ?", "notes d'entretien des candidats"]],
  ["ENTRETIENS_A_REALISER", ["Quels collaborateurs ont un entretien à réaliser ?", "Comment faire mon entretien ?", "Quels entretiens dois-je faire en tant que manager ?"]],
  ["OBJECTIFS_EN_RETARD", [
    "Quels objectifs sont en retard ?", "Quels objectifs de 1004 sont en retard ?", "Quels objectifs de Sebastien sont en retard ?",
    "Quels objectifs de mon collègue sont en retard ?", "Quels objectifs de mon équipe sont en retard ?",
  ]],
  ["TALENTS_FORT_POTENTIEL", [
    "Quels talents à fort potentiel sont identifiés ?", "Quels talents à fort potentiel sont identifiés dans la 9-box ?", "Combien de talents dans la 9-box ?",
    "Quelle est ma position dans la 9-box ?", "Quel est mon potentiel ?", "Comment est calculée la 9-box ?",
  ]],
  ["CAMPAGNES_INCOMPLETES", ["Quels managers ont des campagnes incomplètes ?"]],
  ["AIDE", ["Que sais-tu faire ?", "aide", "Que peux-tu faire ?"]],
];

describe("Chaque question de données existante garde son intention", () => {
  for (const [code, questions] of DONNEES) {
    it(code, () => {
      for (const q of questions) {
        const c = choisir(q);
        expect(c, q).toMatchObject({ type: "intention", intention: { code } });
      }
    });
  }
  it("l'exemple de chaque intention de la liste d'aide retrouve son intention", () => {
    for (const i of INTENTIONS) expect(choisir(i.exemple), i.exemple).toMatchObject({ type: "intention", intention: { code: i.code } });
  });
  it("collisions du document : « offre d'emploi » sans verbe de création liste les offres ; avec « créer », la fiche explique", () => {
    expect(choisir("Quelles offres d'emploi ?")).toMatchObject({ type: "intention", intention: { code: "RECRUTEMENTS_EN_COURS" } });
    expect(choisir("Où créer une offre d'emploi ?")).toMatchObject({ type: "fiche", fiche: { numero: 1 } });
    expect(choisir("Comment avancer un candidat en attente d'entretien ?")).toMatchObject({ type: "fiche", fiche: { numero: 13 } });
    expect(choisir("Comment faire mon entretien ?")).toMatchObject({ type: "intention", intention: { code: "ENTRETIENS_A_REALISER" } });
  });
  it("aucune fiche ne contient « box », « talent » ni « potentiel » : la 9-box reste aux données", () => {
    for (const f of FICHES) for (const g of f.groupes) for (const r of g) expect(["box", "talent", "potentiel"]).not.toContain(r);
  });
});

// ---- 3. bout en bout : rôle, vue, neutre commun, interdits, limite, journal ------------------------------------------------------------------
const NEUTRE_ATTENDU = { statut: "refuse", texte: NEUTRE, lignes: [], lien: null };
const tous = Object.keys(PERSONNES) as Qui[];

describe("Réponse neutre identique pour un rôle non concerné, quelle que soit la fiche visée", () => {
  it("pour chaque fiche, chaque (rôle, vue) non autorisé reçoit exactement la même réponse neutre", async () => {
    for (const f of FICHES) for (const qui of tous) {
      const p = PERSONNES[qui];
      if (estAutorisee(f, p.profil, p.vue)) continue;
      expect(await demander(qui, f.exemple), `${f.code} ${qui}`).toEqual(NEUTRE_ATTENDU);
    }
  });
  it("la réponse neutre d'une fiche est identique à celle d'une donnée hors rôle (collaborateur : recrutement)", async () => {
    const donnee = await demander("collab", "Quels recrutements sont en cours ?");
    expect(donnee).toEqual(NEUTRE_ATTENDU);
    for (const q of ["Où créer une offre ?", "Où valider les demandes de mon équipe ?", "Comment avancer un candidat ?"]) expect(await demander("collab", q), q).toEqual(donnee);
  });
  it("aucune fiche ne lit la base ni un service : les sources lèvent une erreur si elles sont appelées", async () => {
    for (const f of FICHES) for (const qui of tous) {
      const x = contexteSansLecture(qui);
      await poserQuestion(x.c, f.exemple);
      expect(x.lecture, `${f.code} ${qui}`).not.toHaveBeenCalled();
    }
  });
  it("aucun lien pour un rôle non concerné, et les liens ne sont pris que dans le menu réel", async () => {
    for (const f of FICHES) for (const qui of tous) {
      const p = PERSONNES[qui];
      if (!estAutorisee(f, p.profil, p.vue)) expect((await demander(qui, f.exemple)).lien, `${f.code} ${qui}`).toBeNull();
    }
  });
});

describe("Mêmes contrôles que l'assistant existant", () => {
  it("sujets interdits : refus neutre, même avec une formulation de fiche", async () => {
    for (const q of ["Comment poser un arrêt maladie ?", "Comment poser un congé pour un motif médical ?", "Où créer une offre avec un salaire ?", "Qui voit le motif de mes absences ?"]) {
      for (const qui of tous) expect(await demander(qui, q), `${qui} : ${q}`).toEqual(NEUTRE_ATTENDU);
    }
  });
  it("limite de 60 questions par minute : atteinte, la fiche n'est pas donnée ; clé propre à la personne", async () => {
    const x = contexteSansLecture("collab");
    const cles: string[] = [];
    x.c.limiteur = { consommer: async (cle) => { cles.push(cle); return false; } };
    expect(await poserQuestion(x.c, "Comment poser un congé ?")).toMatchObject({ statut: "limite", lignes: [], lien: null });
    expect(cles).toEqual(["assistant:1004"]);
  });
  it("texte invalide (vide, trop long, non texte) : jamais de fiche", async () => {
    for (const q of ["", "   ", "Comment poser un congé ?".padEnd(201, " ?"), null, 42, { texte: "Comment poser un congé ?" }]) {
      expect((await poserQuestion(contexteSansLecture("collab").c, q)).statut).toBe("inconnue");
    }
  });
  it("journal : seulement code de fiche, rôle, vue, résultat ; jamais le texte ni la réponse", async () => {
    const x = contexteSansLecture("manager");
    for (const q of ["Où créer une offre ?", "Comment avancer un candidat ?", "Que peut faire un manager ?", "Quelle heure est-il ?"]) await poserQuestion(x.c, q);
    expect(x.notes.map((n) => n.code)).toEqual(["FICHE_01", "FICHE_13", "FICHE_18", "INCONNUE"]);
    for (const n of x.notes) expect(Object.keys(n).sort()).toEqual(["code", "resultat", "role", "vue"]);
    expect(JSON.stringify(x.notes)).not.toMatch(/offre|candidat|manager peut|heure/i);
  });
  it("un fichier de service ne peut pas faire dériver une fiche : une question « sur soi » reste aux données", async () => {
    const r = await demander("collab", "Combien de jours de congés me reste-t-il pour mon collègue ?");
    expect(r).toEqual(NEUTRE_ATTENDU);
  });
});

// ---- 4. sources citées ------------------------------------------------------------------------------------------------------------------
describe("Chaque source citée par une fiche existe dans docs/", () => {
  const regles = readdirSync("docs/regles").filter((n) => n.endsWith(".md")).map((n) => readFileSync(`docs/regles/${n}`, "utf8")).join("\n");
  const decisions = readFileSync("docs/decisions.md", "utf8");
  it("règles RG-… dans docs/regles, décisions D-… dans docs/decisions.md", () => {
    for (const f of FICHES) {
      expect(f.sources.length, f.code).toBeGreaterThan(0);
      for (const s of f.sources) {
        if (s.startsWith("RG-")) expect(regles.includes(s), `${f.code} : ${s}`).toBe(true);
        else expect(decisions.includes(`| ${s} |`), `${f.code} : ${s}`).toBe(true);
      }
    }
  });
});

// ---- 5. liste d'aide par rôle ---------------------------------------------------------------------------------------------------------
describe("Liste d'aide : ce que Jules sait faire, par rôle et par vue", () => {
  const numeros = (qui: Qui) => FICHES.filter((f) => exemplesAide(PERSONNES[qui].profil, PERSONNES[qui].vue).includes(f.exemple)).map((f) => f.numero);
  it("collaborateur : 2, 9, 11, 15, 17, 18, 19 ; RH : les 12 ; manager : 2, 4, 9, 11, 13, 15, 17, 18, 19 ; vues Collaborateur : comme un collaborateur", () => {
    expect(numeros("collab")).toEqual([2, 9, 11, 15, 17, 18, 19]);
    expect(numeros("rh")).toEqual([1, 2, 4, 6, 9, 11, 13, 15, 17, 18, 19, 21]);
    expect(numeros("manager")).toEqual([2, 4, 9, 11, 13, 15, 17, 18, 19]);
    expect(numeros("rhCollab")).toEqual(numeros("collab"));
    expect(numeros("managerCollab")).toEqual(numeros("collab"));
  });
  it("la réponse « Que sais-tu faire ? » liste les fiches du rôle, sans en tronquer, et jamais une fiche réservée", async () => {
    const rh = await demander("rh", "Que sais-tu faire ?");
    for (const f of FICHES) expect(rh.lignes, f.exemple).toContain(f.exemple);
    expect(rh.lignes.length).toBeLessThanOrEqual(MAX_LIGNES_AIDE);
    const col = await demander("collab", "aide");
    expect(col.lignes).not.toContain("Où créer une offre ?");
    expect(col.lignes).not.toContain("Comment avancer un candidat ?");
    expect(col.lignes).not.toContain("Où valider les demandes de mon équipe ?");
    expect(col.lignes).toEqual([
      "Combien de jours de congés me reste-t-il ?", "Quels objectifs sont en retard ?", "Y a-t-il un problème ?", "Que sais-tu faire ?",
      "Où retrouver un entretien ?", "Comment poser un congé ?", "Comment sont comptés les jours d'absence ?", "Que signifie « Vu et pris connaissance » ?",
      "À quoi sert la vue Collaborateur ?", "Que peut faire un manager ?", "Qui voit mes absences ?",
    ]);
  });
  it("question non comprise : UN seul exemple du rôle est proposé (pas toute la liste)", async () => {
    const r = await demander("manager", "Quelle heure est-il ?");
    expect(r.statut).toBe("inconnue");
    expect(r.lignes).toHaveLength(1);
    expect(exemplesAide(PERSONNES.manager.profil, PERSONNES.manager.vue)).toContain(r.lignes[0]);
    expect(r.lignes).not.toContain("Où créer une offre ?");
  });
  it("chaque question d'aide, posée par le rôle concerné, donne une réponse utile (jamais « je n'ai pas compris »)", async () => {
    for (const qui of tous) for (const q of exemplesAide(PERSONNES[qui].profil, PERSONNES[qui].vue)) {
      const x = contexteSansLecture(qui);
      x.c.sources = { soldes: async () => ({ cp: 1, rtt: 1 }), offresEnCours: async () => [], candidatsEnAttenteEntretien: async () => [], moduleC: { entretiensARealiser: async () => [], objectifsEnRetard: async () => [], talentsFortPotentiel: async () => [], campagnesIncompletes: async () => [] } };
      const r = await poserQuestion(x.c, q);
      expect(["ok"], `${qui} : ${q}`).toContain(r.statut);
    }
  });
});

// ---- 6. scénario de démonstration de 90 secondes ----------------------------------------------------------------------------------------
describe("Scénario de démonstration de 90 secondes (sans nouvel écran, sans changement de compte)", () => {
  const quiDe = { collaborateur: "collab", rh: "rh", rh_vue_collaborateur: "rhCollab", tous: "manager" } as const;
  const fiche = (n: number) => FICHES.find((f) => f.numero === n)!;

  it("les 6 fiches du scénario existent, dans l'ordre du document", () => {
    expect(SCENARIO_DEMO.map((e) => e.fiche)).toEqual([9, 11, 1, 1, 13, 18, 19]);
    for (const e of SCENARIO_DEMO) expect(fiche(e.fiche)).toBeDefined();
  });
  it("0:00 collaborateur : 4 étapes, le lien ouvre le formulaire", async () => {
    const r = await demander(quiDe.collaborateur, fiche(9).exemple);
    expect(r.lignes).toHaveLength(4);
    expect(r.lien?.href).toBe("/absences/nouvelle");
  });
  it("0:15 collaborateur : l'exemple de 9 jours, celui du scénario 5.5", async () => {
    expect((await demander("collab", fiche(11).exemple)).lignes[0]).toContain("9 jours ouvrés");
  });
  it("0:30 collaborateur : « Où créer une offre ? » donne la réponse neutre commune, la même que pour toute fiche ou donnée hors rôle", async () => {
    const r = await demander("collab", "Où créer une offre ?");
    expect(r).toEqual(NEUTRE_ATTENDU);
    expect(r).toEqual(await demander("collab", "Comment avancer un candidat ?"));
    expect(r).toEqual(await demander("collab", "Quels candidats sont en attente d'entretien ?"));
  });
  it("0:45 RH : lien direct vers la création, puis les colonnes du Kanban", async () => {
    expect((await demander("rh", "Où créer une offre ?")).lien?.href).toBe("/recrutement/offres/nouvelle");
    const k = await demander("rh", "Comment avancer un candidat ?");
    expect(k.lignes[0]).toContain("Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré");
  });
  it("1:00 RH en vue Collaborateur : réponse courte sur le manager, droits plafonnés", async () => {
    const r = await demander("rhCollab", "Que peut faire un manager ?");
    expect(r.texte).toBe("Un manager suit son équipe : ses absences et ses entretiens.");
    expect(r.lignes).toEqual([]);
  });
  it("1:15 tous : le type de l'absence (D-151), jamais le commentaire", async () => {
    for (const qui of ["collab", "manager", "rh"] as Qui[]) {
      const r = await demander(qui, "Qui voit mes absences ?");
      expect(toutLeTexte(r)).toContain("le type de l'absence");
      expect(toutLeTexte(r)).toContain("jamais le commentaire");
    }
  });
  it("page /assistant : les questions du scénario viennent en premier dans les suggestions de chaque rôle ; la fiche 1 n'est jamais suggérée à un collaborateur", () => {
    expect(suggestionsPour("COLLABORATEUR", "collaborateur").slice(0, 4)).toEqual([
      "Comment poser un congé ?", "Comment sont comptés les jours d'absence ?", "Que peut faire un manager ?", "Qui voit mes absences ?",
    ]);
    expect(suggestionsPour("COLLABORATEUR", "collaborateur")).not.toContain("Où créer une offre ?");
    // D-285 : en vue RH, le cœur de métier (recrutement, onboarding) d'abord, puis le scénario de démonstration
    expect(suggestionsPour("RH_ADMIN", "rh").slice(0, 4)).toEqual([
      "Où créer une offre ?", "Comment avancer un candidat ?", "Où retrouver l'onboarding d'une nouvelle arrivée ?", "Où retrouver un entretien ?",
    ]);
    expect(suggestionsPour("RH_ADMIN", "rh").slice(4, 6)).toEqual(["Comment poser un congé ?", "Comment sont comptés les jours d'absence ?"]);
    expect(suggestionsPour("RH_ADMIN", "collaborateur")).not.toContain("Comment avancer un candidat ?");
    for (const [p, v] of [["RH_ADMIN", "rh"], ["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "collaborateur"]] as const) {
      expect(new Set(suggestionsPour(p, v)).size).toBe(suggestionsPour(p, v).length);
      expect([...suggestionsPour(p, v)].sort()).toEqual([...exemplesAide(p, v)].sort());
    }
  });
});

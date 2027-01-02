/**
 * Jules expert Recrutement (L3, D-467) : « Où en est <personne> ? », « Où en est l'offre <intitulé> ? », « Conseille-moi sur l'offre… »,
 * diagnostic des offres (OFFRES_DIAGNOSTIC) et « Y aller avec moi » vers la fiche ou l'offre.
 * Garde-fous : périmètre des services (RH en vue RH, manager rattaché en vue Manager), refus neutre, jamais de note ni de coordonnées,
 * jamais de décision, journal = code, rôle, vue, résultat. Les fonctions pures (recrutement-regles) sont testées en direct.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { brancher, ctx as ctxRec, monde, OFFRE, type Monde } from "./aides-recrutement";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";
import type { CarteSuivi, ContexteAssistant, JournalAssistant, OffreSuivi } from "@/lib/assistant/types";

const DATE = "2026-12-16";
const NEUTRE = "Je n'ai pas cette information pour toi.";
const KARIM = "99999999-9999-4999-8999-999999999999";
let m: Monde;
let svc: typeof import("@/lib/assistant/service");
let sourcesDepuisServices: typeof import("@/lib/assistant/sources").sourcesDepuisServices;

beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.candidatures[0].colonne = "Présélectionné";
  m.tables.candidatures.push({ ...m.tables.candidatures[0], id: KARIM, nom: "DUBOIS", prenom: "Karim", colonne: "Nouveau", email: "k@example.org" });
  brancher(m);
  svc = await import("@/lib/assistant/service");
  ({ sourcesDepuisServices } = await import("@/lib/assistant/sources"));
});

const ROLE = { 1091: "RH_ADMIN", 1002: "MANAGER", 1094: "MANAGER", 1004: "COLLABORATEUR" } as const;
type Id = keyof typeof ROLE;
const VUE_DEFAUT = { 1091: "rh", 1002: "manager", 1094: "manager", 1004: "collaborateur" } as const;
function monter(id: Id, vue: "rh" | "manager" | "collaborateur" = VUE_DEFAUT[id]) {
  const notes: Parameters<JournalAssistant["noter"]>[0][] = [];
  const c: ContexteAssistant = {
    moi: { id, profil: ROLE[id] }, vue, dateRef: DATE, limiteur: { consommer: async () => true }, journal: { noter: async (e) => { notes.push(e); } },
    sources: sourcesDepuisServices(contexteAbs(fabriquerDepotAbs().depot, id, DATE, vue), ctxRec(id, ROLE[id], vue)),
  };
  return { c, notes };
}
const demander = async (id: Id, q: string, vue?: "rh" | "manager" | "collaborateur") => {
  const x = monter(id, vue);
  return { r: await svc.poserQuestionTiroir(x.c, q), notes: x.notes };
};

describe("Une personne du périmètre (REC_CANDIDAT)", () => {
  it("RH : étape, ancienneté, prochaine étape, pièces, lien « Y aller avec moi » vers la fiche ; aucune coordonnée ni note", async () => {
    const { r, notes } = await demander(1091, "Où en est la candidature de Léa Marchand ?");
    expect(r.statut).toBe("ok");
    expect(r.texte).toContain("Léa MARCHAND".replace("MARCHAND", "MARCHAND"));
    expect(r.texte).toMatch(/Présélectionné/);
    expect(r.lignes).toContain("Offre : Chargé(e) de paie");
    expect(r.lignes.some((l) => l.startsWith("Prochaine étape"))).toBe(true);
    expect(r.lignes).toContain("CV : présent");
    expect(r.lien).toEqual({ href: `/recrutement/offres/${OFFRE}?fiche=${m.tables.candidatures[0].id}`, libelle: "Y aller avec moi" });
    expect(JSON.stringify(r)).not.toMatch(/example\.org|06 39|LinkedIn/); // ni e-mail, ni téléphone, ni source
    expect(r.memoire).toBeNull();
    expect(notes).toEqual([{ code: "REC_CANDIDAT", role: "RH_ADMIN", vue: "rh", resultat: "ok" }]);
  });
  it("manager rattaché : même réponse ; manager non rattaché et RH en vue Manager : la question suit le chemin habituel (rien n'est révélé)", async () => {
    expect((await demander(1002, "Où en est Karim Dubois ?")).r.texte).toMatch(/Karim DUBOIS est à l'étape « Nouveau »/);
    for (const [id, vue] of [[1094, undefined], [1091, "manager"]] as const) {
      const { r } = await demander(id, "Où en est Karim Dubois ?", vue);
      expect(JSON.stringify(r)).not.toMatch(/Karim|DUBOIS|Chargé/);
    }
  });
  it("collaborateur : refus neutre, aucune lecture", async () => {
    const { r } = await demander(1004, "Où en est Karim Dubois ?");
    expect(JSON.stringify(r)).not.toMatch(/Karim|DUBOIS|Chargé|Y aller avec moi/);
  });
  it("nom absent du périmètre : aucune réponse sur la personne", async () => {
    const { r } = await demander(1091, "Où en est Jean Inconnu ?");
    expect(r.lien).toBeNull();
    expect(r.texte).not.toMatch(/Inconnu est/);
  });
  it("question « comment » : explication (fiche), jamais une recherche de nom", async () => {
    const { r } = await demander(1091, "Comment ouvrir la fiche d'un candidat ?");
    expect(r.texte).toMatch(/Ouvre l'offre dans Recrutement/);
  });
});

describe("Une offre du périmètre (REC_OFFRE, REC_RECO)", () => {
  it("état de l'offre : étapes en nombres et points d'attention, lien vers l'offre", async () => {
    const { r, notes } = await demander(1091, "Où en est l'offre Chargé de paie ?");
    expect(r.statut).toBe("ok");
    expect(r.texte).toContain("Offre « Chargé(e) de paie »");
    expect(r.texte).toContain("1 en « Nouveau »");
    expect(r.lien).toEqual({ href: `/recrutement/offres/${OFFRE}`, libelle: "Y aller avec moi" });
    expect(notes[0]).toEqual({ code: "REC_OFFRE", role: "RH_ADMIN", vue: "rh", resultat: "ok" });
  });
  it("recommandation : compétences seulement, explication claire, décision laissée à la personne", async () => {
    const { r, notes } = await demander(1002, "Conseille-moi sur l'offre Chargé de paie");
    expect(r.texte).toMatch(/dont les compétences couvrent le mieux|ne peux pas comparer/);
    expect(r.texte).toMatch(/la décision reste la tienne|compétences/);
    expect(notes[0].code).toBe("REC_RECO");
  });
});

describe("Diagnostic des offres (OFFRES_DIAGNOSTIC)", () => {
  it("droits : RH en vue RH et manager en vue Manager seulement ; collaborateur : refus neutre", async () => {
    const { INTENTIONS } = await import("@/lib/assistant/intentions");
    expect(INTENTIONS.find((x) => x.code === "OFFRES_DIAGNOSTIC")!.droits).toEqual([{ profil: "RH_ADMIN", vue: "rh" }, { profil: "MANAGER", vue: "manager" }]);
    expect((await demander(1004, "Quelles offres sont en retard ?")).r).toMatchObject({ statut: "refuse", texte: NEUTRE });
  });
  it("RH : réponse calculée, une ligne par offre, jamais de nom de candidat", async () => {
    const { r, notes } = await demander(1091, "Quelles offres sont en retard ?");
    expect(r.statut).toBe("ok");
    expect(JSON.stringify(r)).not.toMatch(/Karim|Léa|MARCHAND|DUBOIS/);
    expect(notes[0].code).toBe("OFFRES_DIAGNOSTIC");
  });
});

describe("Calculs purs (RG-REC-116, D-179)", () => {
  const carte = (o: Partial<CarteSuivi>): CarteSuivi => ({ id: "c", prenom: "A", nom: "B", colonne: "Nouveau", joursEtape: 1, correspondance: null, nonConsultee: false, motifAPreciser: false, ...o });
  const offre = (cartes: CarteSuivi[], o: Partial<OffreSuivi> = {}): OffreSuivi => ({ id: "o", intitule: "Chef de projet", statut: "publiee", clotureDepassee: false, ouverte: true, cartes, ...o });
  it("retards au-delà des seuils de l'étape et goulot nommé en nombres", async () => {
    const { pointsOffre } = await import("@/lib/assistant/recrutement-regles");
    const p = pointsOffre(offre([carte({ joursEtape: 9 }), carte({ id: "d", joursEtape: 2 }), carte({ id: "e", colonne: "Offre envoyée", joursEtape: 8 }), carte({ id: "f", colonne: "Entretien planifié", joursEtape: 14 })]));
    expect(p).toEqual(["1 candidature à trier depuis plus de 7 jours", "1 offre envoyée sans réponse depuis plus de 7 jours : relance le candidat"]);
  });
  it("recommandation : top 3 par correspondance, ignore Refusé et Intégré, jamais de refus automatique", async () => {
    const { recommandations } = await import("@/lib/assistant/recrutement-regles");
    const r = recommandations(offre([carte({ id: "1", prenom: "Ana", correspondance: 40 }), carte({ id: "2", prenom: "Bob", correspondance: 90 }), carte({ id: "3", prenom: "Cléo", correspondance: 70 }), carte({ id: "4", prenom: "Dan", correspondance: 60 }), carte({ id: "5", prenom: "Eve", colonne: "Refusé", correspondance: 100 })]));
    expect(r.lignes.map((l) => l.split(" ")[0])).toEqual(["Bob", "Cléo", "Dan"]);
    expect(r.texte).toMatch(/décision reste la tienne/);
    expect(r.lignes.join()).not.toMatch(/Eve/);
  });
  it("sans compétences comparables : le dit sans inventer de classement", async () => {
    const { recommandations } = await import("@/lib/assistant/recrutement-regles");
    expect(recommandations(offre([carte({})])).lignes).toEqual([]);
    expect(recommandations(offre([carte({})])).texte).toMatch(/ne peux pas comparer/);
  });
  it("plusieurs personnes ou offres possibles : demande de précision, jamais de choix au hasard", async () => {
    const { choisirCible } = await import("@/lib/assistant/recrutement-regles");
    const a = offre([carte({ id: "1", prenom: "Ana", nom: "Roux" })], { id: "a" });
    const b = offre([carte({ id: "2", prenom: "Ana", nom: "Roux" })], { id: "b", intitule: "Comptable" });
    expect(choisirCible("où en est Ana Roux", [a, b])).toMatchObject({ genre: "ambigu" });
    expect(choisirCible("où en est Ana Roux", [a])).toMatchObject({ genre: "candidat" });
    expect(choisirCible("état de l'offre chef de projet", [a, b])).toMatchObject({ genre: "offre" });
    expect(choisirCible("bonjour", [a, b])).toBeNull();
  });
  it("déclencheur : sans mot de recrutement aucune donnée n'est lue", async () => {
    const { declencheRecrutement } = await import("@/lib/assistant/recrutement-regles");
    expect(declencheRecrutement("Combien de congés me reste-t-il ?")).toBe(false);
    expect(declencheRecrutement("Comment ouvrir la fiche d'un candidat ?")).toBe(false);
    expect(declencheRecrutement("Où en est Ana Roux ?")).toBe(true);
  });
});

describe("Actions après « Confirmer » (L7, D-473)", () => {
  it("RH : une candidature « Nouveau » propose « Présélectionner » avec récap ; rien n'est écrit par Jules", async () => {
    const { r } = await demander(1091, "Où en est Karim Dubois ?");
    expect(r.actions).toEqual([{ type: "deplacer-candidat", id: KARIM, libelle: "Présélectionner", recap: "Karim DUBOIS : passer de « Nouveau » à « Présélectionné »", introduction: expect.any(String), reussite: expect.any(String) }]);
    expect(m.tables.candidatures.find((x) => x.id === KARIM)?.colonne).toBe("Nouveau");
  });
  it("une candidature déjà présélectionnée ne propose pas de déplacement ; le manager reçoit « Présélectionner » mais jamais « Planifier »", async () => {
    expect((await demander(1091, "Où en est Léa Marchand ?")).r.actions).toBeUndefined();
    const r = (await demander(1002, "Planifie un entretien avec Karim Dubois le 18/12 à 14h")).r;
    expect(r.actions?.map((a) => a.type)).toEqual(["deplacer-candidat"]);
  });
  it("RH : « Planifie un entretien… le 18/12 à 14h30 » propose « Planifier » avec type, durée et interlocuteur dans le récap", async () => {
    const r = (await demander(1091, "Planifie un entretien téléphonique avec Léa Marchand le 18/12 à 14h30, 45 minutes")).r;
    expect(r.actions).toEqual([expect.objectContaining({ type: "planifier-entretien", id: expect.stringMatching(/\|2026-12-18\|14:30\|Téléphonique\|45$/), libelle: "Planifier" })]);
    expect(r.actions?.[0].recap).toContain("avec toi comme interlocuteur");
  });
  it("sans heure ou sans date, durée invalide : aucune planification devinée", async () => {
    const { entretienDansLaPhrase } = await import("@/lib/assistant/recrutement-regles");
    expect(entretienDansLaPhrase("Planifie un entretien le 18/12", "2026-12-16")).toBeNull();
    expect(entretienDansLaPhrase("Planifie un entretien à 14h", "2026-12-16")).toBeNull();
    expect(entretienDansLaPhrase("Planifie un entretien le 18/12 à 14h, 50 minutes", "2026-12-16")).toBeNull();
    expect(entretienDansLaPhrase("Planifie un entretien le 18/12 à 9h, une heure", "2026-12-16")).toEqual({ date: "2026-12-18", heure: "09:00", type: "Visio", duree: 60 });
  });
});

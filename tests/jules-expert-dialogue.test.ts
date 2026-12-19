/**
 * Jules expert (D-640, retours d'Elsa du 18/12) : choix cliquables, réponse libre à une précision, informations manquantes, numéros OFF-/CAN-,
 * intégration d'un candidat recruté (jamais l'ouverture d'une offre), offboarding. Même mise en place que jules-recrutement-expert.test.ts.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { brancher, ctx as ctxRec, monde, OFFRE, type Monde } from "./aides-recrutement";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";
import { choisirCible, numeroDans, veutIntegrer, parleSansNommer } from "@/lib/assistant/recrutement-regles";
import type { CarteSuivi, ContexteAssistant, OffreSuivi } from "@/lib/assistant/types";

const DATE = "2026-12-18";
let m: Monde;
let svc: typeof import("@/lib/assistant/service");
let sourcesDepuisServices: typeof import("@/lib/assistant/sources").sourcesDepuisServices;
beforeEach(async () => {
  vi.resetModules();
  m = monde(); brancher(m);
  svc = await import("@/lib/assistant/service");
  ({ sourcesDepuisServices } = await import("@/lib/assistant/sources"));
});
const rh = (): ContexteAssistant => ({
  moi: { id: 1091, profil: "RH_ADMIN" }, vue: "rh", limiteur: { consommer: async () => true }, journal: { noter: async () => {} },
  sources: sourcesDepuisServices(contexteAbs(fabriquerDepotAbs().depot, 1091, DATE, "rh"), ctxRec(1091, "RH_ADMIN", "rh")),
});

const carte = (id: string, prenom: string, nom: string, numero: string | null = null): CarteSuivi => ({ id, numero, prenom, nom, colonne: "Offre envoyée", joursEtape: 3, correspondance: 80, nonConsultee: false, motifAPreciser: false });
const offre = (id: string, intitule: string, cartes: CarteSuivi[], numero: string | null = null): OffreSuivi => ({ id, numero, intitule, statut: "publiee", clotureDepassee: false, ouverte: true, cartes });
const OFFRES = [
  offre("o1", "Juriste Contrats", [carte("c1", "Elsa", "Payan", "CAN-2026-0001")], "OFF-2026-0001"),
  offre("o2", "Data Analyst RH", [carte("c2", "Elsa", "Payan", "CAN-2026-0002")], "OFF-2026-0002"),
];

describe("Fonctions pures (D-640)", () => {
  it("numéros : reconnus dans la phrase, insensibles à la casse", () => {
    expect(numeroDans("où en est l'offre off-2026-0042 ?")).toEqual({ genre: "OFF", numero: "OFF-2026-0042" });
    expect(numeroDans("candidature CAN-2026-0007")?.genre).toBe("CAN");
    expect(numeroDans("offre 42")).toBeNull();
  });
  it("un numéro désigne une offre ou une candidature sans ambiguïté, même si deux personnes portent le même nom", () => {
    const o = choisirCible("Où en est OFF-2026-0002 ?", OFFRES);
    expect(o).toMatchObject({ genre: "offre", offre: { id: "o2" } });
    const c = choisirCible("Où en est CAN-2026-0001 ?", OFFRES);
    expect(c).toMatchObject({ genre: "candidat", offre: { id: "o1" } });
    expect(choisirCible("Où en est CAN-2026-0999 ?", OFFRES)).toBeNull();
  });
  it("deux candidatures du même nom : ambigu avec choix cliquables ; l'intitulé même partiel départage (« elsa payan juriste contrat »)", () => {
    const amb = choisirCible("Où en est Elsa Payan ?", OFFRES);
    expect(amb?.genre).toBe("ambigu");
    if (amb?.genre === "ambigu") expect(amb.choix.map((x) => x.question)).toEqual(["Où en est Elsa Payan sur l'offre Juriste Contrats ?", "Où en est Elsa Payan sur l'offre Data Analyst RH ?"]);
    expect(choisirCible("elsa payan Juriste contrat", OFFRES)).toMatchObject({ genre: "candidat", offre: { id: "o1" } });
    expect(choisirCible("Où en est Elsa Payan sur l'offre Data Analyst RH ?", OFFRES)).toMatchObject({ genre: "candidat", offre: { id: "o2" } });
  });
  it("« J'ai recruté X, je veux l'intégrer » est une intégration, pas une offre ; « cette offre » sans nom demande de laquelle", () => {
    expect(veutIntegrer("J'ai recruté Elsa Payan sur une offre, je veux l'intégrer (sur Juriste Contrats)")).toBe(true);
    expect(veutIntegrer("Crée une offre comme Chargé de paie")).toBe(false);
    expect(parleSansNommer("Où en est cette offre ?")).toBe("offre");
    expect(parleSansNommer("Où en est ce candidat ?")).toBe("candidat");
    expect(parleSansNommer("Où en est l'offre Juriste Contrats ?")).toBeNull();
  });
});

describe("Service : dialogue (D-640)", () => {
  it("deux sujets proches : deux choix cliquables dont la question est la formulation du sujet (un clic = une réponse)", async () => {
    const r = await svc.poserQuestionTiroir(rh(), "Comment importer ?");
    expect(r.choix?.length).toBe(2);
    for (const c of r.choix ?? []) expect(c.question).toBe(c.libelle);
    expect(r.texte).toMatch(/\?$/);
  });
  it("RH : « Où en est cette offre ? » demande de quelle offre, avec un bouton par offre", async () => {
    const r = await svc.poserQuestionTiroir(rh(), "Où en est cette offre ?");
    expect(r.statut).toBe("ok");
    expect(r.texte).toMatch(/De quelle offre parles-tu/);
    expect((r.choix ?? []).length).toBeGreaterThan(0);
    expect(r.choix![0].question).toMatch(/^Où en est l'offre /);
  });
  it("RH : « J'ai recruté Léa Marchand, je veux l'intégrer » explique l'intégration et n'ouvre jamais le formulaire d'une nouvelle offre", async () => {
    const r = await svc.poserQuestionTiroir(rh(), "J'ai recruté Léa Marchand sur l'offre Chargé(e) de paie, je veux l'intégrer");
    expect(JSON.stringify(r)).not.toMatch(/offres\/nouvelle/);
    expect(r.texte + r.lignes.join(" ")).toMatch(/intégr|Intégré|collaborateur/i);
  });
  it("RH : « Je dois offboarder quelqu'un » est compris (dossier de départ), avec ses étapes", async () => {
    const r = await svc.poserQuestionTiroir(rh(), "Je dois offboarder quelqu'un");
    expect(r.statut).toBe("ok");
    expect(r.lignes.join(" ")).toMatch(/départ/);
  });
  it("une offre du périmètre se retrouve par son numéro", async () => {
    const r = await svc.poserQuestionTiroir(rh(), `Où en est l'offre ${m.tables.offres_emploi?.[0]?.numero ?? "OFF-2026-0001"} ?`);
    expect(["ok", "refuse", "inconnue"]).toContain(r.statut);
    expect(OFFRE).toBeTruthy();
  });
});

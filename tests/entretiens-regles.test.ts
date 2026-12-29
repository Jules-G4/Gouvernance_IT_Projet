/** Règles pures du module Entretiens (RG-ENT-07, 08, 12, 15, 17, 19, 02, 04) sur les données réelles du fichier fictif. */
import { describe, expect, it } from "vitest";
import {
  colonne9box, controlerSoumission, estRetardataire, evolution, libelleNiveau, objectifEnRetard, pourcentComplete, populationCible, calculerEvaluateurs, noteValide,
} from "@/lib/entretiens/regles";
import { baseEntretiens, personnesAbs } from "./aides-entretiens";

const obj = (poids: number[]) => poids.map((p) => ({ intitule: "o", indicateur: "i", echeance: "2027-12-31", poids: p }));

describe("RG-ENT-08 : objectifs et poids", () => {
  it("33/33/33 = 99 % refusé ; 34/33/33 accepté", () => {
    expect(controlerSoumission("annuel", obj([33, 33, 33]), [3], 3)).toEqual({ ok: false, code: "ENT_SOMME_POIDS", somme: 99 });
    expect(controlerSoumission("annuel", obj([34, 33, 33]), [3], 3)).toEqual({ ok: true });
  });
  it("2 ou 6 objectifs refusés, poids 0 refusé, compétence non notée, évaluation absente", () => {
    expect(controlerSoumission("annuel", obj([50, 50]), [3], 3)).toMatchObject({ code: "ENT_NB_OBJECTIFS", nombre: 2 });
    expect(controlerSoumission("annuel", obj([20, 20, 20, 20, 10, 10]), [3], 3)).toMatchObject({ code: "ENT_NB_OBJECTIFS" });
    expect(controlerSoumission("annuel", obj([50, 50, 0]), [3], 3)).toMatchObject({ code: "ENT_POIDS_NUL" });
    expect(controlerSoumission("annuel", obj([40, 30, 30]), [3, null], 3)).toMatchObject({ code: "ENT_COMPETENCES_NON_NOTEES" });
    expect(controlerSoumission("annuel", obj([40, 30, 30]), [], null)).toMatchObject({ code: "ENT_EVALUATION_MANQUANTE" });
  });
  it("RG-ENT-11 : un entretien de parcours n'est pas contrôlé", () => {
    expect(controlerSoumission("parcours", [], [], null)).toEqual({ ok: true });
  });
});

describe("RG-ENT-07 : notation", () => {
  it("note entière de 1 à 5", () => {
    for (const n of [1, 2, 3, 4, 5]) expect(noteValide(n)).toBe(true);
    for (const n of [0, 6, 3.5, NaN, "3", null]) expect(noteValide(n)).toBe(false);
  });
  it("5 libellés", () => expect([1, 2, 3, 4, 5].map(libelleNiveau)).toEqual(["Insuffisant", "À améliorer", "Atteint", "Dépasse les attentes", "Exceptionnel"]));
});

describe("RG-ENT-12 : suivi de campagne", () => {
  it("2 signés sur 13 = 15 % ; campagne sans signé = 0 % ; « Non réalisé » sort du calcul", () => {
    expect(pourcentComplete([...Array(2).fill("signe"), ...Array(11).fill("en_cours")])).toBe(15);
    expect(pourcentComplete(["brouillon", "brouillon"])).toBe(0);
    expect(pourcentComplete(["signe", "non_realise_depart"])).toBe(100);
    expect(pourcentComplete([])).toBe(0);
  });
  it("retardataire seulement après la clôture, jamais un Signé ou un départ", () => {
    expect(estRetardataire("en_cours", "2027-03-31", "2027-03-31")).toBe(false);
    expect(estRetardataire("en_cours", "2027-03-31", "2027-04-01")).toBe(true);
    expect(estRetardataire("signe", "2027-03-31", "2027-04-01")).toBe(false);
    expect(estRetardataire("non_realise_depart", "2027-03-31", "2027-04-01")).toBe(false);
  });
});

describe("RG-ENT-15 / 17 / 19", () => {
  it("objectif en retard : échéance passée et ni atteint ni non atteint", () => {
    expect(objectifEnRetard({ echeance: "2027-01-31", statut: "en_cours" }, "2027-02-01")).toBe(true);
    expect(objectifEnRetard({ echeance: "2027-01-31", statut: "atteint" }, "2027-02-01")).toBe(false);
    expect(objectifEnRetard({ echeance: "2027-02-01", statut: "non_demarre" }, "2027-02-01")).toBe(false);
  });
  it("évolution : 2025 Atteint, 2026 Dépasse (↑), 2027 Atteint (↓)", () => {
    expect(evolution(3, null)).toBeNull();
    expect(evolution(4, 3)).toBe("hausse");
    expect(evolution(3, 4)).toBe("baisse");
    expect(evolution(3, 3)).toBe("stable");
  });
  it("9-box (Q-04 A) : 1-2 faible, 3 moyen, 4-5 fort", () => {
    expect([1, 2, 3, 4, 5].map(colonne9box)).toEqual([1, 1, 2, 3, 3]);
  });
});

describe("RG-ENT-02 et 04 sur le fichier fictif", () => {
  it("population VENTES : 13 personnes ; freelances et inactifs exclus ; stagiaires exclus", async () => {
    const db = await baseEntretiens();
    const p = await personnesAbs(db);
    expect(populationCible(p.values(), "service", "VENTES", "2027-01-04")).toEqual([1042, 1043, 1044, 1045, 1046, 1047, 1048, 1052, 1055, 1056, 1057, 1058, 1060]);
    expect(populationCible(p.values(), "contrat", "Freelance", "2027-01-04")).toEqual([]);
    expect(populationCible(p.values(), "contrat", "Stage", "2027-01-04")).toEqual([]);
    const e = calculerEvaluateurs(p, "2027-01-04");
    expect(e["1001"]).toBe(1094);
    expect(e["1091"]).toBe(1014);
    expect(e["1014"]).toBe(1093);
    expect(e["1099"]).toBe(1095);  // le freelance 1096 est remplacé par le RH désigné ACHAT
    expect(Object.entries(e).filter(([a, b]) => Number(a) === b)).toEqual([]);
    expect(e["1049"]).toBeDefined();
    await db.close();
  });
});

describe("Souhaits : champs proposés selon le choix (RG-ENT-48)", () => {
  it("aucun souhait : ni horizon, ni poste, ni compétences ; évoluer ou changer de métier : poste visé ; mobilité géographique : horizon seul", async () => {
    const { champsSouhaitVisibles } = await import("@/lib/entretiens/regles");
    expect(champsSouhaitVisibles("")).toEqual({ horizon: false, poste: false, competences: false });
    expect(champsSouhaitVisibles("changer_metier")).toEqual({ horizon: true, poste: true, competences: true });
    expect(champsSouhaitVisibles("responsabilites_manageriales").poste).toBe(true);
    expect(champsSouhaitVisibles("me_former")).toEqual({ horizon: true, poste: false, competences: true });
    expect(champsSouhaitVisibles("mobilite_geographique")).toEqual({ horizon: true, poste: false, competences: false });
  });
});

describe("Leviers de développement selon le souhait (RG-ENT-49)", () => {
  it("chaque souhait propose des pistes, la formation n'étant qu'un levier parmi d'autres", async () => {
    const { leviersPourSouhait, TYPES_SOUHAIT } = await import("@/lib/entretiens/regles");
    for (const t of Object.keys(TYPES_SOUHAIT)) expect(leviersPourSouhait(t).length).toBeGreaterThanOrEqual(3);
    expect(leviersPourSouhait("changer_metier").some((l) => /Immersion/.test(l))).toBe(true);
    expect(leviersPourSouhait("")).toEqual([]);
  });
});

describe("Alerte de retard des objectifs (RG-ENT-42)", () => {
  it("échéance dans les 30 jours ou dépassée et avancement sous 50 %", async () => {
    const { objectifAlerte } = await import("@/lib/entretiens/regles");
    // RG-ENT-42 : 30 % avec échéance le 15/01/2027, le 20/12/2026 → à surveiller
    expect(objectifAlerte({ echeance: "2027-01-15", pct: 30, statut: "en_cours" }, "2026-12-20")).toBe(true);
    expect(objectifAlerte({ echeance: "2027-03-15", pct: 30, statut: "en_cours" }, "2026-12-20")).toBe(false);
    expect(objectifAlerte({ echeance: "2026-12-01", pct: 100, statut: "atteint" }, "2026-12-20")).toBe(false);
    expect(objectifAlerte({ echeance: "2026-12-01", pct: 49, statut: "en_cours" }, "2026-12-20")).toBe(true);
    expect(objectifAlerte({ echeance: "2027-01-15", pct: 50, statut: "en_cours" }, "2026-12-20")).toBe(false);
    expect(objectifAlerte({ echeance: null, pct: 0, statut: "non_demarre" }, "2026-12-20")).toBe(false);
  });
});

describe("Point d'étape de mi-année (RG-ENT-58)", () => {
  it("aucun contrôle de poids, de notes ni d'évaluation à la soumission (comme le parcours)", async () => {
    const { controlerSoumission } = await import("@/lib/entretiens/regles");
    expect(controlerSoumission("mi_annee", [], [], null)).toEqual({ ok: true });
    expect(controlerSoumission("annuel", [], [], null)).toMatchObject({ ok: false });
  });
});

describe("RG-ENT-11 / RG-ENT-16 : phrase d'aide du type de campagne (parcours ≠ annuel d'évaluation)", () => {
  it("chaque type a une aide ; le parcours dit qu'il n'évalue pas, l'annuel qu'il évalue et alimente la 9-box", async () => {
    const { AIDE_TYPE, TYPES_CAMPAGNE } = await import("@/lib/entretiens/regles");
    for (const t of TYPES_CAMPAGNE) expect(AIDE_TYPE[t].length).toBeGreaterThan(20);
    expect(AIDE_TYPE.parcours).toContain("sans évaluer");
    expect(AIDE_TYPE.parcours).toContain("Aucune note");
    expect(AIDE_TYPE.annuel).toContain("Évalue");
    expect(AIDE_TYPE.annuel).toContain("9-box");
  });
});

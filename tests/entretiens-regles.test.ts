/** Règles pures du module Entretiens (RG-ENT-07, 08, 12, 15, 17, 19, 02, 04) sur les données réelles du fichier fictif. */
import { describe, expect, it } from "vitest";
import {
  colonne9box, controlerSoumission, estRetardataire, evolution, libelleNiveau, objectifEnRetard, pourcentComplete, populationCible, calculerEvaluateurs, noteValide, parcoursDu,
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
  it("RG-ENT-27 et 28 : population VENTES = 15 personnes, freelances 1049 et 1051 compris, inactifs exclus ; évaluateur = id_manager, freelance compris", async () => {
    const db = await baseEntretiens();
    const p = await personnesAbs(db);
    expect(populationCible(p.values(), "service", "VENTES", "2027-01-04")).toEqual([1042, 1043, 1044, 1045, 1046, 1047, 1048, 1049, 1051, 1052, 1055, 1056, 1057, 1058, 1060]);
    expect(populationCible(p.values(), "contrat", "Freelance", "2027-01-04")).toEqual([1015, 1030, 1034, 1049, 1051, 1062, 1096]);
    expect(populationCible(p.values(), "contrat", "Stage", "2027-01-04")).toEqual([]); // aucun stagiaire actif à cette date
    const e = calculerEvaluateurs(p, "2027-01-04");
    expect(e["1001"]).toBe(1094); // id_manager 1006 inactif : N+1 actif (RG-ENT-28 point 2)
    expect(e["1091"]).toBe(1014);
    expect(e["1014"]).toBe(1093);
    expect(e["1099"]).toBe(1096); // RG-ENT-28 point 1 : l'id_manager freelance 1096 évalue 1099
    expect(e["1049"]).toBe(1044);
    expect(e["1051"]).toBe(1044);
    expect(Object.entries(e).filter(([a, b]) => Number(a) === b)).toEqual([]);
    expect(e["1049"]).toBeDefined();
    await db.close();
  });
});

describe("RG-ENT-29 : entretien de parcours professionnel dû (bonus CDC §8.1, D-133)", () => {
  it("1re année : embauché le 01/06/2026, au 15/12/2026 → « Dû — 1re année (avant le 01/06/2027) »", () => {
    expect(parcoursDu("2026-06-01", null, "2026-12-15")).toEqual({ du: true, motif: "premiere_annee", libelle: "Dû — 1re année (avant le 01/06/2027)" });
  });
  it("aucun entretien et ancienneté ≥ 1 an : 1004 (embauche 01/10/2007) au 15/12/2026 → « Dû — aucun entretien de parcours enregistré »", () => {
    expect(parcoursDu("2007-10-01", null, "2026-12-15")).toMatchObject({ du: true, motif: "aucun" });
  });
  it("dernier entretien signé le 10/12/2026 : pas dû au 15/12/2026 ; dû au 11/12/2030 ; pas dû le 10/12/2030 (4 ans pile)", () => {
    expect(parcoursDu("2007-10-01", "2026-12-10", "2026-12-15")).toEqual({ du: false, motif: null, libelle: null });
    expect(parcoursDu("2007-10-01", "2026-12-10", "2030-12-10").du).toBe(false);
    expect(parcoursDu("2007-10-01", "2026-12-10", "2030-12-11")).toEqual({ du: true, motif: "plus_4_ans", libelle: "Dû — dernier entretien le 10/12/2026" });
  });
  it("cas limites : anniversaire d'embauche le jour même = fin de la 1re année ; embauche un 29/02", () => {
    expect(parcoursDu("2025-12-15", null, "2026-12-15").motif).toBe("aucun");
    expect(parcoursDu("2025-12-16", null, "2026-12-15").motif).toBe("premiere_annee");
    expect(parcoursDu("2024-02-29", null, "2025-02-27").motif).toBe("premiere_annee");
    expect(parcoursDu("2024-02-29", null, "2025-02-28").motif).toBe("aucun");
  });
});

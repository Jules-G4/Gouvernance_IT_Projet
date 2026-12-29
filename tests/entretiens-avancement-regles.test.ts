// @vitest-environment node
/** E-02a, RG-ENT-40 à 42 : calcul du %, contrôles de la mesure et de l'avancement (purs). */
import { describe, expect, it } from "vitest";
import { avancementMoyenPondere, objectifDepasse, pourcentAvancement, validerAvancement, validerMesure } from "@/lib/entretiens/regles";

describe("pourcentAvancement (RG-ENT-40)", () => {
  it("chiffré : 80 000 € sur 100 000 € = 80 % ; 120 000 € = 120 % sans plafond ; réalisé 0 = 0 %", () => {
    expect(pourcentAvancement("chiffre", { cible: 100000, realise: 80000 })).toBe(80);
    expect(pourcentAvancement("chiffre", { cible: 100000, realise: 120000 })).toBe(120);
    expect(pourcentAvancement("chiffre", { cible: 100000, realise: 0 })).toBe(0);
  });
  it("chiffré : arrondi à l'entier (2 sur 3 = 67 %), cible nulle ou réalisé négatif = pas de %", () => {
    expect(pourcentAvancement("chiffre", { cible: 3, realise: 2 })).toBe(67);
    expect(pourcentAvancement("chiffre", { cible: 0, realise: 5 })).toBeNull();
    expect(pourcentAvancement("chiffre", { cible: 10, realise: -1 })).toBeNull();
  });
  it("par étapes : 3 sur 4 = 75 % ; qualitatif : seulement 0, 25, 50, 75, 100", () => {
    expect(pourcentAvancement("etapes", { faites: 3, total: 4 })).toBe(75);
    expect(pourcentAvancement("etapes", { faites: 0, total: 0 })).toBeNull();
    expect(pourcentAvancement("qualitatif", { niveau: 50 })).toBe(50);
    expect(pourcentAvancement("qualitatif", { niveau: 60 })).toBeNull();
  });
  it("« Objectif dépassé » : chiffré au-dessus de 100 % seulement", () => {
    expect(objectifDepasse("chiffre", 120)).toBe(true);
    expect(objectifDepasse("chiffre", 100)).toBe(false);
    expect(objectifDepasse("etapes", 120)).toBe(false);
  });
});

describe("validerMesure (RG-ENT-40)", () => {
  it("cible 0, unité absente, 2 ou 6 étapes, étape vide : refusés avec le bon code", () => {
    expect(validerMesure({ mode: "chiffre", cible: 0, unite: "€", etapes: [] })).toEqual({ ok: false, code: "ENT_MESURE_CIBLE" });
    expect(validerMesure({ mode: "chiffre", cible: 10, unite: null, etapes: [] })).toEqual({ ok: false, code: "ENT_MESURE_UNITE" });
    expect(validerMesure({ mode: "etapes", cible: null, unite: null, etapes: ["a", "b"] })).toEqual({ ok: false, code: "ENT_MESURE_ETAPES" });
    expect(validerMesure({ mode: "etapes", cible: null, unite: null, etapes: ["a", "b", "c", "d", "e", "f"] })).toEqual({ ok: false, code: "ENT_MESURE_ETAPES" });
    expect(validerMesure({ mode: "etapes", cible: null, unite: null, etapes: ["a", "b", " "] })).toEqual({ ok: false, code: "ENT_MESURE_ETAPES" });
  });
  it("cas valides", () => {
    expect(validerMesure({ mode: "chiffre", cible: 100000, unite: "€", etapes: [] })).toEqual({ ok: true });
    expect(validerMesure({ mode: "etapes", cible: null, unite: null, etapes: ["Cahier des charges", "Paramétrage", "Formation"] })).toEqual({ ok: true });
    expect(validerMesure({ mode: "qualitatif", cible: null, unite: null, etapes: [] })).toEqual({ ok: true });
  });
});

describe("validerAvancement (RG-ENT-40, 41)", () => {
  const base = { realise: null, etapesFaites: [], niveau: null, commentaire: "" };
  it("chiffré : réalisé requis et positif ; étapes : numéros existants sans doublon ; qualitatif : niveau et commentaire", () => {
    expect(validerAvancement("chiffre", 0, base)).toEqual({ ok: false, code: "ENT_AVANCEMENT_REALISE" });
    expect(validerAvancement("chiffre", 0, { ...base, realise: -3 })).toEqual({ ok: false, code: "ENT_AVANCEMENT_REALISE" });
    expect(validerAvancement("chiffre", 0, { ...base, realise: 12 })).toEqual({ ok: true });
    expect(validerAvancement("etapes", 4, { ...base, etapesFaites: [1, 5] })).toEqual({ ok: false, code: "ENT_AVANCEMENT_ETAPES" });
    expect(validerAvancement("etapes", 4, { ...base, etapesFaites: [1, 1] })).toEqual({ ok: false, code: "ENT_AVANCEMENT_ETAPES" });
    expect(validerAvancement("etapes", 4, { ...base, etapesFaites: [1, 2] })).toEqual({ ok: true });
    expect(validerAvancement("qualitatif", 0, { ...base, niveau: 40, commentaire: "x" })).toEqual({ ok: false, code: "ENT_AVANCEMENT_NIVEAU" });
    expect(validerAvancement("qualitatif", 0, { ...base, niveau: 50 })).toEqual({ ok: false, code: "ENT_AVANCEMENT_COMMENTAIRE" });
    expect(validerAvancement("qualitatif", 0, { ...base, niveau: 50, commentaire: "À mi-chemin" })).toEqual({ ok: true });
  });
});

describe("avancementMoyenPondere (RG-ENT-42)", () => {
  it("poids 60 et 40, à 50 % et 100 % : 70 % ; poids tous nuls : pas de moyenne", () => {
    expect(avancementMoyenPondere([{ pct: 50, poids: 60 }, { pct: 100, poids: 40 }])).toBe(70);
    expect(avancementMoyenPondere([{ pct: 50, poids: 0 }])).toBeNull();
    expect(avancementMoyenPondere([])).toBeNull();
  });
});

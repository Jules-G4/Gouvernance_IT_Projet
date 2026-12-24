/** D-672 : avis indépendants, étiquettes, objectifs (spec UX 19/12, critères 6, 19, 20). */
import { describe, expect, it } from "vitest";
import { composerAvis, CRITERES_AVIS, validerAvis, validerEtiquette } from "@/lib/recrutement/evaluation-regles";
import { lireValeurObjectif, libelleObjectif, statutObjectif } from "@/lib/tableau-de-bord-rh/objectifs-regles";

const lignes = [
  ...CRITERES_AVIS.map((c) => ({ evaluateurId: 2, evaluateurNom: "Marc", critere: c, etoiles: 4 })),
];

describe("D-672 avis indépendants", () => {
  it("avant d'avoir soumis le sien, on ne voit aucun avis des autres (seulement leur nombre)", () => {
    const v = composerAvis(lignes, 1);
    expect(v.aSoumis).toBe(false);
    expect(v.autres).toEqual([]);
    expect(v.nbAvis).toBe(1);
  });
  it("après sa soumission, les avis des autres apparaissent", () => {
    const v = composerAvis([...lignes, ...CRITERES_AVIS.map((c) => ({ evaluateurId: 1, evaluateurNom: "Isabelle", critere: c, etoiles: 5 }))], 1);
    expect(v.aSoumis).toBe(true);
    expect(v.autres).toHaveLength(1);
    expect(v.autres[0].notes[CRITERES_AVIS[0]]).toBe(4);
  });
  it("une soumission doit noter tous les critères de 1 à 5", () => {
    expect(validerAvis({}).ok).toBe(false);
    expect(validerAvis(Object.fromEntries(CRITERES_AVIS.map((c) => [c, 6])))).toMatchObject({ ok: false, code: "REC_AVIS_NOTE" });
    expect(validerAvis(Object.fromEntries(CRITERES_AVIS.map((c) => [c, 3]))).ok).toBe(true);
  });
});
describe("D-672 étiquettes", () => {
  it("refuse le vide, le trop long, la virgule et les mots sensibles", () => {
    expect(validerEtiquette("  ").ok).toBe(false);
    expect(validerEtiquette("x".repeat(31)).ok).toBe(false);
    expect(validerEtiquette("a, b").ok).toBe(false);
    expect(validerEtiquette("syndicat").ok).toBe(false);
    expect(validerEtiquette(" Data  RH ")).toEqual({ ok: true, etiquette: "Data RH" });
  });
});
describe("D-672 objectifs", () => {
  it("statut tenu / en retard selon le sens, null sans mesure ni période annuelle pour un volume", () => {
    expect(statutObjectif({ code: "delai", sens: "max", valeur: 21 }, 17, false)).toBe("tenu");
    expect(statutObjectif({ code: "delai", sens: "max", valeur: 21 }, 25, false)).toBe("en_retard");
    expect(statutObjectif({ code: "recrutements", sens: "min", valeur: 8 }, 5, true)).toBe("en_retard");
    expect(statutObjectif({ code: "recrutements", sens: "min", valeur: 8 }, 5, false)).toBeNull();
    expect(statutObjectif({ code: "delai", sens: "max", valeur: 21 }, null, true)).toBeNull();
  });
  it("saisie : virgule française acceptée, négatif et texte refusés", () => {
    expect(lireValeurObjectif("21,5")).toBe(21.5);
    expect(lireValeurObjectif("-1")).toBeNull();
    expect(lireValeurObjectif("abc")).toBeNull();
    expect(libelleObjectif({ code: "delai", sens: "max", valeur: 21 })).toBe("Objectif : ≤ 21 j");
  });
});

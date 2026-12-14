// D-420 : fourchette de salaire d'une offre (RG-REC-151) et « Négociation de salaire » en grille puis à l'intégration (RG-REC-152)
import { describe, expect, it } from "vitest";
import { CRITERE_NEGOCIATION, libelleFourchette, lireMontant, salaireDepuisGrilles, validerFourchette } from "@/lib/recrutement/negociation-salaire";
import { critereDepuisModele } from "@/lib/recrutement/modeles-grille-regles";
import { criteresParDefaut } from "@/lib/recrutement/entretiens";

describe("RG-REC-151 : fourchette de salaire", () => {
  it("lit les montants (virgule, espaces, €) et refuse le reste", () => {
    expect(lireMontant("3 000,5 €")).toBe(3000.5);
    expect(lireMontant("")).toBeNull();
    expect(lireMontant("abc")).toBe("invalide");
    expect(lireMontant("-5")).toBe("invalide");
    expect(lireMontant("1000001")).toBe("invalide");
  });
  it("min et max facultatifs, min ≤ max", () => {
    expect(validerFourchette("", "")).toEqual({ ok: true, min: null, max: null });
    expect(validerFourchette("3000", "3500")).toEqual({ ok: true, min: 3000, max: 3500 });
    expect(validerFourchette("3600", "3500")).toEqual({ ok: false, champ: "ordre" });
    expect(validerFourchette("x", "3500")).toEqual({ ok: false, champ: "min" });
  });
  it("affichage lisible", () => {
    expect(libelleFourchette(3000, 3500)).toBe("3 000 à 3 500 € brut mensuel");
    expect(libelleFourchette(3000, null)).toBe("à partir de 3 000 € brut mensuel");
    expect(libelleFourchette(null, null)).toBeNull();
  });
});

describe("RG-REC-152 : négociation de salaire", () => {
  it("critère fixe : grille par défaut et grille issue d'un modèle, en réponse libre, jamais en double, 12 critères au plus", () => {
    const d = criteresParDefaut(["SQL"]).find((c) => c.libelle === CRITERE_NEGOCIATION);
    expect(d?.type).toBe("question");
    const m = critereDepuisModele(["Pourquoi nous ?"], ["a", "b", "c", "d", "e", "f", "g"]);
    expect(m.filter((c) => c.libelle === CRITERE_NEGOCIATION)).toHaveLength(1);
    expect(m.length).toBeLessThanOrEqual(12);
    expect(critereDepuisModele([CRITERE_NEGOCIATION], []).filter((c) => c.libelle === CRITERE_NEGOCIATION)).toHaveLength(1);
  });
  it("reprend le montant de la grille la plus récente, modifiable à l'intégration", () => {
    const g = (note: unknown) => ({ criteres: [{ libelle: "Motivation", note: "12" }, { libelle: CRITERE_NEGOCIATION, note }] });
    expect(salaireDepuisGrilles([g("Il vise 3 200 € brut/mois")])).toBe("3200");
    expect(salaireDepuisGrilles([g("autour de 3200,50")])).toBe("3200,50");
    expect(salaireDepuisGrilles([g(""), g("2900")])).toBe("2900");
    expect(salaireDepuisGrilles([g("à discuter")])).toBeNull();
    expect(salaireDepuisGrilles([g(null)])).toBeNull();
    expect(salaireDepuisGrilles([])).toBeNull();
  });
});

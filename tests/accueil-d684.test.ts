/** D-684 (RG-ONB-ACC-01 à 03) : règles pures du mot du manager et du matériel. */
import { describe, expect, it } from "vitest";
import { controlerMot, estChoixMateriel, libelleMateriel, motVisiblePourArrivant, MOT_MANAGER_MAX } from "@/lib/recrutement/accueil-regles";

describe("D-684 règles d'accueil", () => {
  it("RG-ONB-ACC-01 : 1 à 500 caractères après trim", () => {
    expect(controlerMot("  Bienvenue  ")).toEqual({ ok: true, texte: "Bienvenue" });
    expect(controlerMot("   ").ok).toBe(false);
    expect(controlerMot("a".repeat(MOT_MANAGER_MAX)).ok).toBe(true);
    expect(controlerMot("a".repeat(MOT_MANAGER_MAX + 1)).ok).toBe(false);
    expect(controlerMot(42).ok).toBe(false);
  });
  it("RG-ONB-ACC-02 : l'arrivant ne voit que le mot validé", () => {
    expect(motVisiblePourArrivant("brouillon", "x")).toBeNull();
    expect(motVisiblePourArrivant(null, null)).toBeNull();
    expect(motVisiblePourArrivant("valide", "x")).toBe("x");
  });
  it("RG-ONB-ACC-03 : liste fermée de matériel", () => {
    expect(estChoixMateriel("mac")).toBe(true);
    expect(estChoixMateriel("linux")).toBe(false);
    expect(libelleMateriel("windows")).toBe("Ordinateur Windows");
    expect(libelleMateriel(null)).toBeNull();
  });
});

// D-313 (idée 18) : comparaison avec la période précédente (People analytics > Recrutement)
import { describe, expect, it } from "vitest";
import { periodePrecedente, variationPourcent } from "@/lib/recrutement/statistiques-regles";

describe("D-313 période précédente", () => {
  it("même durée, juste avant", () => {
    expect(periodePrecedente("2026-01-01", "2026-03-31")).toEqual({ du: "2025-10-03", au: "2025-12-31" }); // 90 jours
    expect(periodePrecedente("2026-12-01", "2026-12-07")).toEqual({ du: "2026-11-24", au: "2026-11-30" });
    expect(periodePrecedente("2026-03-01", "2026-03-01")).toEqual({ du: "2026-02-28", au: "2026-02-28" });
  });
});
describe("D-313 variation", () => {
  it("pourcentage arrondi à 0,1 ; rien à comparer sans base", () => {
    expect(variationPourcent(12, 10)).toBe(20);
    expect(variationPourcent(9, 12)).toBe(-25);
    expect(variationPourcent(10, 0)).toBeNull();
    expect(variationPourcent(null, 5)).toBeNull();
    expect(variationPourcent(5, null)).toBeNull();
    expect(variationPourcent(10, 10)).toBe(0);
  });
});

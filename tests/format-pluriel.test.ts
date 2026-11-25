import { describe, expect, it } from "vitest";
import { pluriel } from "@/lib/format";

// Forme « mot seul » : renvoie le mot, sans le nombre (D-124, factorisation).
describe("pluriel (forme mot seul)", () => {
  it("n = 0 : singulier (zéro prend le singulier en français)", () => {
    expect(pluriel(0, "campagne", "campagnes")).toBe("campagne");
  });
  it("n = 1 : singulier", () => {
    expect(pluriel(1, "campagne", "campagnes")).toBe("campagne");
  });
  it("n = 2 : pluriel, sans le nombre", () => {
    expect(pluriel(2, "campagne", "campagnes")).toBe("campagnes");
  });
});

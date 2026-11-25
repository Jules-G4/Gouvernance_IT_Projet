import { describe, expect, it } from "vitest";
import { nombreAvecMot, suffixePluriel } from "@/lib/format";

// D-124 étape 2 : deux contrats distincts, à ne pas confondre avec la forme « mot seul » (pluriel).

describe("nombreAvecMot (nombre + mot accordé)", () => {
  it("n = 0 : « 0 campagne » (zéro prend le singulier en français)", () => {
    expect(nombreAvecMot(0, "campagne")).toBe("0 campagne");
  });
  it("n = 1 : « 1 campagne »", () => {
    expect(nombreAvecMot(1, "campagne")).toBe("1 campagne");
  });
  it("n = 2 : « 2 campagnes »", () => {
    expect(nombreAvecMot(2, "campagne")).toBe("2 campagnes");
  });
});

describe("suffixePluriel (suffixe seul)", () => {
  it("n = 0 : rien à ajouter", () => {
    expect(suffixePluriel(0)).toBe("");
  });
  it("n = 1 : rien à ajouter", () => {
    expect(suffixePluriel(1)).toBe("");
  });
  it("n = 2 : « s »", () => {
    expect(suffixePluriel(2)).toBe("s");
  });
});

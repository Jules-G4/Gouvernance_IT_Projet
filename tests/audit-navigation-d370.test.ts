// D-370 : audit de navigation du 09/12 : formats des rapports PA, parrain ≠ recrue
import { describe, expect, it } from "vitest";
import { fmt } from "@/components/tableau-de-bord-rh/RapportsPa";
import { memePersonne } from "@/lib/recrutement/parrain";
describe("D-370", () => {
  it("salaire arrondi à l'euro avec séparateur français", () => { expect(fmt(3000.9, "€").replace(/\s/g, " ")).toBe("3 001 €"); });
  it("virgule décimale pour les autres unités", () => { expect(fmt(8.1, "ans")).toBe("8,1 ans"); expect(fmt(null, "ans")).toBe("n.d."); expect(fmt(12, "personnes")).toBe("12"); });
  it("la recrue n'est pas son propre parrain (homonyme exact)", () => {
    expect(memePersonne({ prenom: "Éloïse", nom: "Martin" }, { prenom: "éloïse", nom: "MARTIN" })).toBe(true);
    expect(memePersonne({ prenom: "Éloïse", nom: "Martin" }, { prenom: "Jean", nom: "Martin" })).toBe(false);
  });
});

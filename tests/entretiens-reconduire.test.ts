// RG-ENT-59 (C-06) : reconduire une campagne = nouvelle campagne décalée d'un an
import { describe, expect, it } from "vitest";
import { reconduire } from "@/lib/entretiens/modeles-campagne";

const base = { nom: "Entretien annuel 2027", type: "annuel", dateDebut: "2027-01-04", dateCloture: "2027-02-26", populationType: "service", populationValeur: "VENTES" };
describe("Reconduire une campagne (RG-ENT-59)", () => {
  it("décale l'année du nom, les dates et garde type et population", () => {
    expect(reconduire(base)).toEqual({ nom: "Entretien annuel 2028", type: "annuel", debut: "2028-01-04", cloture: "2028-02-26", population: "service", valeur: "VENTES" });
  });
  it("nom sans année : « (reconduite) » ; 29/02 → 28/02 l'année suivante", () => {
    const r = reconduire({ ...base, nom: "Point RH", dateCloture: "2028-02-29", populationValeur: null, populationType: "tous" });
    expect(r.nom).toBe("Point RH (reconduite)");
    expect(r.cloture).toBe("2029-02-28");
    expect(r.valeur).toBe("");
  });
});

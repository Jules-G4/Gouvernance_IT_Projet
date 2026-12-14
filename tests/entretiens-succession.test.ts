// RG-ENT-50 à 52 (Proposée) : vivier de succession par compétences communes
import { describe, expect, it } from "vitest";
import { competencesDuPoste, vivierSuccession } from "@/lib/entretiens/succession";

describe("RG-ENT-50 : compétences du poste", () => {
  it("union sans doublon (casse et accents ignorés)", () => {
    expect(competencesDuPoste([["Paie", "Excel"], ["paie", "Droit social"]])).toEqual(["Paie", "Excel", "Droit social"]);
  });
});

describe("RG-ENT-51 : vivier", () => {
  const poste = ["Paie", "Excel", "Droit social"];
  const c = (id: number, competences: string[], interesse: boolean | null = null) => ({ id, competences, interesse });
  it("exclut titulaires, personnes sans compétence commune et « pas intéressé »", () => {
    const r = vivierSuccession(poste, new Set([1]), [c(1, ["Paie"]), c(2, ["Soudure"]), c(3, ["Paie"], false), c(4, ["Excel"])]);
    expect(r.map((x) => x.id)).toEqual([4]);
  });
  it("prêt à partir de 60 % des compétences ; intéressés d'abord, puis taux", () => {
    const r = vivierSuccession(poste, new Set(), [c(10, ["Paie", "Excel"]), c(11, ["Excel"], true), c(12, ["paie", "excel", "droit social"])]);
    expect(r.map((x) => x.id)).toEqual([11, 12, 10]);
    expect(r.find((x) => x.id === 12)).toMatchObject({ niveau: "pret", taux: 1, manquantes: [] });
    expect(r.find((x) => x.id === 11)).toMatchObject({ niveau: "a_developper", taux: 0.33, manquantes: ["Paie", "Droit social"] });
  });
  it("poste sans compétence connue : aucun vivier", () => {
    expect(vivierSuccession([], new Set(), [c(1, ["Paie"])])).toEqual([]);
  });
});

// D-484 (RG-FIL-20) : la recherche par mots couvre aussi les compétences repérées dans le CV (libellés du référentiel)
import { describe, expect, it } from "vitest";
import { correspond, zonesCandidature } from "@/lib/recrutement/mots";

const lea = { nom: "Marchand", prenom: "Léa", competences: ["Paie"], competences_cv: ["Excel", "SIRH"] };
describe("recherche par mots et CV", () => {
  it("RG-FIL-20 : une compétence repérée dans le CV est trouvée", () => {
    expect(correspond(["excel"], zonesCandidature(lea))).toBe(true);
    expect(correspond(["paie", "sirh"], zonesCandidature(lea))).toBe(true);
  });
  it("RG-FIL-20 : sans analyse du CV (null) la recherche reste celle du nom et des compétences déclarées", () => {
    expect(correspond(["excel"], zonesCandidature({ ...lea, competences_cv: null }))).toBe(false);
    expect(correspond(["lea"], zonesCandidature({ ...lea, competences_cv: null }))).toBe(true);
  });
  it("RG-FIL-04 : ni e-mail ni texte libre ne sont des zones de recherche", () => {
    expect(zonesCandidature({ ...lea, email: "lea.marchand@example.org" } as never)).toEqual(["Marchand", "Léa", "Paie", "Excel", "SIRH"]);
  });
});

// @vitest-environment node
/** PDF du plan de succession (RG-ENT-75) : contenu, alerte, habillage, aucun potentiel ; réservé à la RH. */
import { describe, expect, it } from "vitest";
import { genererPdfSuccession } from "@/lib/entretiens/pdf-succession";
import type { VueSuccession } from "@/lib/entretiens/succession";

const vue: VueSuccession = {
  marquables: [], suggeres: [], synthese: { postesCles: 2, sansSuccesseur: 1, pretsMaintenant: 1 },
  postes: [
    { intitule: "Responsable logistique", service: "LOG", titulaires: ["Alice Martin"], competences: [], propositions: [], ecartes: 1, risque: false, sansCompetence: false,
      retenus: [{ id: 1072, nom: "Awa Diallo", service: "LOG", poste: "Cheffe d'entrepôt", horizon: "maintenant" }, { id: 1069, nom: "Paul Roche", service: "LOG", poste: "Coordinateur transport", horizon: "1_2_ans" }] },
    { intitule: "Directeur ou directrice juridique", service: "JUR", titulaires: ["Marc Lenoir"], competences: [], propositions: [], ecartes: 0, risque: true, sansCompetence: false, retenus: [] },
  ],
};
describe("PDF du plan de succession", () => {
  const pdf = Buffer.from(genererPdfSuccession(vue, new Date("2026-12-15T10:00:00Z"))).toString("latin1");
  it("sortie facultative pour contrôle visuel", async () => { if (process.env.PDF_SORTIE) (await import("node:fs")).writeFileSync(process.env.PDF_SORTIE, genererPdfSuccession(vue, new Date("2026-12-15T10:00:00Z"))); });
  it("contient les postes, les successeurs par horizon et l'alerte", () => {
    expect(pdf.startsWith("%PDF-1.4")).toBe(true);
    for (const t of ["Plan de succession", "Responsable logistique", "Awa Diallo", "Pr.t maintenant", "Aucun successeur retenu", "Confidentiel"]) expect(new RegExp(t.replace(/\./g, "\\.|.")).test(pdf)).toBe(true);
  });
  it("ne contient ni potentiel ni note d'évaluation", () => { expect(/potentiel|9-box|evaluation/i.test(pdf)).toBe(false); });
  it("porte l'habillage de la charte (bandeau indigo foncé et pied de page)", () => {
    expect(pdf).toContain("0.153 0.188 0.361 rg");
    expect(pdf).toContain("Page 1 / ");
  });
});

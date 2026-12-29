// @vitest-environment node
/** D-701 (RG-ENT-84, RG-ENT-85) : sous-onglet « Départs et compétences » : explication repliée, compétences en tableau avec les noms en pastilles, aucune saisie. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import DepartsCompetences from "@/components/entretiens/DepartsCompetences";
import type { VueDeparts } from "@/lib/entretiens/departs-service";

const vue = {
  nominatif: true, nbCritiques: 0, critiques: [],
  compteurs: { faible: { faible: 33, moyen: 0, eleve: 3 }, moyen: { faible: 42, moyen: 0, eleve: 2 }, eleve: { faible: 5, moyen: 0, eleve: 0 } },
  competences: [{ competence: "SEO", porteurs: "2 personnes", postesCles: 1, noms: ["Chloe NICOLAS", "Isabelle CHEVALIER"] }],
} as unknown as VueDeparts;

describe("Talents épuré (D-701)", () => {
  const h = renderToStaticMarkup(<DepartsCompetences vue={vue} />).replace(/&#x27;/g, "'");
  it("explique le calcul dans un bloc replié et ne propose aucune saisie", () => {
    expect(h).toContain("Comment c'est calculé ?");
    expect(h).toContain("Rien à saisir ici");
    expect(h).not.toContain("<input");
  });
  it("compétences critiques : un tableau, les personnes en pastilles", () => {
    expect(h).toContain("Personnes qui la portent");
    expect(h).toContain("Chloe NICOLAS");
    expect(h).not.toContain("barreCompetence");
  });
});

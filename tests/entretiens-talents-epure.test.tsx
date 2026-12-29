// @vitest-environment node
/** D-701 (RG-ENT-84, RG-ENT-85) : sous-onglet « Départs et compétences » : explication repliée, compétences en tableau avec les noms en pastilles, aucune saisie. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import DepartsCompetences from "@/components/entretiens/DepartsCompetences";
import type { VueDeparts } from "@/lib/entretiens/departs-service";

const vue = {
  nominatif: true, nbCritiques: 0, critiques: [],
  compteurs: { faible: { faible: 33, moyen: 0, eleve: 3 }, moyen: { faible: 42, moyen: 0, eleve: 2 }, eleve: { faible: 5, moyen: 0, eleve: 0 } },
  personnes: { faible: { faible: [], moyen: [], eleve: [] }, moyen: { faible: [], moyen: [], eleve: [] }, eleve: { faible: [{ id: 1, nom: "Isabelle LEFEVRE", service: "DRH" }], moyen: [], eleve: [] } },
  competences: [{ competence: "SEO", porteurs: "2 personnes", postesCles: 1, postes: ["Responsable acquisition"], noms: ["Chloe NICOLAS", "Isabelle CHEVALIER"] }],
} as unknown as VueDeparts;

describe("Talents épuré (D-701)", () => {
  const h = renderToStaticMarkup(<DepartsCompetences vue={vue} />).replace(/&#x27;/g, "'");
  it("aucune saisie ni bloc d'explication (retiré à la demande d'Éloïse)", () => {
    expect(h).not.toContain("Comment c'est calculé");
    expect(h).not.toContain("<input");
  });
  it("compétences critiques : une carte par compétence, poste clé nommé, personnes en pastilles", () => {
    expect(h).toContain("SEO");
    expect(h).toContain("Demandée par le poste clé");
    expect(h).toContain("Responsable acquisition");
    expect(h).toContain("Chloe NICOLAS");
    expect(h).toContain("2 personnes seulement");
  });
  it("RH : les cases non vides de la matrice s'ouvrent sur la liste des personnes", () => {
    expect(h).toContain("voir la liste");
  });
  it("manager : compteurs seulement, pas de bouton ni de nom", () => {
    const m = renderToStaticMarkup(<DepartsCompetences vue={{ ...vue, nominatif: false, personnes: undefined, critiques: undefined, competences: [{ competence: "SEO", porteurs: "1 ou 2 personnes" }] } as unknown as VueDeparts} />);
    expect(m).not.toContain("voir la liste");
    expect(m).not.toContain("Chloe");
  });
});

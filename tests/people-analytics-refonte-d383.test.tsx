/** D-383 : refonte People analytics (audit 10/12) : « i » de définition, onglet Recrutement en 6 blocs, un nom par indicateur, seuil unique de 5. */
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import Info from "@/components/ui/Info";
import { SEUIL_SOURCE } from "@/lib/recrutement/delai-cout-regles";

const lire = (p: string) => readFileSync(p, "utf8");

describe("D-383 refonte People analytics", () => {
  it("la pastille « i » est un <details> accessible au clavier avec un nom d'indicateur", () => {
    const h = renderToStaticMarkup(<Info nom="Délai de recrutement">Jours entre publication et intégration.</Info>);
    expect(h).toContain("<details");
    expect(h).toContain('aria-label="Définition : Délai de recrutement"');
    expect(h).toContain("Jours entre publication et intégration.");
  });
  it("seuil de petit groupe unique : 5 (le délai par source passe de 3 à 5)", () => {
    expect(SEUIL_SOURCE).toBe(5);
  });
  it("l'onglet Recrutement n'a plus que 6 blocs : plus de Goulots, Équité, Délai et coût, Par offre séparés", () => {
    const src = lire("src/components/recrutement/StatistiquesRecrutement.tsx");
    for (const retire of ['id="t-goulots"', 'id="t-equite"', 'id="t-delai-cout"', 'id="t-recues"', "Équité du processus", "Candidatures reçues par offre"]) expect(src).not.toContain(retire);
    for (const garde of ["t-mois", "t-taux", "t-sources", "t-qualite"]) expect(src).toContain(`id="${garde}"`);
    expect(lire("src/components/recrutement/CarteDelai.tsx")).toContain('id="t-delai"');
  });
  it("un seul nom pour le délai : « Délai de recrutement » (tableau de bord, tuile et bloc de l'onglet Recrutement)", () => {
    const tous = ["src/components/tableau-de-bord-rh/SyntheseDashboard.tsx", "src/components/recrutement/StatistiquesRecrutement.tsx", "src/components/recrutement/CarteDelai.tsx"].map(lire).join("\n");
    expect(tous).not.toMatch(/Délai moyen d(e recrutement|&apos;embauche|')/);
    expect(tous).toContain("Délai de recrutement");
  });
  it("D-670 (maquette v2 d'Elsa, 19/12) : l'entonnoir est de nouveau sur le tableau de bord Général, avec « Ce qui bloque aujourd'hui »", () => {
    const src = lire("src/components/tableau-de-bord-rh/SyntheseDashboard.tsx");
    expect(src).toContain("g-entonnoir");
    expect(src).toContain("g-bloque");
  });
});

/** Retour de recette du 19/11/2026 : barres d'actions alignées partout (même espacement, même alignement, champ + bouton sur le bas du champ, partage de la largeur sur téléphone). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const FEUILLES = ["entretiens/entretiens", "recrutement/recrutement", "absences/absences", "accueil/visite"];
describe("Barres d'actions : mêmes règles dans tous les modules", () => {
  for (const f of FEUILLES) {
    it(`${f} : espacement de 12 px et alignement sur le centre`, () => {
      const css = readFileSync(`src/components/${f}.module.css`, "utf8");
      const regle = /^\.actions \{([^}]*)\}/m.exec(css)?.[1] ?? "";
      expect(regle).toContain("gap: var(--jules-esp-3)");
      expect(regle).toContain("align-items: center");
    });
  }
  for (const f of FEUILLES.slice(0, 3)) {
    it(`${f} : une ligne champ + bouton s'aligne sur le bas du champ ; sur téléphone les boutons se partagent la largeur`, () => {
      const css = readFileSync(`src/components/${f}.module.css`, "utf8");
      expect(css).toMatch(/\.actions:has\(input, select, textarea\) \{ align-items: flex-end; \}/);
      expect(css).toMatch(/@media \(max-width: 639px\) \{ \.actions > a, \.actions > button \{ flex: 1 1 10rem; \} \}/);
    });
  }
  it("tous les boutons ont la même hauteur (44 px), compacts compris", () => {
    const css = readFileSync("src/components/ui/ui.module.css", "utf8");
    expect(/^\.compact \{([^}]*)\}/m.exec(css)?.[1]).not.toMatch(/height/);
  });
});

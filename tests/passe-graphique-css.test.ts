// Passe graphique (D-087) : corrections de docs/recette/pv-passe-graphique.md, vérifiées sur les feuilles de style.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ui = readFileSync("src/components/ui/ui.module.css", "utf8");

describe("ANO-PG-01 : en-tête de tableau sous 1024 px", () => {
  it("est retiré de l'affichage (donc du clavier), pas seulement écrêté", () => {
    const bloc = ui.slice(ui.indexOf("max-width: 1023px", ui.indexOf(".tableauCadre {")));
    expect(bloc).toMatch(/\.tableau thead \{ display: none;/);
    expect(bloc).not.toMatch(/\.tableau thead \{[^}]*clip/);
  });
});

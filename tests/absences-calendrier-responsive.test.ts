/**
 * Non-régression responsive du calendrier de « Poser un congé » (CDC §11 : lisible sur 13 pouces et tablette).
 * Le formulaire est plafonné à 640 px : deux mois côte à côte y donnaient des cases de 40 px où « non compté » débordait.
 * Les deux mois dépendent donc de la largeur DU CALENDRIER (requête de conteneur), jamais de celle de l'écran.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "..", "src", "components", "absences", "absences.module.css"), "utf8");

describe("Calendrier : mise en page selon la place disponible", () => {
  it("deux mois seulement si le calendrier fait au moins 760 px (requête de conteneur), un seul sinon", () => {
    expect(css).toMatch(/\.calendrier \{[^}]*container-type: inline-size/);
    expect(css).toMatch(/@container calendrier \(min-width: 760px\) \{ \.moisConteneur \{ grid-template-columns: 1fr 1fr; \}/);
    expect(css).not.toMatch(/@media \(min-width: 1024px\) \{ \.moisConteneur/);
  });
  it("le libellé d'une case ne dépasse jamais la case ; « non compté » se retire sous 300 px de grille", () => {
    expect(css).toMatch(/\.petit \{[^}]*max-width: 100%[^}]*overflow-wrap: anywhere/);
    expect(css).toMatch(/@container \(max-width: 300px\) \{ \.jourWeekEnd \.petit \{ display: none; \} \}/);
  });
});

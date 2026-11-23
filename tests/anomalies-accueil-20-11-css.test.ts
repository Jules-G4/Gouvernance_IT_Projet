// ANO-RA-01 (docs/recette/pv-retours-accueil-20-11.md) : la liste des vues doit rester cliquable dans les 3 états de la barre latérale.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/components/coquille/coquille.module.css", "utf8");
const z = (re: RegExp) => Number(css.match(re)?.[1]);

describe("ANO-RA-01 : empilement de la barre latérale et de la liste des vues", () => {
  it("la barre latérale (≥ 1024 px) a son propre z-index, au-dessus du contenu de la page (0) et du bouton de bascule (30)", () => {
    const bloc = css.slice(css.indexOf("/* ANO-RA-01"));
    expect(Number(bloc.match(/\.laterale \{ z-index: (\d+)/)?.[1])).toBeGreaterThan(30);
  });
  it("elle reste sous les fenêtres (voile 50), donc ne masque jamais une confirmation", () => {
    const bloc = css.slice(css.indexOf("/* ANO-RA-01"));
    expect(Number(bloc.match(/\.laterale \{ z-index: (\d+)/)?.[1])).toBeLessThan(50);
    expect(z(/\.feuilleVue \{[^}]*z-index: (\d+)/)).toBe(50);
  });
  it("barre réduite : la liste est fixe, bornée à la hauteur de l'écran et défile (1280×480)", () => {
    expect(css).toMatch(/\.compact \.laterale \.menuVue \{ position: fixed;[^}]*max-height: calc\(100vh - 112px\); overflow-y: auto/);
  });
  it("barre ouverte : la liste fait partie du défilement de la barre (position statique)", () => {
    expect(css).toMatch(/\.laterale \.menuVue \{ position: static;/);
  });
});

// D-425 : filtre « Favoris du manager » du Kanban
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
const f = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
it("D-426 : sur la ligne des filtres ; bouton à bascule, combiné aux filtres existants", () => {
  expect(f).toContain("seulementFavoris");
  expect(f).toContain("Favoris du manager");
  expect(f).toMatch(/!seulementFavoris \|\| estFavori\(x\)/);
});
it("D-426 : le filtre est passé à la ligne des filtres et « Agrandir » est un bouton secondaire", () => {
  expect(f).toContain("boutonsSupplementaires=");
  expect(readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8")).toContain('variante="secondaire" compact onClick={() => setApercuCv(true)}>Agrandir');
});
it("D-427 : espacement des repliables en bouton", () => {
  const css = readFileSync("src/components/ui/ui.module.css", "utf8");
  expect(css).toContain(".repliableBouton[open] > summary { margin-bottom: var(--jules-esp-4); }");
  expect(css).toContain(".repliableBouton .repliableBouton { margin-left: var(--jules-esp-4); }");
});

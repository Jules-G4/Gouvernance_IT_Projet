// D-424 : filtre « Favoris du manager » du Kanban
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
const f = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
it("bouton à bascule, combiné aux filtres existants", () => {
  expect(f).toContain("seulementFavoris");
  expect(f).toContain("Favoris du manager");
  expect(f).toMatch(/!seulementFavoris \|\| estFavori\(x\)/);
});

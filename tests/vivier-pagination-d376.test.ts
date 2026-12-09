// D-376 : la zone cliquable étendue d'une ligne du Vivier reste dans la ligne ; la pagination passe au-dessus.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
describe("D-376 Vivier : pagination cliquable", () => {
  it("la ligne est un bloc contenant fiable et la pagination est au-dessus", () => {
    expect(readFileSync("src/components/recrutement/vivier.module.css", "utf8")).toMatch(/\.tableau tr \{ position: relative; transform: translate\(0\); \}/);
    expect(readFileSync("src/components/ui/ui.module.css", "utf8")).toMatch(/\.paginationTableau \{ position: relative; z-index: 2;/);
  });
});

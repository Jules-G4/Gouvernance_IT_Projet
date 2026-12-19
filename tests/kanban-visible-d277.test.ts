// D-277 : colonnes du Kanban visibles dès l'ouverture en 13 pouces (passe visuelle du 05/12/2026, V1).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const kanban = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
const css = readFileSync("src/components/recrutement/recrutement.module.css", "utf8");
const ui = readFileSync("src/components/ui/ui.module.css", "utf8");

describe("D-277 : Kanban visible dès l'ouverture", () => {
  it("en-tête compact sur le tableau d'une offre", () => {
    expect(kanban).toMatch(/<EnTetePage\s+compact/);
    expect(ui).toMatch(/\.entetePageCompact\s*\{/);
  });
  it("propositions du vivier et bulle des candidatures internes sous le tableau", () => {
    const tableau = kanban.indexOf("className={s.kanban}");
    expect(tableau).toBeGreaterThan(0);
    expect(kanban.indexOf("<PropositionsVivier")).toBeGreaterThan(tableau);
    expect(kanban.indexOf("<BulleInterne")).toBeGreaterThan(tableau);
  });
  it("5 colonnes tiennent en 13 pouces : défilement horizontal au-delà (D-300, D-641)", () => {
    // D-630 : une seule ligne quelle que soit le nombre de colonnes (grille en flux horizontal, colonnes d'au moins 232 px, D-641)
    expect(css).toContain("grid-auto-flow: column; grid-auto-columns: minmax(232px, 1fr)");
  });
});

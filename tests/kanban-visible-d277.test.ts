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
    const tableau = kanban.indexOf("<div className={s.kanban}");
    expect(tableau).toBeGreaterThan(0);
    expect(kanban.indexOf("<PropositionsVivier")).toBeGreaterThan(tableau);
    expect(kanban.indexOf("<BulleInterne")).toBeGreaterThan(tableau);
  });
  it("5 colonnes tiennent en 13 pouces : largeur minimale totale sous 920 px (4 × 180 + 140 + 4 espaces)", () => {
    expect(css).toContain("grid-template-columns: repeat(4, minmax(180px, 1fr)) minmax(140px, 0.6fr)");
  });
});

/** ANO-C5 (recette locale module C) : à 390 px la 9-box ne force plus la largeur de la page et « Ouvrir » reste visible (garde-fou sur la feuille de style). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/components/entretiens/entretiens.module.css", "utf8");
const regle = (sel: string) => new RegExp(`^${sel.replace(/[.]/g, "\\.")} \\{([^}]*)\\}`, "m").exec(css)?.[1] ?? "";

describe("Module C : affichage 390 px (ANO-C5)", () => {
  it("la 9-box tient dans 390 px : colonnes souples par défaut, largeurs minimales seulement dès 640 px", () => {
    expect(regle(".neuf")).toContain("minmax(0, 1fr)");
    expect(regle(".neuf")).not.toContain("120px");
    expect(css).toMatch(/@media \(min-width: 640px\) \{ \.neuf \{[^}]*120px/);
  });
  it("les tableaux défilent dans leur cadre et le bouton « Ouvrir » reste visible", () => {
    expect(regle(".defilant")).toMatch(/overflow-x: auto/);
    expect(regle(".defilant")).toMatch(/max-width: 100%/);
    expect(css).toMatch(/\.defilant td:last-child \{[^}]*position: sticky; right: 0/);
  });
});

// D-590 : non-régression de la barre d'actions « Trier » (RG-REC-13) : aide sous le menu, une seule grille alignée, responsive.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tsx = readFileSync("src/components/recrutement/TriNouveaux.tsx", "utf8");
const css = readFileSync("src/components/recrutement/recrutement.module.css", "utf8");

describe("barre d'actions du tri (D-590)", () => {
  it("garde les 3 actions, le menu de motif, l'aide et la case", () => {
    for (const t of ["Planifier un entretien", "Reporter", "Refuser", "Motif de refus", "Je préciserai le motif plus tard"]) expect(tsx).toContain(t);
  });
  it("l'aide « Motif par défaut » est dans un bloc dédié, rangé sous le menu", () => {
    expect(tsx).toMatch(/s\.triAideMotif[^>]*><MotifParDefaut/);
    expect(css).toMatch(/\.triRefus > \.triAideMotif\s*\{[^}]*grid-row: 2/);
  });
  it("le groupe de refus est une grille calée en bas, repliée en colonne sur petit écran", () => {
    expect(css).toMatch(/\.triRefus\s*\{[^}]*display: grid[^}]*align-items: end/);
    expect(css).toMatch(/@media \(max-width: 760px\)[^\n]*\.triRefus/);
  });
});

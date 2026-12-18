// D-590 : non-régression de la barre d'actions « Trier » (RG-REC-13) : aide sous le menu, une seule ligne de base alignée, responsive.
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
    // D-630 : l'aide se pose sous le menu sans pousser les boutons (position absolue dans la colonne du menu)
    expect(tsx).toMatch(/s\.triMotifCol/);
    expect(css).toMatch(/\.triMotifCol \.triAideMotif\s*\{[^}]*position: absolute/);
  });
  it("le groupe de refus est une grille calée en bas, repliée en colonne sur petit écran", () => {
    expect(css).toMatch(/\.triRefus\s*\{[^}]*display: flex[^}]*align-items: flex-end/);
    expect(css).toMatch(/\.triBarre\s*\{[^}]*align-items: flex-end/);
  });
});

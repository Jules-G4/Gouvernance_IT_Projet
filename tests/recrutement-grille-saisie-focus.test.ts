// RG-REC-63 : saisie dans la grille d'entretien. Non-régression : un composant défini DANS le rendu de GrilleEntretien
// est remonté à chaque frappe (nouvelle identité de type) et le champ perd le focus : une seule lettre saisie.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync("src/components/recrutement/GrilleEntretien.tsx", "utf8");
const corps = src.slice(src.indexOf("export default function GrilleEntretien"));

describe("RG-REC-63 grille d'entretien : saisie continue", () => {
  it("ne définit aucun composant (majuscule) dans le corps de GrilleEntretien", () => {
    expect(corps).not.toMatch(/const\s+[A-Z]\w*\s*=\s*\(\s*\{[^)]*\}[^)]*\)\s*=>/);
    expect(corps).not.toContain("<Enveloppe");
  });
  it("les zones de texte utilisent une key stable et un state parent (pas de remontage par frappe)", () => {
    expect(corps).toMatch(/maj\(i, \{ note: e\.target\.value \}\)/);
  });
});

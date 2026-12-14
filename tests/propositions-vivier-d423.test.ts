// D-423 : le nom d'une proposition du vivier ouvre la fiche vivier (fiche minimale, RH seulement)
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
const f = readFileSync("src/components/recrutement/PropositionsVivier.tsx", "utf8");
it("le nom ouvre le panneau vivier existant ; l'action « Ajouter à l'offre » est gardée", () => {
  expect(f).toContain("<PanneauVivier ficheId={ouverte}");
  expect(f).toContain("Voir la fiche de");
  expect(f).toContain("Ajouter à l&apos;offre");
});

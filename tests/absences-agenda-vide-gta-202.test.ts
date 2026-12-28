/**
 * RG-GTA-202 : « Voir l'agenda de l'équipe » (écran « À faire » vide du manager) ouvre le planning de l'équipe, pas l'accueil.
 * Contrôle du source : le lien ne doit plus pointer vers « / ».
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("RG-GTA-202 : agenda de l'équipe depuis « À faire » vide", () => {
  const src = readFileSync("src/app/(app)/absences/a-valider/AValiderClient.tsx", "utf8");
  it("le bouton ouvre /absences/planning", () => {
    expect(src).toMatch(/href="\/absences\/planning">\{ECRAN\.voirAgenda\}/);
    expect(src).not.toMatch(/href="\/">\{ECRAN\.voirAgenda\}/);
  });
});

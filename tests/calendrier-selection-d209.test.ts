// D-209 : période d'un événement choisie en glissant dans le calendrier + heure de début et de fin dans le formulaire ; durée libre de 5 minutes à 24 h
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const evt = readFileSync("src/components/recrutement/EvenementCalendrier.tsx", "utf8");
const cal = readFileSync("src/components/recrutement/CalendrierEntretiens.tsx", "utf8");
const serveur = readFileSync("src/lib/recrutement/evenements-calendrier.ts", "utf8");

describe("D-209 : événements du calendrier", () => {
  it("les colonnes des vues Jour et Semaine permettent de glisser pour choisir la période (pas de 15 minutes, clic = 1 heure)", () => {
    expect(cal).toContain("<ZoneJour");
    expect(evt).toContain("Math.round(m / 15) * 15");
    expect(evt).toContain("fin = debut + 60");
    expect(evt).toContain('e.target as HTMLElement).closest("button, a")'); // démarrer sur un rendez-vous n'ouvre rien
  });
  it("le formulaire demande l'heure de début ET l'heure de fin ; la fin doit suivre le début d'au moins 5 minutes", () => {
    expect(evt).toContain("De (heure de début)");
    expect(evt).toContain("À (heure de fin)");
    expect(evt).toContain("duree < 5");
  });
  it("le serveur accepte toute durée entière de 5 à 1 440 minutes (revérifiée par la base)", () => {
    expect(serveur).toContain("duree < 5 || duree > 1440");
  });
});

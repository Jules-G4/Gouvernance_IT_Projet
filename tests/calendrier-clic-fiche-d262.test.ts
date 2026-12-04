// D-262 : cliquer dans la fiche candidat (ou un formulaire) ouverte depuis un rendez-vous n'ouvre plus « Nouvel événement »
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const evt = readFileSync("src/components/recrutement/EvenementCalendrier.tsx", "utf8");
const creneau = readFileSync("src/components/recrutement/CreneauCalendrier.tsx", "utf8");

describe("D-262 : la colonne du calendrier ignore les clics venant de la fiche ouverte", () => {
  it("la fiche candidat est rendue DANS la colonne (ses événements remontent à elle) : la colonne doit donc les écarter", () => {
    expect(creneau).toContain("<PanneauCandidat");
    expect(evt).toContain("e.currentTarget.contains(e.target as Node)");
    expect(evt).toContain("[role='dialog']");
  });
  it("les champs de formulaire et libellés ne démarrent pas non plus une sélection", () => {
    expect(evt).toContain("input, select, textarea, label");
  });
});

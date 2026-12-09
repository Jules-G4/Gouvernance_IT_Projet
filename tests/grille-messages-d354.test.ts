// D-354 : grille d'entretien : tout ce qui manque en une liste ; doublon d'e-mail : où retrouver la candidature
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { manquantsGrille } from "@/lib/recrutement/grille-manquants";

describe("D-354 : manquants avant de terminer la grille", () => {
  it("grille vide : critère et avis manquent", () => {
    expect(manquantsGrille([], "")).toEqual(["au moins un critère à apprécier", "ton avis sur le candidat (Oui ou Non)"]);
  });
  it("une appréciation manquante est nommée, les questions de préparation sont ignorées", () => {
    const m = manquantsGrille([{ libelle: "Technique", type: "competence", appreciation: "" }, { libelle: "Parcours ?", type: "question", appreciation: "" }, { libelle: "Équipe", appreciation: "satisfaisant" }], "oui");
    expect(m).toEqual(["une appréciation pour « Technique »"]);
  });
  it("grille complète : rien ne manque", () => {
    expect(manquantsGrille([{ libelle: "Équipe", appreciation: "satisfaisant" }], "non")).toEqual([]);
  });
});

describe("D-354 : messages", () => {
  it("le doublon d'e-mail dit où retrouver la candidature et comment retirer un refus", () => {
    const m = readFileSync("src/lib/recrutement/messages.ts", "utf8");
    expect(m).toContain("« Retirer le refus »");
  });
  it("la grille affiche la liste des manquants", () => {
    expect(readFileSync("src/components/recrutement/GrilleEntretien.tsx", "utf8")).toContain("Pour terminer, il manque :");
  });
});

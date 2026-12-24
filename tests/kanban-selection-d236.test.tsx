// D-236 (R7) : sélection multiple dans le Kanban : case par carte, barre d'actions, refus groupé (RG-REC-17 : réservé au RH sur ses offres).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");

describe("D-236 sélection multiple du Kanban", () => {
  it("expose une case par carte et la barre « Refuser la sélection » réservées au RH", () => {
    expect(src).toContain("Sélectionner ${c.prenom} ${c.nom}");
    expect(src).toContain("Refuser la sélection");
    expect(src).toMatch(/ouverte && estRh && !kanban\.autrui && mouvements\.some/);
  });
  it("refuse chaque candidature par l'action serveur (revérifiée), avec un motif commun", () => {
    expect(src).toContain('envoyer(c, "Refusé", { motif, commentaire })');
  });
});

describe("D-243 comparateur de candidatures (M1)", () => {
  it("propose « Comparer » pour 2 ou 3 candidatures sélectionnées, sans donnée personnelle de plus", () => {
    // D-671 (spec UX 19/12, critère 15) : Comparer de 2 à 4 candidats
    expect(src).toContain("selection.size >= 2 && selection.size <= 4");
    expect(src).toContain("Comparer les candidatures");
    expect(src).not.toMatch(/Comparaison[\s\S]{0,400}(email|telephone)/);
  });
});

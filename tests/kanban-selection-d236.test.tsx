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

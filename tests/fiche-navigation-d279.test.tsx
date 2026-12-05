// D-279 : fiche candidat : précédent / suivant (boutons et touches ← →) et squelette de chargement.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/(app)/recrutement/actions", () => new Proxy({}, { get: () => vi.fn(async () => ({ statut: "refuse" })) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));

const panneau = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");
const kanban = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");

describe("D-279 : navigation entre candidats", () => {
  it("le Kanban passe l'ordre visuel (colonnes puis cartes, filtres compris) et remonte la fiche à chaque candidat", () => {
    expect(kanban).toContain("COLONNES_KANBAN.flatMap((c) => parColonne(c))");
    expect(kanban).toContain("<PanneauCandidat key={fiche.carte.id} navigation={navigationFiche(fiche.carte.id)}");
  });
  it("les touches ← et → sont ignorées pendant une saisie, une planification, une grille ou une rectification", () => {
    expect(panneau).toContain('["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName)');
    expect(panneau).toMatch(/planifier \|\| grille !== null \|\| rectification/);
  });
  it("pendant le chargement : squelette accessible, plus de phrase seule", async () => {
    const { default: PanneauCandidat } = await import("@/components/recrutement/PanneauCandidat");
    const h = renderToStaticMarkup(<PanneauCandidat carte={{ id: "c1", nom: "MARTIN", prenom: "Léa", dateCandidature: "2026-12-01", source: "Autre", colonne: "Nouveau" }} ouverte onFermer={() => {}} navigation={{ position: 2, total: 5, precedent: () => {}, suivant: () => {} }} />);
    expect(h).toContain('aria-busy="true"');
    expect(h).not.toContain("Je prépare la fiche");
    expect(h).toContain("2 / 5");
    expect(h).toContain("Candidat suivant (touche →)");
  });
});

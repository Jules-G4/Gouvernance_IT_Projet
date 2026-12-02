// D-175 : deux vues du Kanban (Tri, Suivi), plus de colonne « Intégré », bouton « Créer le profil collaborateur » sur « Offre envoyée »
import { renderToString as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionDeplacer actionRechercheKanban actionSaisirCandidat actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionAjouterVivier".split(" ").map((n) => [n, vi.fn()])));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
import KanbanClient, { COLONNES_KANBAN } from "@/components/recrutement/KanbanClient";
import { mouvementsPossibles } from "@/lib/recrutement/regles";
import type { KanbanVue } from "@/lib/recrutement/candidats";

const kanban = (colonne: string): KanbanVue => ({
  offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Poste", statut: "publiee", clotureDepassee: false, datePublication: "2026-12-01", dateCloture: null },
  estRh: true, ouverte: true,
  cartes: [{ id: "20000000-0000-4000-8000-000000000001", nom: "Martin", prenom: "Léa", dateCandidature: "2026-12-10", source: "Autre", colonne } as KanbanVue["cartes"][number]],
});

describe("D-197 : un seul tableau (fin des vues Tri / Suivi du D-175)", () => {
  it("toutes les étapes sont des colonnes, sans « Intégré »", () => {
    expect(COLONNES_KANBAN).toEqual(["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Refusé"]);
  });
  it("une carte « Offre envoyée » est visible dans le tableau, sans bascule de vue ; carte « Intégré » : ligne « Recrutement conclu »", () => {
    const h = rendre(<KanbanClient kanban={kanban("Offre envoyée")} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Martin");
    expect(h).not.toContain("voir la vue");
    expect(h).not.toContain('aria-label="Vue du tableau"');
    expect(rendre(<KanbanClient kanban={kanban("Intégré")} />).replaceAll("<!-- -->", "")).toContain("Recrutement conclu : Léa Martin");
  });
  it("le menu propose « Créer le profil collaborateur » (RH) et non plus « Passer en « Intégré » »", () => {
    const l = mouvementsPossibles("Offre envoyée", true).map((m) => m.libelle);
    expect(l).toContain("Créer le profil collaborateur");
    expect(l.join()).not.toContain("Passer en « Intégré »");
  });
});

describe("D-180 : glisser vers « Entretien planifié » sans entretien", () => {
  it("le code source ouvre le formulaire de planification au lieu d'une erreur, puis déplace la carte", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
    expect(src).toContain('r.code === "REC_ENTRETIEN_REQUIS" && vers === "Entretien planifié"');
    expect(src).toContain("setDeplacerApres(true)");
    expect(src).toContain('await envoyer(carte, "Entretien planifié")');
  });
});

// @vitest-environment node
/** Rendu des écrans du module B (RB-02, RB-05, onglets) : ce que la personne lit, sans accès à la base. */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  "actionEnregistrerOffre actionPublierOffre actionAnnulerOffre actionCartesActives actionCandidaturesAClore actionSaisirCandidat actionDeplacer actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionCocherTache actionCorrigerArrivee actionCreerCollaborateur".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));

import KanbanClient from "@/components/recrutement/KanbanClient";
import PanneauCandidat from "@/components/recrutement/PanneauCandidat";
import OffresClient from "@/components/recrutement/OffresClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import type { OffreVue } from "@/lib/recrutement/offres";
import type { KanbanVue } from "@/lib/recrutement/candidats";

const offre = (p: Partial<OffreVue> = {}): OffreVue => ({
  id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé de recrutement", codeService: null, typeContrat: "CDI", niveau: null, description: null, profil: null,
  competences: [], statut: "publiee", datePublication: "2026-12-01", dateCloture: null, clotureDepassee: false, managerNom: "Adrien FRANCOIS",
  posteReference: null, idManager: 1002, managerInactif: false, candidatures: 2, kanban: true, ...p,
});

describe("Écrans du module B", () => {
  it("onglets : Vivier pour le RH seulement ; D-267 : Statistiques est dans People analytics", () => {
    expect(renderToString(<OngletsRecrutement actif="offres" rh={true} />)).toContain("Vivier");
    expect(renderToString(<OngletsRecrutement actif="offres" rh={true} />)).not.toContain("Statistiques");
    expect(renderToString(<OngletsRecrutement actif="offres" rh={false} />)).not.toContain("Vivier");
    expect(renderToString(<OngletsRecrutement actif="offres" rh={true} />)).not.toContain("/onboarding"); // D-250 : l'onboarding est dans la barre latérale du RH, plus dans les onglets
  });
  it("RB-02 : le RH voit l'offre et son intitulé ; une offre publiée s'affiche", () => {
    const html = renderToString(<OffresClient offres={[offre()]} rh={true} />);
    expect(html).toContain("Chargé de recrutement");
  });
  it("Palier 1, Q2 : titre « Offres ouvertes » en vue Collaborateur ; « Recrutement » (RH) et « Offres d'emploi » (manager) inchangés", () => {
    expect(renderToString(<OffresClient offres={[offre()]} rh={false} vueCollaborateur={true} />)).toContain("<h1>Offres ouvertes</h1>");
    expect(renderToString(<OffresClient offres={[offre()]} rh={true} />)).toContain("<h1>Recrutement</h1>");
    expect(renderToString(<OffresClient offres={[offre()]} rh={false} />)).toContain("<h1>Offres d&#x27;emploi</h1>");
  });
  it("RB-02 : sans offre, pas de plantage", () => {
    expect(() => renderToString(<OffresClient offres={[]} rh={false} />)).not.toThrow();
  });
  it("RB-05 : D-175 : D-197 : le Kanban affiche toutes les étapes sur un seul tableau (sans « Intégré ») et la carte du candidat fictif est là", () => {
    const k: KanbanVue = {
      offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé de recrutement", statut: "publiee", clotureDepassee: false, datePublication: "2026-12-01", dateCloture: null },
      estRh: true, ouverte: true,
      cartes: [{ id: "20000000-0000-4000-8000-000000000001", nom: "Martin", prenom: "Léa", dateCandidature: "2026-12-10", source: "Site", colonne: "Nouveau" } as KanbanVue["cartes"][number]],
    };
    const html = renderToString(<KanbanClient kanban={k} />);
    for (const c of ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Refusé"]) expect(html).toContain(`<span>${c}</span>`);
    expect(html).not.toContain("<span>Intégré</span>");
    expect(html).toContain("Léa");
  });
  // Refonte graphique (D-099, R7, R8) : « Déplacer » devient un bouton icône nommé ; les droits (RH / manager / offre fermée) ne changent pas
  describe.each([
    ["RH_ADMIN", true, true, true],
    ["MANAGER de l'offre (consultation seule, D-381)", false, true, false],
    ["offre pourvue (lecture seule)", true, false, false],
  ])("Kanban, %s", (_nom, estRh, ouverte, deplacable) => {
    const k: KanbanVue = {
      offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé de recrutement", statut: ouverte ? "publiee" : "pourvue", clotureDepassee: false, datePublication: "2026-12-01", dateCloture: null },
      estRh, ouverte,
      cartes: [{ id: "20000000-0000-4000-8000-000000000001", nom: "Martin", prenom: "Léa", dateCandidature: "2026-12-10", source: "Site", colonne: "Nouveau" } as KanbanVue["cartes"][number]],
    };
    it(`bouton « Déplacer Léa Martin » ${deplacable ? "présent" : "absent"}, menu fermé, colonnes vides en ligne discrète`, () => {
      const html = renderToString(<KanbanClient kanban={k} />);
      expect(html.includes('aria-label="Déplacer Léa Martin"')).toBe(deplacable);
      expect(html).not.toContain("‹");
      expect(html).toContain("Retour aux offres");
      expect(html).not.toMatch(/Revenir en|Passer en/); // le menu reste fermé tant qu'on ne clique pas
      expect(html).toContain("Aucune candidature");
    });
  });
  it("RB-10 : le panneau candidat s'ouvre sur la carte (nom du candidat) sans planter", () => {
    const carte = { id: "20000000-0000-4000-8000-000000000001", nom: "Martin", prenom: "Léa", dateCandidature: "2026-12-10", source: "Site", colonne: "Nouveau" } as KanbanVue["cartes"][number];
    expect(() => renderToString(<PanneauCandidat carte={carte} ouverte={true} onFermer={() => {}} />)).not.toThrow();
  });
});

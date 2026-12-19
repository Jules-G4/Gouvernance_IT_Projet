// @vitest-environment node
// D-179, RG-REC-69 à 72 : pourcentage de correspondance des compétences avec l'offre (aide à la lecture), mode tri des nouveaux
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionDeplacer actionRechercheKanban actionSaisirCandidat actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionAjouterVivier actionLienVisio actionGrille actionEnregistrerGrille".split(" ").map((n) => [n, vi.fn()])));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
import { correspondance } from "@/lib/recrutement/correspondance";
import { OngletCandidature } from "@/components/recrutement/PanneauCandidat";
import KanbanClient from "@/components/recrutement/KanbanClient";
import type { FicheVue } from "@/lib/recrutement/fiche";
import type { KanbanVue } from "@/lib/recrutement/candidats";

describe("RG-REC-69 : calcul", () => {
  it("couvertes sur demandées, sans casse ni accents, doublons ignorés, « | » séparateur", () => {
    const r = correspondance(["Paie", "SIRH", "Excel", "Droit social", "Recrutement"], ["paie", "sirh", "Droit  social", "Négociation | Excel"]);
    expect(r).toMatchObject({ pourcentage: 80, couvertes: ["Paie", "SIRH", "Excel", "Droit social"], manquantes: ["Recrutement"], demandees: 5 });
    expect(r.enPlus).toEqual(["Négociation"]);
  });
  it("arrondi à l'entier ; 0 % possible seulement si les deux listes existent", () => {
    expect(correspondance(["a", "b", "c"], ["a"]).pourcentage).toBe(33);
    expect(correspondance(["a", "b"], ["z"]).pourcentage).toBe(0);
  });
  it("RG-REC-70 : non calculable (null, jamais 0 %) sans compétence côté offre ou côté candidat", () => {
    expect(correspondance([], ["a"]).pourcentage).toBeNull();
    expect(correspondance(["a"], []).pourcentage).toBeNull();
    expect(correspondance([], []).pourcentage).toBeNull();
  });
});

const fiche = (c: FicheVue["correspondance"]): FicheVue => ({
  id: "20000000-0000-4000-8000-000000000001", nom: "TEST", prenom: "Samir", email: "s@example.org", telephone: null, source: "Autre", dateCandidature: "2026-12-16",
  competences: [], colonne: "Nouveau", lectureSeule: false, cv: null, comparatif: null, motifAPreciser: false, competencesCv: [], correspondance: c, conservation: { genre: "en_cours" }, historique: [], entretiens: [],
} as FicheVue);
const vue = (f: FicheVue) => renderToString(<OngletCandidature fiche={f} ouverte recharger={async () => {}} onRectifier={() => {}} onCvSupprime={async () => {}} />);

describe("RG-REC-71 : affichage", () => {
  it("pourcentage, compte, listes et mise en garde « aide, ne décide de rien »", () => {
    const h = vue(fiche(correspondance(["Paie", "SIRH"], ["Paie"])));
    expect(h).toContain("Correspondance avec l&#x27;offre");
    expect(h).toContain("50 %");
    expect(h).toContain("1 compétence sur 2 demandées par l&#x27;offre");
    expect(h).toContain("Non repérées, à vérifier");
    expect(h).toContain("ne décide de rien");
  });
  it("non calculable : message explicite, aucun pourcentage", () => {
    const h = vue(fiche(correspondance(["Paie"], [])));
    expect(h).toContain("Non calculable : aucune compétence n&#x27;a été repérée dans le CV ni déclarée.");
    expect(h).not.toContain(" %");
  });
});

const kanban = (): KanbanVue => ({
  offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Poste", statut: "publiee", clotureDepassee: false, datePublication: "2026-12-01", dateCloture: null },
  estRh: true, ouverte: true,
  cartes: ["a", "b"].map((x, i) => ({ id: `2000000${i}-0000-4000-8000-000000000001`, nom: x, prenom: "P", dateCandidature: "2026-12-10", source: "Autre", colonne: "Nouveau" }) as KanbanVue["cartes"][number]),
});
describe("RG-REC-72 : mode tri des nouveaux", () => {
  it("bouton « Trier les nouveaux (n) » sur la colonne Nouveau ; aucun tri par pourcentage (ordre du tableau)", () => {
    const h = renderToString(<KanbanClient kanban={kanban()} />);
    expect(h).toContain("Trier les nouveaux (2)");
    expect(h).not.toMatch(/pourcentage|classement/i);
  });
});

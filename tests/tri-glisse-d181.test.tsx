// @vitest-environment node
// D-181, RG-REC-75, 76 : rond de correspondance sur les cartes, entrée du mode tri, glisser et clavier
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionDeplacer actionRechercheKanban actionSaisirCandidat actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionAjouterVivier actionLienVisio actionGrille actionEnregistrerGrille".split(" ").map((n) => [n, vi.fn()])));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
import { niveauCorrespondance } from "@/lib/recrutement/correspondance";
import KanbanClient from "@/components/recrutement/KanbanClient";
import GlisseTri from "@/components/recrutement/GlisseTri";
import type { KanbanVue } from "@/lib/recrutement/candidats";

const kanban = (): KanbanVue => ({
  offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Poste", statut: "publiee", clotureDepassee: false, datePublication: "2026-12-01", dateCloture: null },
  estRh: true, ouverte: true,
  cartes: [
    { id: "20000000-0000-4000-8000-000000000001", nom: "A", prenom: "P", dateCandidature: "2026-12-10", source: "Autre", colonne: "Nouveau", correspondance: 60 },
    { id: "20000000-0000-4000-8000-000000000002", nom: "B", prenom: "P", dateCandidature: "2026-12-11", source: "Autre", colonne: "Nouveau", correspondance: null },
  ] as KanbanVue["cartes"],
});

describe("RG-REC-75 : rond de correspondance", () => {
  it("un rond avec le pourcentage dedans sur la carte ; rien si non calculable ; jamais d'ordre par pourcentage", () => {
    const h = renderToString(<KanbanClient kanban={kanban()} />);
    expect(h).toContain("--p:60");
    expect(h).toContain(">60%<");
    expect(h).toContain("Correspondance des compétences avec l&#x27;offre : 60 %, correspondance moyenne. Une aide, qui ne décide de rien.");
    expect(h.match(/role="img"/g)?.length).toBe(1); // la carte « non calculable » n'a pas de rond
  });
  it("le bouton « Trier les nouveaux (2) » est dans la barre des vues, donc toujours visible", () => {
    const h = renderToString(<KanbanClient kanban={kanban()} />);
    expect(h).toContain('aria-label="Vue du tableau"');
    expect(h).toMatch(/Vue du tableau[\s\S]*Trier les nouveaux \(2\)/);
  });
});

describe("D-182 : couleur du rond (vert, jaune, rouge)", () => {
  it("seuils : 70 et plus vert, 30 à 69 jaune, sous 30 rouge ; libellé écrit avec la couleur", () => {
    expect([100, 70, 69, 30, 29, 0].map(niveauCorrespondance)).toEqual(["eleve", "eleve", "moyen", "moyen", "faible", "faible"]);
    const h = renderToString(<KanbanClient kanban={kanban()} />);
    expect(h).toContain('data-niveau="moyen"'); // 60 %
    expect(h).toContain("60 %, correspondance moyenne");
  });
});

describe("RG-REC-76 : glisser et clavier", () => {
  it("la zone de glisser annonce les deux sens ; le code branche flèches clavier et geste sur les mêmes actions que les boutons", () => {
    const h = renderToString(<GlisseTri onDroite={() => {}} onGauche={() => {}} />);
    expect(h).toContain("← Refuser");
    expect(h).toContain("Présélectionner →");
    const src = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
    for (const t of ['e.key === "ArrowRight"', 'e.key === "ArrowLeft"', 'e.key === "ArrowDown"', "onGauche={() => setRefus(carte)}", "onDroite={pre}"]) expect(src).toContain(t);
  });
});

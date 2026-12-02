// @vitest-environment node
// D-188, RG-REC-84 à 87 : tri en trois volets, « Je donnerai un motif plus tard », motif à préciser
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionDeplacer actionRechercheKanban actionSaisirCandidat actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionAjouterVivier actionLienVisio actionGrille actionEnregistrerGrille actionAnalyserOffre actionPreciserMotif".split(" ").map((n) => [n, vi.fn()])));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
import TriNouveaux from "@/components/recrutement/TriNouveaux";
import PreciserMotif from "@/components/recrutement/PreciserMotif";
import KanbanClient from "@/components/recrutement/KanbanClient";
import { MOTIF_A_PRECISER, MOTIFS_REFUS } from "@/lib/recrutement/regles";
import type { CarteVue, KanbanVue } from "@/lib/recrutement/candidats";

const cartes = [
  { id: "20000000-0000-4000-8000-000000000001", nom: "RODRIGUEZ", prenom: "Julia", dateCandidature: "2026-11-30", source: "Site carrière", colonne: "Nouveau", correspondance: 80 },
  { id: "20000000-0000-4000-8000-000000000002", nom: "TRIB", prenom: "Camille", dateCandidature: "2026-11-30", source: "Site carrière", colonne: "Nouveau", correspondance: null },
] as CarteVue[];
const noop = () => {};

describe("RG-REC-84, D-201 : tri sur deux volets, décision en haut", () => {
  it("file, fiche et aide à la décision ; « La décision vous appartient » ; case « motif plus tard » ; boutons ; ordre du tableau", () => {
    const h = renderToString(<TriNouveaux cartes={cartes} pos={0} onPos={noop} occupe={false} motifPlusTard={false} onMotifPlusTard={noop} motif="" onMotif={noop} erreurMotif={null} onPresel={noop} onRefuser={noop} onPlusTard={noop} onFermer={noop} onOuvrirFiche={noop} />);
    expect(h).not.toContain('aria-label="Candidatures à trier"'); // plus de liste des personnes à gauche (D-201)
    expect(h.indexOf('aria-label="Décision"')).toBeLessThan(h.indexOf('aria-label="Fiche de la personne"')); // boutons en haut
    for (const t of ['aria-label="Fiche de la personne"', 'aria-label="Aide à la décision"', "La décision vous appartient.", "Je donnerai un motif plus tard", "Voir plus tard", "Présélectionner", "Refuser", "1 sur 2"]) expect(h, t).toContain(t);
        expect(h).toContain("notifMatch");
    expect(h.replaceAll("<!-- -->", "")).toContain("80 %");
  });
  it("étape « Présélectionné » : « Planifier l'entretien » remplace « Présélectionner »", () => {
    const h = renderToString(<TriNouveaux cartes={cartes} pos={0} onPos={noop} occupe={false} etape="Présélectionné" motifPlusTard={false} onMotifPlusTard={noop} motif="" onMotif={noop} erreurMotif={null} onPresel={noop} onRefuser={noop} onPlusTard={noop} onFermer={noop} onOuvrirFiche={noop} />);
    expect(h).toContain("Trier les présélectionnés");
    expect(h).toContain("Planifier l&#x27;entretien");
    expect(h).not.toContain(">Présélectionner<");
    expect(h).toContain(">Refuser<");
  });
  it("la case reflète l'état", () => {
    const h = renderToString(<TriNouveaux cartes={cartes} pos={1} onPos={noop} occupe={false} motifPlusTard onMotifPlusTard={noop} motif="" onMotif={noop} erreurMotif={null} onPresel={noop} onRefuser={noop} onPlusTard={noop} onFermer={noop} onOuvrirFiche={noop} />);
    expect(h).toMatch(/type="checkbox"[^>]*checked/);
    expect(h).toContain("2 sur 2");
  });
});

describe("RG-REC-85, 86 : motif plus tard et motif à préciser", () => {
  it("le motif provisoire n'est pas dans la liste des motifs proposés ; le code l'envoie seulement quand la case est cochée", () => {
    expect((MOTIFS_REFUS as readonly string[]).includes(MOTIF_A_PRECISER)).toBe(false);
    const src = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
    expect(src).toContain("if (motifPlusTard) { if (await envoyer(carte, \"Refusé\", { motif: MOTIF_A_PRECISER })) triRetirer(carte.id); return; }");
    expect(src).toContain('localStorage.setItem("jules-motif-plus-tard"');
  });
  it("une carte refusée sans motif porte le badge « Motif à préciser » ; le bloc de précision liste les motifs fermés", () => {
    const k: KanbanVue = {
      offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Poste", statut: "publiee", clotureDepassee: false, datePublication: "2026-12-01", dateCloture: null },
      estRh: true, ouverte: true,
      cartes: [{ id: "20000000-0000-4000-8000-000000000009", nom: "Z", prenom: "P", dateCandidature: "2026-12-01", source: "Autre", colonne: "Refusé", motifAPreciser: true }] as KanbanVue["cartes"],
    };
    expect(renderToString(<KanbanClient kanban={k} />)).toContain("Motif à préciser");
    const b = renderToString(<PreciserMotif carteId="20000000-0000-4000-8000-000000000009" onFait={async () => {}} />);
    expect(b).toContain("Motif du refus à préciser");
    for (const m of MOTIFS_REFUS) expect(b).toContain(m);
  });
});

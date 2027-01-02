/** RG-ENT-104 (7e passe, D-724) : bloc « Mises à jour à valider » de Mon équipe : valeur proposée, refus avec motif ; le manager non évaluateur voit sans agir. Données fictives. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/entretiens/actions", () => ({ actionDeciderAvancement: vi.fn() }));
import ObjectifsEquipe from "@/components/entretiens/ObjectifsEquipe";
import type { SyntheseObjectifs } from "@/lib/entretiens/objectifs";

const syn = (enAttente: SyntheseObjectifs["enAttente"]): SyntheseObjectifs => ({
  parStatut: { non_demarre: 0, en_cours: 2, atteint: 0, non_atteint: 0 }, total: 2, enRetard: [], avancementMoyen: 50, alertes: [], enAttente, euros: { cible: 0, realise: 0, nombre: 0 },
});

describe("RG-ENT-104 : bloc Mises à jour à valider", () => {
  it("l'évaluateur voit la valeur proposée, le commentaire, « Refuser » et « Valider » ; le texte dit « à valider par son évaluateur » pour les autres", () => {
    const html = renderToStaticMarkup(<ObjectifsEquipe syn={syn([
      { id: "a", personne: "Christophe FONTAINE", personneId: 1004, intitule: "Taux de période d'essai", evaluateurMoi: true, propose: 104, commentaire: "Bon trimestre" },
      { id: "b", personne: "Camille BERTRAND", personneId: 1005, intitule: "Délai", evaluateurMoi: false, propose: null, commentaire: null },
    ])} />);
    expect(html).toContain("104 % proposé");
    expect(html).toContain("Bon trimestre");
    expect(html).toContain("Refuser");
    expect(html).toContain("Valider les mises à jour sélectionnées");
    expect(html).toContain("Camille BERTRAND : Délai");
    expect(html).toContain("à valider par son évaluateur");
    expect((html.match(/>Refuser</g) ?? []).length).toBe(1);   // aucune commande de refus pour le manager qui n'est pas l'évaluateur
  });
});

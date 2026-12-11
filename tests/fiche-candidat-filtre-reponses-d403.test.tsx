// D-403 / RG-FIL-19 : filtre sur les réponses aux questions à choix ; D-404 : coût de diffusion lisible
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import FiltreReponses, { versDemandeReponses } from "@/components/recrutement/FiltreReponses";
import { aUnCritere } from "@/lib/recrutement/filtre-candidatures";
import type { QuestionOffre } from "@/lib/recrutement/questions-offre";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {} }) }));

const questions: QuestionOffre[] = [
  { rang: 1, libelle: "Permis B ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true },
  { rang: 2, libelle: "Outils maîtrisés", genre: "choix_multiple", options: ["Excel", "SQL", "Power BI"], obligatoire: false },
  { rang: 3, libelle: "Pourquoi nous ?", genre: "texte", options: [], obligatoire: false },
];

describe("RG-FIL-19 : filtre sur les réponses", () => {
  it("n'envoie que des positions, et seulement les questions cochées", () => {
    expect(versDemandeReponses({ 1: [0], 2: [], 3: [1, 2] })).toEqual([{ rang: 1, options: [0] }, { rang: 3, options: [1, 2] }]);
  });
  it("un critère de réponses compte comme un critère de recherche (limite de débit)", () => { expect(aUnCritere({ reponses: [{ rang: 1, options: [0] }] })).toBe(true); expect(aUnCritere({})).toBe(false); });
  it("affiche les questions à choix et pas les questions libres", () => {
    const h = renderToStaticMarkup(<FiltreReponses questions={questions} selection={{ 1: [0] }} onChange={() => {}} />);
    expect(h).toContain("Permis B ?"); expect(h).toContain("Power BI"); expect(h).not.toContain("Pourquoi nous ?");
    expect(h).toContain("(1 question)");
  });
  it("rien à afficher sans question à choix", () => {
    expect(renderToStaticMarkup(<FiltreReponses questions={[questions[2]]} selection={{}} onChange={() => {}} />)).toBe("");
  });
});

// @vitest-environment node
// D-174 : bouton « Refuser la candidature » dans la fiche, aperçu du CV en sur-couche (sans téléchargement), entretiens en cartes
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  "actionAjouterNote actionAjouterVivier actionFiche actionFichierCv actionLienCv actionNotes actionAvertissementsEntretien actionInterlocuteurs actionPlanifierEntretien actionStatutEntretien".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
import { OngletCandidature } from "@/components/recrutement/PanneauCandidat";
import ApercuCv from "@/components/recrutement/ApercuCv";
import type { FicheVue } from "@/lib/recrutement/fiche";

const fiche = (o: Partial<FicheVue> = {}): FicheVue => ({
  id: "20000000-0000-4000-8000-000000000001", nom: "TEST", prenom: "Samir", email: "samir.test@example.org", telephone: null, source: "Autre",
  dateCandidature: "2026-12-16", competences: [], colonne: "Nouveau", lectureSeule: false, cv: { type: "pdf", nom: "CV de Samir", lien: null },
  comparatif: null, conservation: { genre: "en_cours" }, historique: [], entretiens: [], ...o,
} as FicheVue);
const vue = (f: FicheVue, refuser = true) => renderToString(<OngletCandidature fiche={f} ouverte recharger={async () => {}} onRectifier={() => {}} onCvSupprime={async () => {}} onRefuser={refuser ? () => {} : undefined} />);

describe("D-174 : refuser depuis la fiche", () => {
  it("bouton présent sur une candidature en cours ; absent si Refusé, Intégré, lecture seule ou sans dialogue", () => {
    expect(vue(fiche())).toContain("Refuser la candidature");
    expect(vue(fiche({ colonne: "Refusé" }))).not.toContain("Refuser la candidature");
    expect(vue(fiche({ colonne: "Intégré" }))).not.toContain("Refuser la candidature");
    expect(vue(fiche({ lectureSeule: true }))).not.toContain("Refuser la candidature");
    expect(vue(fiche(), false)).not.toContain("Refuser la candidature");
  });
});

describe("D-174 : CV en sur-couche", () => {
  it("la fiche propose d'ouvrir (bouton, pas de lien de téléchargement) ; la sur-couche charge l'aperçu et garde « Télécharger »", () => {
    const h = vue(fiche());
    expect(h).toContain("Ouvrir le CV (CV de Samir)");
    expect(h).not.toContain("telecharger=1");
    const a = renderToString(<ApercuCv carteId="20000000-0000-4000-8000-000000000001" nom="CV de Samir" onFermer={() => {}} />);
    expect(a).toContain('src="/recrutement/cv/20000000-0000-4000-8000-000000000001#view=FitH"');
    expect(a).toContain("/recrutement/cv/20000000-0000-4000-8000-000000000001?telecharger=1");
    expect(a).toContain('role="dialog"');
  });
});

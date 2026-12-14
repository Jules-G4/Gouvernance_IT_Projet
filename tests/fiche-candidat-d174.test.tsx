// @vitest-environment node
// D-174 : bouton « Refuser la candidature » dans la fiche, aperçu du CV en sur-couche (sans téléchargement), entretiens en cartes
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { readFileSync } from "node:fs";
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

describe("D-174 / D-230 : refuser depuis la fiche", () => {
  it("le bouton est dans l'en-tête fixe de la fiche, à côté de « Planifier un entretien », de même taille ; plus dans le corps de la fiche", () => {
    expect(vue(fiche())).not.toContain("Refuser la candidature");
    const src = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");
    const entete = src.slice(src.indexOf("actionsEntete={"), src.indexOf("      ) : undefined}"));
    expect(entete).toContain("Planifier un entretien");
    // D-253 : « Refuser la candidature » est dans le menu « ⋯ » (danger), avec la même condition d'étape ; la confirmation et le motif restent côté fenêtre de refus
    expect(entete).toContain("<MenuActions");
    expect(entete).toMatch(/onRefuser && fiche\.colonne !== "Refusé" && fiche\.colonne !== "Intégré" \? \[\{ libelle: "Refuser la candidature", danger: true/);
    expect(entete).toContain("!fiche.lectureSeule");
  });
});

describe("D-174 : CV en sur-couche", () => {
  it("D-420 : la fiche propose « Télécharger le CV » (lien direct) et « Agrandir » (bouton) ; la sur-couche charge l'aperçu et garde « Télécharger »", () => {
    const h = vue(fiche());
    expect(h).toContain("Télécharger le CV");
    expect(h).toContain("telecharger=1");
    expect(h).toContain("Agrandir");
    const a = renderToString(<ApercuCv carteId="20000000-0000-4000-8000-000000000001" nom="CV de Samir" onFermer={() => {}} />);
    expect(a).toContain('src="/recrutement/cv/20000000-0000-4000-8000-000000000001#view=FitH"');
    expect(a).toContain("/recrutement/cv/20000000-0000-4000-8000-000000000001?telecharger=1");
    expect(a).toContain('role="dialog"');
  });
});

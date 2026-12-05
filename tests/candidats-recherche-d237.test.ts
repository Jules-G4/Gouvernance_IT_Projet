// D-248 (remplace D-237) : recherche transversale de candidats dans une barre présente sur toutes les pages du module ; plus d'onglet « Candidats ».
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layout = readFileSync("src/app/(app)/recrutement/layout.tsx", "utf8");
const barre = readFileSync("src/components/recrutement/RechercheCandidatsBarre.tsx", "utf8");
const onglets = readFileSync("src/components/recrutement/OngletsRecrutement.tsx", "utf8");

describe("D-248 barre de recherche de candidats", () => {
  it("n'est affichée qu'à qui y a droit (relu en base) ; la sécurité reste dans l'action serveur", () => {
    expect(layout).toContain("aDroit(c.ctx)");
    expect(layout).toContain("contexteRec");
  });
  it("n'envoie les mots que par une action serveur, jamais dans l'adresse (RG-FIL-12)", () => {
    expect(barre).toContain("actionRechercheCandidatures");
    expect(barre).not.toMatch(/router\.(push|replace)|searchParams/);
  });
  it("ne montre ni e-mail ni téléphone dans les résultats", () => {
    expect(barre).not.toMatch(/email|telephone/);
  });
  it("se ferme au clic extérieur et à Échap", () => {
    expect(barre).toContain("pointerdown");
    expect(barre).toContain("Escape");
  });
  it("supprime l'onglet « Candidats » (doublon avec la recherche)", () => {
    expect(onglets).not.toContain("/recrutement/candidats");
    expect(onglets).not.toContain("\"Candidats\"");
  });
});

import { rechercheUtileSur } from "@/components/recrutement/RechercheCandidatsSelonPage";
describe("D-276 : une seule barre de recherche par page", () => {
  it("affichée sur les listes du module", () => {
    for (const c of ["/recrutement", "/recrutement/demandes", "/recrutement/vivier", "/recrutement/calendrier"]) expect(rechercheUtileSur(c)).toBe(true);
  });
  it("retirée de l'Onboarding, du tableau d'une offre (recherche propre) et des formulaires", () => {
    for (const c of ["/recrutement/onboarding", "/recrutement/onboarding/abc", "/recrutement/offres/abc", "/recrutement/offres/nouvelle", "/recrutement/offres/abc/modifier", "/recrutement/mes-candidatures", "/recrutement/modeles-grille"]) expect(rechercheUtileSur(c)).toBe(false);
  });
  it("le droit d'afficher reste décidé par le serveur dans le layout", () => {
    expect(layout).toContain("{afficher && <RechercheCandidatsSelonPage />}");
  });
});

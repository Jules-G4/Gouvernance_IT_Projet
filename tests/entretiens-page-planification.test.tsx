// @vitest-environment node
/**
 * E-05 (RG-ENT-62, 71, 72 ; D-672) : page « Programmer l'entretien ». Pas de DOM navigateur dans ce dépôt : on teste (1) les aides d'affichage, chiffre par chiffre,
 * (2) le premier rendu de la page (couche modale accessible, titre, retour) ; les interactions sont couvertes par la recette E2E (tests/e2e).
 * Les règles (1 à 5 créneaux, conflits, droits) sont testées dans entretiens-creneaux*.test.ts.
 */
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));
vi.mock("@/app/(app)/entretiens/actions", () => ({ actionEntretien: vi.fn(), actionOccupationsAgenda: vi.fn(), actionProposerCreneaux: vi.fn() }));

import PagePlanification from "@/components/entretiens/PagePlanification";
import { abrev, fin, h, initiales, jourLong } from "@/lib/entretiens/planification-affichage";

describe("aides d'affichage de la page de planification", () => {
  it("h : « 09:00 » → « 09 h » ; « 14:30 » → « 14 h 30 »", () => {
    expect(h("09:00")).toBe("09 h");
    expect(h("14:30")).toBe("14 h 30");
  });
  it("jourLong : le lundi 4 janvier 2027 est écrit « lundi 4 janvier » ; le mardi 5 janvier 2027 « mardi 5 janvier » ; le jeudi 31 décembre 2026 « jeudi 31 décembre »", () => {
    expect(jourLong("2027-01-04")).toBe("lundi 4 janvier");
    expect(jourLong("2027-01-05")).toBe("mardi 5 janvier");
    expect(jourLong("2026-12-31")).toBe("jeudi 31 décembre");
  });
  it("abrev : tuile de date « JAN » et « 05 » pour le 5 janvier 2027", () => {
    expect(abrev("2027-01-05")).toEqual({ mois: "JAN", jour: "05" });
    expect(abrev("2026-12-31")).toEqual({ mois: "DÉC", jour: "31" });
  });
  it("fin : 10:00 + 60 min = 11:00 ; 16:30 + 45 min = 17:15 ; 23:30 + 90 min donne « 25:00 » (pas de passage à minuit : la grille s'arrête à 18 h, comportement constaté)", () => {
    expect(fin("10:00", 60)).toBe("11:00");
    expect(fin("16:30", 45)).toBe("17:15");
    expect(fin("23:30", 90)).toBe("25:00");
  });
  it("initiales : « Éric BARON » → ÉB ; un seul mot → une lettre ; vide → vide", () => {
    expect(initiales("Éric BARON")).toBe("ÉB");
    expect(initiales("BARON")).toBe("B");
    expect(initiales("")).toBe("");
  });
});

describe("premier rendu de la page « Programmer l'entretien »", () => {
  const html = () => renderToString(<PagePlanification entretienId="e1" evalueNom="Éric BARON" onFermer={() => {}} apres={() => {}} />).replaceAll("<!-- -->", "");
  it("couche modale accessible, titre avec le nom de la personne évaluée, bouton de retour, chargement annoncé", () => {
    const r = html();
    expect(r).toContain('role="dialog"');
    expect(r).toContain('aria-modal="true"');
    expect(r).toContain('aria-labelledby="titre-planification"');
    expect(r).toContain("Programmer l&#x27;entretien de"); expect(r).toContain("Éric BARON");   // D-698 : le nom est dans une pastille
    expect(r).toContain("Retour à l&#x27;entretien");
    expect(r).toContain("Chargement…");
    expect(r).toContain('data-testid="page-planification"');
  });
  it("avant le chargement, aucune grille ni bouton « Envoyer » n'est proposé (rien n'est envoyé sans état connu)", () => {
    const r = html();
    expect(r).not.toContain("Créneaux de la semaine");
    expect(r).not.toContain("Envoyer à");
  });
});

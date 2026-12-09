// D-351 : fiche candidat : résumé unique, deux repliables, prochaine étape
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { prochaineEtape } from "@/lib/recrutement/prochaine-etape";

const f = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");

describe("D-351 : fiche candidat", () => {
  it("un seul bloc « Résumé » regroupe contact, lecture rapide, correspondance et compétences", () => {
    expect(f).toContain('<h3 id="h-resume">Résumé</h3>');
    for (const id of ["h-lecture", "h-match", "h-comp"]) expect(f).toContain(`<h4 id="${id}">`);
    expect(f).not.toContain('<h3 id="h-lecture">');
  });
  it("« Autres informations » est scindé en Coordonnées et Données personnelles", () => {
    expect(f).not.toContain("Autres informations (coordonnées");
    expect(f).toContain('resume="Coordonnées et message du candidat"');
    expect(f).toContain('resume="Données personnelles : conservation, vivier, droits du candidat"');
    expect(f).toContain('resume="Rectifier ou supprimer les données du candidat"');
  });
});

describe("D-351 : prochaine étape", () => {
  const base = { rh: true, entretienAVenir: false, entretienRealiseSansGrille: false };
  it("une phrase par étape active, rien pour Refusé et Intégré", () => {
    expect(prochaineEtape("Nouveau", base)).toMatch(/présélectionne ou refuse/);
    expect(prochaineEtape("Présélectionné", base)).toMatch(/Planifie un entretien/);
    expect(prochaineEtape("Offre envoyée", base)).toMatch(/intègre-le/);
    expect(prochaineEtape("Refusé", base)).toBeNull();
    expect(prochaineEtape("Intégré", base)).toBeNull();
  });
  it("le manager ne reçoit jamais une consigne réservée au RH", () => {
    expect(prochaineEtape("Présélectionné", { ...base, rh: false })).toMatch(/service RH/);
    expect(prochaineEtape("Offre envoyée", { ...base, rh: false })).not.toMatch(/intègre/);
  });
  it("après un entretien réalisé sans grille : remplir la grille", () => {
    expect(prochaineEtape("Entretien planifié", { ...base, entretienRealiseSansGrille: true })).toMatch(/remplis la grille/);
  });
});

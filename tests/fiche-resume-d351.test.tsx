// D-351 : fiche candidat : résumé unique, deux repliables, prochaine étape
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { prochaineEtape } from "@/lib/recrutement/prochaine-etape";

const f = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");

describe("D-351 : fiche candidat", () => {
  it("D-420 : le bloc « Compétences » (correspondance, compétences repérées) ouvre le dossier ; plus de lecture rapide", () => {
    expect(f).toContain('<h3 id="h-resume">Compétences</h3>');
    for (const id of ["h-match", "h-comp"]) expect(f).toContain(`<h4 id="${id}">`);
    expect(f).not.toContain("Lecture rapide");
    expect(f.indexOf('id="h-resume"')).toBeLessThan(f.indexOf('id="h-cv"'));
  });
  it("D-420 : CV téléchargeable sans l'ouvrir ; plus d'« Actions et suivi » ni d'approbation de salaire", () => {
    expect(f).toContain("?telecharger=1");
    expect(f).toContain("Télécharger le CV");
    for (const x of ["Actions et suivi", "ApprobationOffre", "ParcoursOffre"]) expect(f).not.toContain(x);
  });
  it("D-420 : un seul bouton discret « Plus » rassemble messagerie, offre, coordonnées et données personnelles", () => {
    expect(f).toContain('resume="Plus : coordonnées, messagerie, données personnelles"');
    for (const x of ["Messagerie : messages types au candidat", "Offre : conditions, signature, réponse du candidat"]) expect(f).toContain(`resume="${x}"`);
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

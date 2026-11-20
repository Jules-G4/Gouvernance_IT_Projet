/**
 * Corrections des 6 mineures du PV des exports (docs/recette/pv-exports-tableaux.md, ANO-EX-01 à 06) : fenêtre d'export à 44 px
 * sur téléphone, fenêtre centrée à 768 px, phrase « salaire et date de naissance » retirée de la liste des candidats.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/components/ui/ui.module.css", "utf8");
const lire = (f: string) => readFileSync(f, "utf8");

describe("ANO-EX-01 : choix Excel / CSV et boutons de la fenêtre à 44 px au moins sur téléphone et tablette", () => {
  it("chaque libellé du choix de format est une cible d'au moins 44 px (jeton --jules-cible-tactile) jusqu'à 1023 px", () => {
    expect(css).toMatch(/@media \(max-width: 1023px\) \{ \.choixFormat label \{ min-height: var\(--jules-cible-tactile\); \}/);
  });
  it("les boutons « Annuler » et « Exporter » de la fenêtre font au moins 44 px jusqu'à 1023 px", () => {
    expect(css).toMatch(/\.fenetreActions > \* \{ min-height: var\(--jules-cible-tactile\); \}/);
  });
  it("le composant d'export utilise ce groupe de choix (et plus un simple fieldset sans style)", () => {
    const src = lire("src/components/ui/BoutonExport.tsx");
    expect(src).toContain("<fieldset className={s.choixFormat}>");
  });
});

describe("ANO-EX-02 : à 768 px la fenêtre de confirmation est une fenêtre centrée, plein écran seulement sur téléphone (maquette §6)", () => {
  it("la fenêtre de confirmation ne passe en plein écran qu'à 767 px et moins", () => {
    const tel = css.slice(css.indexOf("@media (max-width: 767px) {\n  .voile"));
    expect(tel).toMatch(/\.fenetre \{ width: 100%; height: 100%; max-height: none; border-radius: 0; \}/);
  });
  it("les panneaux latéraux (fiche candidat, entretien) restent plein écran jusqu'à 1023 px : aucun changement pour eux", () => {
    expect(css).toMatch(/@media \(max-width: 1023px\) \{\n  \.fenetrePanneau \{ width: 100%; height: 100%; max-height: none; border-radius: 0; \}/);
  });
});

describe("ANO-EX-06 : la liste des candidats ne parle plus de salaire ni de date de naissance", () => {
  it("l'export des candidats n'affiche plus la phrase M-EXP-11 (le fichier n'en contient pas) mais garde sa propre mention", () => {
    const src = lire("src/components/recrutement/KanbanClient.tsx");
    expect(src).toContain("avertissements: [EXPORT.candidats],");
    expect(src).not.toMatch(/avertissements: \[EXPORT\.jamais, EXPORT\.candidats\]/);
  });
  it("les autres fenêtres (collaborateurs, demandes d'absence, historique des imports) gardent la phrase M-EXP-11", () => {
    expect(lire("src/app/(app)/collaborateurs/ListeClient.tsx")).toContain("EXPORT.jamais");
    expect(lire("src/app/(app)/absences/demandes/DemandesClient.tsx")).toContain("EXPORT.jamais");
  });
});

describe("Onglet « Historique » des absences (D-116 B)", () => {
  // Rôle × vue : décidé par le serveur ; les anciennes adresses redirigent
  it("fusionne « Mes décisions » et « Demandes » : un seul onglet, export conservé, anciennes adresses redirigées", () => {
    const onglets = lire("src/app/(app)/absences/OngletsAbsences.tsx");
    expect(onglets).toContain("/absences/historique");
    expect(onglets).not.toContain('href: "/absences/mes-decisions"');
    expect(onglets).not.toContain('href: "/absences/demandes"');
    const page = lire("src/app/(app)/absences/historique/page.tsx");
    expect(page).toContain("mesDecisions(g.ctx)");
    expect(page).toContain("listerDemandes(g.ctx)");
    expect(page).toContain("<AccesRefuse />");
    for (const ancienne of ["mes-decisions", "demandes"]) expect(lire(`src/app/(app)/absences/${ancienne}/page.tsx`)).toContain('redirect("/absences/historique")');
    expect(lire("src/app/(app)/absences/demandes/DemandesClient.tsx")).toContain("BoutonExport");
  });
});

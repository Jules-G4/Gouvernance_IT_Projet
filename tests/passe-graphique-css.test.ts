// Passe graphique (D-087) : corrections de docs/recette/pv-passe-graphique.md, vérifiées sur les feuilles de style.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ui = readFileSync("src/components/ui/ui.module.css", "utf8");

describe("ANO-PG-01 : en-tête de tableau sous 1024 px", () => {
  it("est retiré de l'affichage (donc du clavier), pas seulement écrêté", () => {
    const bloc = ui.slice(ui.indexOf("max-width: 1023px", ui.indexOf(".tableauCadre {")));
    expect(bloc).toMatch(/\.tableau thead \{ display: none;/);
    expect(bloc).not.toMatch(/\.tableau thead \{[^}]*clip/);
  });
});

describe("ANO-PG-02 : liens autonomes", () => {
  const theme = readFileSync("src/app/theme.css", "utf8");
  it("ont une hauteur d'au moins 24 px, et 44 px au tactile, sans changer l'apparence du texte", () => {
    expect(theme).toMatch(/\.lien-autonome \{[^}]*min-height: 24px/);
    expect(theme).toMatch(/\(pointer: coarse\) \{ \.lien-autonome \{ min-height: var\(--jules-cible-tactile\)/);
    expect(theme).not.toMatch(/\.lien-autonome \{[^}]*(color|text-decoration|font)/);
  });
  it.each([
    ["src/app/(app)/collaborateurs/BarreRecherche.tsx", "Pose ta question à Jules"],
    ["src/app/(app)/administration/import/rapports/[id]/AnomaliesClient.tsx", "RAPPORT.traiter"],
    ["src/components/recrutement/KanbanClient.tsx", "Retour aux offres"],
    ["src/components/recrutement/PanneauCandidat.tsx", "Ouvrir le CV"],
    ["src/app/(app)/collaborateurs/ListeClient.tsx", "{l.nom}"],
  ])("%s porte la classe sur le lien « %s »", (fichier, texte) => {
    const src = readFileSync(fichier, "utf8");
    const i = src.indexOf(texte);
    expect(i).toBeGreaterThan(0);
    expect(src.slice(Math.max(0, i - 160), i)).toContain("lien-autonome");
  });
});

describe("ANO-PG-03 : poignée de colonne", () => {
  it("a une zone de saisie d'au moins 24 px de large", () => {
    const m = ui.match(/\.poignee \{[^}]*width: (\d+)px/);
    expect(Number(m?.[1])).toBeGreaterThanOrEqual(24);
  });
  it("garde un trait visuel de 2 px", () => {
    expect(ui).toMatch(/\.poignee::after \{[^}]*width: 2px/);
  });
});

describe("ANO-PG-04 : Hero compact (design system : 112 px, hors actions)", () => {
  const hero = readFileSync("src/components/jules/jules.module.css", "utf8");
  it("garde 112 px de hauteur minimale et un remplissage vertical réduit (12 px)", () => {
    expect(hero).toMatch(/\.hero \{[^}]*min-height: 112px/);
    expect(hero).toMatch(/\.heroTexte \{[^}]*padding: var\(--jules-esp-3\) var\(--jules-esp-8\)/);
    expect(hero).toMatch(/\.heroTexte \{[^}]*gap: var\(--jules-esp-1\)/);
    expect(hero).toMatch(/\.heroActions \{[^}]*margin-top: var\(--jules-esp-1\)/);
  });
  it("le texte reste en terracotta foncé sur poudre (contraste)", () => {
    expect(hero).toMatch(/\.heroTexte p \{ color: var\(--jules-terracotta-fonce\)/);
  });
});

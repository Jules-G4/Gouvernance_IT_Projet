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
  it("ont une hauteur d'au moins 36 px à la souris (ANO-RG-02, avant : 24 px), et 44 px au tactile, sans changer l'apparence du texte", () => {
    expect(theme).toMatch(/\.lien-autonome \{[^}]*min-height: var\(--jules-hauteur-bouton-dense\)/);
    expect(theme).toMatch(/\(pointer: coarse\) \{ \.lien-autonome \{ min-height: var\(--jules-cible-tactile\)/);
    expect(theme).not.toMatch(/\.lien-autonome \{[^}]*(color|text-decoration|font)/);
  });
  it.each([
    ["src/app/(app)/collaborateurs/BarreRecherche.tsx", "Pose ta question à Jules"],
    ["src/app/(app)/administration/import/rapports/[id]/AnomaliesClient.tsx", "RAPPORT.traiter"],
    ["src/components/recrutement/KanbanClient.tsx", "Retour aux offres"],
    ["src/components/recrutement/PanneauCandidat.tsx", "Ouvrir le CV ({new URL"],
    ["src/app/(app)/collaborateurs/ListeClient.tsx", "{l.nom}"],
  ])("%s porte la classe sur le lien « %s »", (fichier, texte) => {
    const src = readFileSync(fichier, "utf8");
    const i = src.indexOf(texte);
    expect(i).toBeGreaterThan(0);
    expect(src.slice(Math.max(0, i - 160), i)).toContain("lien-autonome");
  });
});

describe("ANO-PG-03 : poignée de colonne", () => {
  it("a une zone de saisie d'au moins 36 px de large à la souris (ANO-RG-02, avant : 24 px)", () => {
    expect(ui).toMatch(/\.poignee \{[^}]*width: var\(--jules-hauteur-bouton-dense\)/);
    expect(readFileSync("src/app/theme.css", "utf8")).toMatch(/--jules-hauteur-bouton-dense: 36px/);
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

describe("ANO-PG-05 : composants communs dans le panneau candidat et l'onboarding", () => {
  const lire = (f: string) => readFileSync(f, "utf8");
  const panneau = lire("src/components/recrutement/PanneauCandidat.tsx");
  const onboarding = lire("src/components/recrutement/OnboardingClient.tsx");
  it("plus de <dl>, <input> ni type=file natif", () => {
    for (const src of [panneau, onboarding]) {
      expect(src).not.toMatch(/<dl[ >]/);
      expect(src).not.toMatch(/<input[ >]/);
      expect(src).not.toMatch(/type="file"/);
    }
    expect(panneau).toContain("<ChampFichier");
    expect(panneau).toContain("<Definitions");
    expect(onboarding).toContain("<Definitions");
  });
  it("la case de tâche n'a plus de style maison (Choix commun)", () => {
    expect(lire("src/components/recrutement/recrutement.module.css")).not.toMatch(/\.tache input/);
    expect(onboarding).toContain("<Choix");
  });
  it("le choix de fichier est un bouton secondaire commun, champ natif masqué mais au clavier", () => {
    const base = lire("src/components/ui/base.tsx");
    expect(base).toMatch(/export function ChampFichier[\s\S]*s\.bouton, s\.secondaire[\s\S]*type="file" className="sr-only"/);
    expect(lire("src/components/ui/ui.module.css")).toMatch(/\.boutonFichier:has\(input:focus-visible\)/);
  });
});

describe("ANO-PG-06 : bouton dans une bannière", () => {
  it("la couleur héritée de la bannière ne s'applique pas aux liens-boutons", () => {
    expect(ui).toMatch(/\.banniere a:not\(\.bouton\) \{ color: inherit/);
    expect(ui).not.toMatch(/\.banniere a \{ color: inherit/);
  });
});

describe("ANO-PG-07 : dernière colonne figée des entretiens", () => {
  const css = readFileSync("src/components/entretiens/entretiens.module.css", "utf8");
  it("reste opaque mais suit le survol, le focus et les lignes inactives", () => {
    expect(css).toMatch(/\.defilant td:last-child \{[^}]*position: sticky[^}]*background: var\(--jules-blanc\)/);
    expect(css).toMatch(/\.defilant tr:hover td:last-child[^{]*\{ background: var\(--jules-surface-2\)/);
    expect(css).toMatch(/\.defilant tr\[data-inactif="oui"\] td:last-child \{ background: var\(--jules-surface-2\)/);
    expect(css).toMatch(/\.defilant tr\[data-inactif="oui"\]:hover td:last-child \{ background: var\(--jules-inactif-fond\)/);
  });
});

describe("ANO-PG-08 : ménage de tokens et de styles en ligne", () => {
  const { execSync } = require("node:child_process") as typeof import("node:child_process");
  it("plus aucun usage de l'alias texte-3 dans src/", () => {
    const r = execSync("grep -rn 'texte-3' src || true").toString();
    expect(r).toBe("");
  });
  it("la flèche de tri est une icône (refonte graphique R9) : plus de taille de caractère, plus de 0.75em", () => {
    expect(ui).toMatch(/\.fleche \{ display: inline-flex;/);
    expect(ui).not.toMatch(/\.fleche \{[^}]*font-size/);
    expect(ui).not.toMatch(/0\.75em/);
  });
  it("Icone n'a plus de style en ligne ; flex-shrink est dans le thème", () => {
    expect(readFileSync("src/components/ui/Icone.tsx", "utf8")).not.toContain("style=");
    expect(readFileSync("src/app/theme.css", "utf8")).toMatch(/^svg \{ flex-shrink: 0; \}/m);
  });
});

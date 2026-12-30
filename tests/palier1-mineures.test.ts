/** Palier 1, 4 mineures (D-090) : titre de niveau 1 des Entretiens, cible tactile des titres d'offres, onglets qui défilent avec indication. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Palier 1 : mineures corrigées (étape 0)", () => {
  it("la page Entretiens porte un titre de niveau 1", () => {
    expect(readFileSync("src/app/(app)/entretiens/page.tsx", "utf8")).toContain(`<EnTetePage titre="Entretiens et performance" />`);
  });
  it("les titres d'offres sont des liens autonomes (44 px au tactile)", () => {
    expect(readFileSync("src/components/recrutement/OffresClient.tsx", "utf8")).toMatch(/<h2><Link href=\{`\/recrutement\/offres\/\$\{o\.id\}`\} className="lien-autonome">/);
  });
  it("les onglets gardent l'ombre d'indication au bureau ; à 390 px ils passent à la ligne (D-400) avec des marges réduites", () => {
    const css = readFileSync("src/components/ui/ui.module.css", "utf8");
    expect(css).toMatch(/\.onglets \{[^}]*overflow-x: auto[^}]*local[^}]*scroll/s);
    expect(css).toMatch(/@media \(max-width: 480px\) \{ \.onglets \{ gap: var\(--jules-esp-2\) var\(--jules-esp-1\); flex-wrap: wrap; padding-bottom: var\(--jules-esp-2\); overflow: visible; background: none; \} \.onglet \{ padding: 0 var\(--jules-esp-3\); \} \}/);
  });
});

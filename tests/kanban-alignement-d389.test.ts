/**
 * D-389 : les boutons « Trier » (et « À préciser ») des colonnes du Kanban sont dans une rangée d'actions de hauteur fixe, sous le titre : même position et même taille d'une colonne à l'autre.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tsx = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
const css = readFileSync("src/components/recrutement/recrutement.module.css", "utf8");

describe("D-389 alignement des boutons du Kanban", () => {
  it("les boutons « Trier » ne sont plus dans le titre de colonne mais dans la rangée d'actions commune", () => {
    const titre = tsx.slice(tsx.indexOf("<h3><span>{col}</span>"), tsx.indexOf("</h3>", tsx.indexOf("<h3><span>{col}</span>")));
    expect(titre).not.toContain("Trier");
    const rangee = tsx.slice(tsx.indexOf("data-actions-colonne"), tsx.indexOf("{cartes.length === 0 ?"));
    expect(rangee.match(/>Trier<\/Bouton>/g)?.length).toBe(2);
  });
  it("la rangée et le titre ont une hauteur minimale fixe, sans retour à la ligne", () => {
    expect(css).toMatch(/\.actionsColonne \{[^}]*min-height: var\(--jules-cible-tactile\)/);
    const h3 = css.match(/\.colonne h3 \{[^}]*min-height[^}]*\}/)?.[0] ?? "";
    expect(h3).toContain("min-height");
    expect(h3).not.toContain("flex-wrap");
  });
});

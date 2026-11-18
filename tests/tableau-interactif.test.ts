import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableauInteractif } from "@/components/ui/TableauInteractif";

// D-052 point 8 : le tableau commun s'affiche avec choix des colonnes, filtres et pagination.
describe("Tableau interactif (D-052)", () => {
  const colonnes = [{ cle: "a", titre: "A" }, { cle: "b", titre: "B" }, { cle: "c", titre: "" }];
  const lignes = [1, 2, 3].map((i) => ({ cle: String(i), cellules: { a: i, b: `x${i}`, c: "lien" } }));

  it("affiche le choix des colonnes, les filtres, le nombre de lignes et la première page", () => {
    const h = renderToString(createElement(TableauInteractif, { legende: "Essai", colonnes, lignes, parPage: 2 })).replace(/<!-- -->/g, "");
    expect(h).toContain("Colonnes (2/2)"); // la colonne sans titre (actions) n'est pas comptée
    expect(h).toContain("Filtres");
    expect(h).toContain("3 lignes");
    expect(h).toContain("Lignes 1 à 2 sur 3");
    expect(h.match(/<tr/g)?.length).toBe(3); // en-tête + 2 lignes
  });

  it("propose une poignée de redimensionnement au clavier par colonne titrée", () => {
    const h = renderToString(createElement(TableauInteractif, { legende: "Essai", colonnes, lignes }));
    expect(h.match(/Largeur de la colonne/g)?.length).toBe(2);
  });
});

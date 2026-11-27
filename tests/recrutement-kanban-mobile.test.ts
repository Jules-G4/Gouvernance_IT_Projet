/** Lot J : le Kanban reste utilisable au téléphone (colonnes qui s'arrêtent, cibles de 44 px). Règle de style lue dans la feuille. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Kanban sur téléphone", () => {
  const css = readFileSync("src/components/recrutement/recrutement.module.css", "utf8");
  it("une colonne presque pleine largeur, défilement qui s'arrête sur chaque colonne", () => {
    expect(css).toMatch(/@media \(max-width: 639px\)[\s\S]*\.kanban \{ grid-auto-columns: 86vw; scroll-snap-type: x mandatory; \}/);
    expect(css).toMatch(/\.colonne \{ scroll-snap-align: start; \}/);
  });
  it("les boutons et liens de carte font au moins 44 px", () => {
    expect(css).toMatch(/\.carte button, \.carte a \{ min-height: 44px; min-width: 44px; \}/);
  });
});

// D-641 : Kanban multi-entretiens (cartes compactes, rien ne déborde, défilement automatique pendant le glisser)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const kanban = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
const css = readFileSync("src/components/recrutement/recrutement.module.css", "utf8");
describe("D-641 : Kanban avec plusieurs étapes d'entretien", () => {
  it("le nom, le badge d'étape et le bouton « Passer à » sont tronqués dans la carte", () => {
    expect(css).toMatch(/\.carteNomTexte\s*\{[^}]*text-overflow: ellipsis[^}]*white-space: nowrap/);
    expect(css).toMatch(/\.etapeBadge > \*\s*\{[^}]*max-width: 100%/);
    expect(css).toMatch(/\.boutonSuite\s*\{[^}]*min-width: 0/);
  });
  it("« Passer à » et « Intégrer » sont sur la même ligne d'actions pour les colonnes d'entretien", () => {
    expect(kanban).toContain("className={s.actionsCarte}");
    expect(kanban).toContain('aria-label={`Passer à : ${etapes[n]}`}');
  });
  it("le défilement pendant le glisser tourne en continu (requestAnimationFrame) sans dépendre des mouvements de souris", () => {
    expect(kanban).toContain("requestAnimationFrame(boucle)");
    expect(kanban).toContain("useDefilementPendantGlisser(zoneKanban");
  });
});

// Refus d'une demande d'absence (RG-GTA-62, D-116 A) : le champ « commentaire » de la fenêtre de confirmation ne doit plus perdre le focus à chaque lettre.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Fenêtres et panneaux : le focus initial n'est pris qu'à l'ouverture", () => {
  const src = readFileSync("src/components/ui/interactifs.tsx", "utf8");
  const coque = src.slice(src.indexOf("function useCoque"), src.indexOf("export function FenetreConfirmation"));
  it("l'effet ne dépend plus de la fonction de fermeture (recréée à chaque lettre tapée)", () => {
    expect(coque).toMatch(/\}, \[refCoque, refFocus\]\);/);
    expect(coque).not.toMatch(/\[onFermer/);
    expect(coque).toContain("fermer.current()");
  });
  it("Échap ferme toujours la fenêtre et le piège du focus reste en place", () => {
    expect(coque).toContain('e.key === "Escape"');
    expect(coque).toContain('e.key === "Tab"');
    expect(coque).toContain("refFocus.current?.focus()");
  });
});

describe("Refus par le manager : motif et commentaire", () => {
  const src = readFileSync("src/app/(app)/absences/a-valider/AValiderClient.tsx", "utf8");
  it("le commentaire est limité à 255 caractères et le motif « Autre motif » le rend obligatoire", () => {
    expect(src).toContain("commentaire.length > 255");
    expect(src).toContain('motif === "Autre motif" && commentaire.trim() === ""');
  });
  it("le rappel « pas de donnée de santé » est affiché dans le champ", () => {
    expect(src).toContain("M.rappelMaladie");
    expect(src).toContain("ECRAN.refusLecteur");
  });
});

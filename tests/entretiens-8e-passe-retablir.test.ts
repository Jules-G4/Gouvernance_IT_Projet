/** 8e passe (02/01/2027, anomalie 1) : « Rétablir l'affichage » vide la recherche de la page ; masquer une colonne ne la vide pas. Contrôle de structure du composant partagé. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("src/components/ui/TableauInteractif.tsx", "utf8");
const corps = (nom: string) => { const i = src.indexOf(`const ${nom} =`); return src.slice(i, src.indexOf("\n  };", i)); };

describe("TableauInteractif : rappel surRetablir", () => {
  it("est appelé par « Rétablir l'affichage »", () => { expect(corps("retablir")).toContain("surRetablir?.()"); });
  it("n'est pas appelé quand on masque ou affiche une colonne", () => {
    const i = src.indexOf("setMasquees(masquee ?"); expect(src.slice(i - 200, i + 400)).not.toContain("surRetablir");
  });
});

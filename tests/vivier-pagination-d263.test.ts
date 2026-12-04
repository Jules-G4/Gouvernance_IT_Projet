// D-263 : le tableau du Vivier est paginé comme la liste des collaborateurs (25 lignes sur ordinateur, « Afficher 25 de plus » sur téléphone)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const vivier = readFileSync("src/components/recrutement/VivierClient.tsx", "utf8");

describe("D-263 : pagination du Vivier", () => {
  it("le tableau du Vivier reçoit parPage={25} (même composant et même règle que la liste des collaborateurs)", () => {
    expect(vivier).toMatch(/<TableauInteractif[^>]*parPage=\{25\}/);
  });
});

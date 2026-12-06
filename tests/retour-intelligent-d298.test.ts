// D-298 : « Retour » ramène à l'écran précédent de l'application (pile de navigation de l'onglet).
import { describe, expect, it } from "vitest";
import { majPile } from "@/components/ui/RetourIntelligent";

describe("D-298 : pile de navigation", () => {
  it("empile les écrans visités, ignore un rechargement du même écran", () => {
    expect(majPile([], "/recrutement")).toEqual(["/recrutement"]);
    expect(majPile(["/recrutement"], "/recrutement")).toEqual(["/recrutement"]);
    expect(majPile(["/recrutement"], "/recrutement/offres/1")).toEqual(["/recrutement", "/recrutement/offres/1"]);
  });
  it("un retour vers l'avant-dernier écran dépile (pas de boucle A → B → A → B)", () => {
    expect(majPile(["/recrutement?onglet=demandes", "/recrutement/offres/1"], "/recrutement?onglet=demandes")).toEqual(["/recrutement?onglet=demandes"]);
  });
  it("limitée à 30 écrans", () => {
    const longue = Array.from({ length: 30 }, (_, i) => `/p${i}`);
    expect(majPile(longue, "/nouveau")).toHaveLength(30);
  });
});

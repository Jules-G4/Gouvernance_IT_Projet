/** Lot M : filtres enregistrés — seules les valeurs connues passent ; par défaut = publiées. */
import { describe, expect, it } from "vitest";
import { STATUT_PAR_DEFAUT, validerCriteresOffres, validerNomFiltre } from "@/lib/recrutement/filtres-enregistres";

describe("validation d'un filtre enregistré", () => {
  it("un statut connu passe", () => {
    expect(validerCriteresOffres({ statut: "publiee" })).toEqual({ statut: "publiee" });
    expect(validerCriteresOffres({ statut: "tous" })).toEqual({ statut: "tous" });
  });
  it("un statut inconnu, une clé inconnue ou un tableau sont refusés", () => {
    expect(validerCriteresOffres({ statut: "supprimee" })).toBeNull();
    expect(validerCriteresOffres({ statut: "publiee", motDeRecherche: "Léa" })).toBeNull();
    expect(validerCriteresOffres(["publiee"])).toBeNull();
    expect(validerCriteresOffres(null)).toBeNull();
  });
  it("le nom est coupé aux bords, obligatoire, 60 caractères au plus", () => {
    expect(validerNomFiltre("  Mes offres  ")).toBe("Mes offres");
    expect(validerNomFiltre("   ")).toBeNull();
    expect(validerNomFiltre("x".repeat(61))).toBeNull();
  });
  it("à l'ouverture, sans filtre enregistré, on voit les offres publiées", () => {
    expect(STATUT_PAR_DEFAUT).toBe("publiee");
  });
});

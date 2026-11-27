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

import { extraireCriteres, validerCriteres, validerCriteresCandidatures, validerCriteresVivier } from "@/lib/recrutement/filtres-modules";

describe("filtres des autres écrans", () => {
  it("candidatures : étapes et sources connues, dates ISO, tri connu", () => {
    expect(validerCriteresCandidatures({ etapes: ["Nouveau"], sources: ["LinkedIn"], du: "2026-11-01", tri: "nom" })).toEqual({ etapes: ["Nouveau"], sources: ["LinkedIn"], du: "2026-11-01", tri: "nom" });
    expect(validerCriteresCandidatures({ etapes: ["Inconnue"] })).toBeNull();
    expect(validerCriteresCandidatures({ du: "01/11/2026" })).toBeNull();
    expect(validerCriteresCandidatures({ mots: ["Léa"] })).toBeNull();
  });
  it("vivier : étiquettes connues seulement", () => {
    expect(validerCriteresVivier({ etiquettes: ["IT", "CADRE"], tri: "nom" })).toEqual({ etiquettes: ["IT", "CADRE"], tri: "nom" });
    expect(validerCriteresVivier({ etiquettes: ["Pirate"] })).toBeNull();
  });
  it("le texte libre n'est jamais gardé, même saisi", () => {
    expect(extraireCriteres("candidatures", { mots: ["Léa"], etapes: ["Nouveau"], du: "" })).toEqual({ etapes: ["Nouveau"] });
  });
  it("aiguillage par module", () => {
    expect(validerCriteres("offres", { statut: "publiee" })).toEqual({ statut: "publiee" });
    expect(validerCriteres("vivier", { tri: "entree_desc" })).toEqual({ tri: "entree_desc" });
  });
});

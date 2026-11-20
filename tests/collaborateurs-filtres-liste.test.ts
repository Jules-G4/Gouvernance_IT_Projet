// D-099 : filtres de la liste portés par l'adresse, codes simples d'une liste fermée, sans donnée personnelle (RG-TBRH-12, RG-GTA-44)
import { describe, expect, it } from "vitest";
import { adresseListe, etiquetteFiltre, filtreVide, lireFiltreListe } from "@/lib/collaborateurs/filtres-liste";

describe("Filtres de la liste des collaborateurs dans l'adresse", () => {
  it("lit service, contrat et statut valides", () => {
    expect(lireFiltreListe({ service: "RH", statut: "actif" })).toEqual({ service: "RH", statut: "actif" });
    expect(lireFiltreListe({ contrat: "CDI" })).toEqual({ contrat: "CDI" });
  });
  it("ignore sans erreur toute valeur hors liste (nom, identifiant, texte piégé, tableau)", () => {
    expect(lireFiltreListe({ service: "<script>", contrat: "Interim", statut: "tous" })).toEqual({});
    expect(lireFiltreListe({ service: "1004", contrat: ["CDD", "CDI"] })).toEqual({ contrat: "CDD" });
    expect(filtreVide(lireFiltreListe({ x: "y" }))).toBe(true);
  });
  it("bandeau : « service RH · actifs » ; adresse reconstruite dans un ordre fixe", () => {
    expect(etiquetteFiltre({ service: "RH", statut: "actif" })).toBe("service RH · actifs");
    expect(etiquetteFiltre({ contrat: "CDD" })).toBe("contrat CDD");
    expect(adresseListe({ statut: "actif", service: "RH" })).toBe("/collaborateurs?service=RH&statut=actif");
    expect(adresseListe({})).toBe("/collaborateurs");
  });
});

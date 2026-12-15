// D-472 : statut « Réalisée » calculé (demande acceptée + offre pourvue) et bouton « Faire une demande » présent dans l'en-tête.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LIBELLE_STATUT_DEMANDE, statutAffiche } from "@/lib/recrutement/libelles-demandes";

describe("RG-REC-DEM-06 statut affiché d'une demande", () => {
  it("acceptée + offre pourvue = Réalisée", () => {
    expect(statutAffiche({ statut: "acceptee", offreStatut: "pourvue" })).toBe("realisee");
    expect(LIBELLE_STATUT_DEMANDE.realisee).toBe("Réalisée");
  });
  it("les autres cas gardent le statut stocké", () => {
    expect(statutAffiche({ statut: "acceptee", offreStatut: "publiee" })).toBe("acceptee");
    expect(statutAffiche({ statut: "acceptee", offreStatut: null })).toBe("acceptee");
    expect(statutAffiche({ statut: "refusee", offreStatut: "pourvue" })).toBe("refusee");
    expect(statutAffiche({ statut: "en_attente", offreStatut: null })).toBe("en_attente");
  });
});
describe("D-472 écran des demandes", () => {
  const src = readFileSync("src/components/recrutement/DemandesClient.tsx", "utf8");
  it("le bouton « Faire une demande » est dans l'en-tête, pour le manager seulement", () => {
    expect(src).toMatch(/actions=\{!rh \? <LienBouton[^>]*href="\/recrutement\/demandes\/nouvelle">Faire une demande/);
  });
  it("le détail ne plante pas sur une proposition ou un CDD incomplets", () => {
    expect(src).toContain("d.proposition?.questions?.length");
    expect(src).not.toContain("d.proposition.competences.length");
  });
});

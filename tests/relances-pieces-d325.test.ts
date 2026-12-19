// D-325 (RG-ONB-REL-01 à 03) : relances J-7, J-3 et J-1 (D-680) des pièces manquantes
import { describe, expect, it } from "vitest";
import { courrielRelance, elementsManquants, jalonDuJour } from "@/lib/recrutement/relances-regles";

describe("D-325 relances des pièces manquantes", () => {
  it("jalon dû seulement à exactement 7, 3 ou 1 jours de l'arrivée", () => {
    expect(jalonDuJour("2026-12-13", "2026-12-06")).toBe(7);
    expect(jalonDuJour("2026-12-09", "2026-12-06")).toBe(3);
    expect(jalonDuJour("2026-12-07", "2026-12-06")).toBe(1);
    expect(jalonDuJour("2026-12-12", "2026-12-06")).toBeNull();
    expect(jalonDuJour("2026-12-06", "2026-12-06")).toBeNull();
  });
  it("éléments manquants : confirmation des informations puis pièces obligatoires non déposées", () => {
    expect(elementsManquants({ obligatoires: ["identite", "secu", "rib"], presents: ["identite"], infosConfirmees: false })).toEqual(["Confirmation de vos informations", "Justificatif de sécurité sociale", "RIB"]);
    expect(elementsManquants({ obligatoires: ["identite", "secu", "rib"], presents: ["identite", "secu", "rib"], infosConfirmees: true })).toEqual([]);
  });
  it("courriel : tutoiement, liste des manquants, aucune donnée du dossier", () => {
    const m = courrielRelance({ prenom: "Léa", manquants: ["RIB"], jalon: 3, lien: "https://x.test/mon-arrivee" });
    expect(m.corps).toContain("Bonjour Léa,");
    expect(m.corps).toContain("- RIB");
    expect(m.corps).toContain("dans 3 jours");
    expect(m.objet).toContain("un élément");
  });
});

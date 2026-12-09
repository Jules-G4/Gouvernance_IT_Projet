// D-325 (RG-ONB-REL-01 à 03) : relances J-10 et J-5 des pièces manquantes
import { describe, expect, it } from "vitest";
import { courrielRelance, elementsManquants, jalonDuJour } from "@/lib/recrutement/relances-regles";

describe("D-325 relances des pièces manquantes", () => {
  it("jalon dû seulement à exactement 10 ou 5 jours de l'arrivée", () => {
    expect(jalonDuJour("2026-12-16", "2026-12-06")).toBe(10);
    expect(jalonDuJour("2026-12-11", "2026-12-06")).toBe(5);
    expect(jalonDuJour("2026-12-12", "2026-12-06")).toBeNull();
    expect(jalonDuJour("2026-12-06", "2026-12-06")).toBeNull();
  });
  it("éléments manquants : confirmation des informations puis pièces obligatoires non déposées", () => {
    expect(elementsManquants({ obligatoires: ["identite", "secu", "rib"], presents: ["identite"], infosConfirmees: false })).toEqual(["Confirmation de tes informations", "Justificatif de sécurité sociale", "RIB"]);
    expect(elementsManquants({ obligatoires: ["identite", "secu", "rib"], presents: ["identite", "secu", "rib"], infosConfirmees: true })).toEqual([]);
  });
  it("courriel : tutoiement, liste des manquants, aucune donnée du dossier", () => {
    const m = courrielRelance({ prenom: "Léa", manquants: ["RIB"], jalon: 5, lien: "https://x.test/mon-arrivee" });
    expect(m.corps).toContain("Bonjour Léa,");
    expect(m.corps).toContain("- RIB");
    expect(m.corps).toContain("dans 5 jours");
    expect(m.objet).toContain("un élément");
  });
});

// RG-REC-124 (D-291) : suivi d'intégration 30-60-90, calculs purs.
import { describe, expect, it } from "vitest";
import { jalonsIntegration, lireReponsesIntegration, ouvertureQuestionnaire, questionnaireOuvert, QUESTIONS_INTEGRATION } from "@/lib/recrutement/suivi-integration-regles";
import { ligneQuestionnaireIntegration } from "@/lib/accueil-faire-maintenant";

describe("RG-REC-124 : jalons", () => {
  it("échéances J+30, J+60, J+90 depuis l'arrivée", () => {
    expect(jalonsIntegration("2026-11-02", "2026-11-02", null, []).map((j) => [j.id, j.echeance, j.etat])).toEqual([
      ["j30", "2026-12-02", "a_venir"], ["j60", "2027-01-01", "a_venir"], ["j90", "2027-01-31", "a_venir"],
    ]);
  });
  it("J+30 fait quand la personne a répondu (sans auteur affiché) ; J+60 fait avec son auteur ; retard sinon", () => {
    const j = jalonsIntegration("2026-09-01", "2026-12-05", { reponduLe: "2026-10-05T10:00:00Z" }, [{ jalon: "j60", faitLe: "2026-11-01T10:00:00Z", par: "Sophie RH" }]);
    expect(j.map((x) => x.etat)).toEqual(["faite", "faite", "en_retard"]);
    expect(j[0].par).toBeNull();
    expect(j[1].par).toBe("Sophie RH");
  });
  it("ouverture du questionnaire à J+30 pile", () => {
    expect(ouvertureQuestionnaire("2026-11-05")).toBe("2026-12-05");
    expect(questionnaireOuvert("2026-11-05", "2026-12-04")).toBe(false);
    expect(questionnaireOuvert("2026-11-05", "2026-12-05")).toBe(true);
  });
});

describe("RG-REC-124 : réponses", () => {
  it("exactement 5 entiers de 1 à 4", () => {
    expect(QUESTIONS_INTEGRATION).toHaveLength(5);
    expect(lireReponsesIntegration([4, 3, 2, 1, 4])).toEqual([4, 3, 2, 1, 4]);
    expect(lireReponsesIntegration([4, 3, 2, 1])).toBeNull();
    expect(lireReponsesIntegration([4, 3, 2, 1, 5])).toBeNull();
    expect(lireReponsesIntegration([4, 3, 2, 1, 2.5])).toBeNull();
    expect(lireReponsesIntegration("4,3,2,1,4")).toBeNull();
  });
  it("ligne « À faire maintenant » seulement quand le questionnaire est ouvert", () => {
    expect(ligneQuestionnaireIntegration(false)).toBeNull();
    expect(ligneQuestionnaireIntegration(true)).toMatchObject({ lien: { href: "/integration", libelle: "Répondre" } });
  });
});

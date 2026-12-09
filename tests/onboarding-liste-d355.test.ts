// D-355 : filtre de la liste des onboardings (recherche sans accent, statut, lecture sûre de l'URL)
import { describe, expect, it } from "vitest";
import { filtrerOnboardings, lireFiltreOnboarding } from "@/lib/recrutement/onboarding-liste";

const L = [
  { prenom: "Éloïse", nom: "Martin", poste: "Chargée RH", statut: "en_cours" },
  { prenom: "Paul", nom: "Durand", poste: "Développeur", statut: "collaborateur_cree" },
];
describe("liste onboarding (D-355)", () => {
  it("cherche sans accent ni casse, sur nom ou poste", () => {
    expect(filtrerOnboardings(L, { q: "eloise", statut: "" })).toHaveLength(1);
    expect(filtrerOnboardings(L, { q: "DEVELOP", statut: "" })[0].nom).toBe("Durand");
  });
  it("filtre par statut et cumule avec la recherche", () => {
    expect(filtrerOnboardings(L, { q: "", statut: "collaborateur_cree" })).toHaveLength(1);
    expect(filtrerOnboardings(L, { q: "paul", statut: "en_cours" })).toHaveLength(0);
  });
  it("ignore un statut inconnu et borne la recherche", () => {
    expect(lireFiltreOnboarding({ statut: "x", q: " a " })).toEqual({ q: "a", statut: "" });
    expect(lireFiltreOnboarding({ q: "a".repeat(200) }).q).toHaveLength(80);
  });
});

// D-321 (RG-CAR-30 à 33) : suivi de candidature côté candidat
import { describe, expect, it } from "vitest";
import { delaiMoyenReponse, etapeSuivi, fabriquerJetonSuivi, lireJetonSuivi } from "@/lib/carriere/suivi-regles";
import { lienSuivi } from "@/lib/carriere/suivi";

const ID = "3f2b8c1e-5a4d-4e7f-9b6a-1c2d3e4f5a6b";
describe("D-321 suivi de candidature", () => {
  it("le jeton signé se relit ; une signature ou un secret différent est refusé", () => {
    const j = fabriquerJetonSuivi("secret-a", ID);
    expect(lireJetonSuivi("secret-a", j)).toBe(ID);
    expect(lireJetonSuivi("secret-b", j)).toBeNull();
    expect(lireJetonSuivi("secret-a", `${ID}.${"x".repeat(43)}`)).toBeNull();
    expect(lireJetonSuivi("secret-a", `3f2b8c1e-5a4d-4e7f-9b6a-1c2d3e4f5a6c.${j.split(".")[1]}`)).toBeNull();
    expect(lireJetonSuivi("secret-a", undefined)).toBeNull();
    expect(lireJetonSuivi("secret-a", "a.b.c")).toBeNull();
  });
  it("étape en clair : un refus ne révèle ni motif ni colonne interne", () => {
    expect(etapeSuivi("Nouveau").code).toBe("recue");
    const t = etapeSuivi("Refusé");
    expect(t.code).toBe("terminee");
    expect(JSON.stringify(t)).not.toMatch(/Refusé|motif/i);
  });
  it("délai moyen : 5 réponses au moins", () => {
    expect(delaiMoyenReponse([2, 3, 4, 5])).toBeNull();
    expect(delaiMoyenReponse([2, 3, 4, 5, 6])).toBe(4);
  });
  it("lien de suivi : absent sans secret du site", () => {
    expect(lienSuivi(ID, {})).toBeNull();
    expect(lienSuivi(ID, { CARRIERE_SECRET: "s", NEXT_PUBLIC_SITE_URL: "https://exemple.test/" })).toMatch(/^https:\/\/exemple\.test\/carrieres\/suivi\/3f2b/);
  });
});

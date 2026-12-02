// D-204 : questions personnalisées d'une offre (nettoyage de l'éditeur, validation des réponses d'un candidat)
import { describe, expect, it } from "vitest";
import { nettoyerQuestions, validerReponses, type QuestionOffre } from "@/lib/recrutement/questions-offre";

describe("D-204 : éditeur de questions", () => {
  it("lignes vides ignorées, espaces retirés, choix : 2 à 6 réponses", () => {
    expect(nettoyerQuestions([{ libelle: "  ", genre: "texte" }, { libelle: " Mobile ? ", genre: "choix", options: [" Oui ", "", "Non"], obligatoire: true }]))
      .toEqual([{ libelle: "Mobile ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true }]);
    expect(nettoyerQuestions(undefined)).toEqual([]);
  });
  it("refuse les valeurs hors limites", () => {
    expect(nettoyerQuestions(Array.from({ length: 6 }, () => ({ libelle: "Q", genre: "texte" })))).toBeNull();
    expect(nettoyerQuestions([{ libelle: "Q", genre: "choix", options: ["Seule"] }])).toBeNull();
    expect(nettoyerQuestions([{ libelle: "Q", genre: "choix", options: Array.from({ length: 7 }, (_, i) => `o${i}`) }])).toBeNull();
    expect(nettoyerQuestions([{ libelle: "x".repeat(201), genre: "texte" }])).toBeNull();
    expect(nettoyerQuestions([{ libelle: "Q", genre: "libre" }])).toBeNull();
    expect(nettoyerQuestions("pas une liste")).toBeNull();
  });
});

describe("D-204 : réponses d'un candidat", () => {
  const questions: QuestionOffre[] = [
    { rang: 1, libelle: "Mobile ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true },
    { rang: 2, libelle: "Motivation ?", genre: "texte", options: [], obligatoire: false },
  ];
  it("obligatoire manquante, choix hors liste, réponse trop longue", () => {
    expect(validerReponses(questions, {}).erreurs).toEqual({ 1: "Cette question est obligatoire." });
    expect(validerReponses(questions, { "1": "Peut-être" }).erreurs[1]).toMatch(/proposées/);
    expect(validerReponses(questions, { "1": "Oui", "2": "x".repeat(1001) }).erreurs[2]).toMatch(/trop longue/);
  });
  it("réponses valides nettoyées ; les facultatives vides sont retirées ; le contrôle de texte s'applique aux réponses rédigées seulement", () => {
    const ok = validerReponses(questions, { "1": " Oui ", "2": "" });
    expect(ok.erreurs).toEqual({});
    expect(ok.reponses).toEqual({ "1": "Oui" });
    const refus = validerReponses(questions, { "1": "Oui", "2": "=SOMME(A1)" }, (t) => (t.startsWith("=") ? "formule" : null));
    expect(refus.erreurs).toEqual({ 2: "formule" });
    expect(validerReponses(questions, { "1": "Non" }, () => "jamais appelé sur un choix").erreurs).toEqual({});
  });
});

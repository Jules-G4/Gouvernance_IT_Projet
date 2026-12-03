// D-218 : questions de l'offre façon formulaire en ligne : un champ par réponse possible ; choix unique ou choix multiples
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import EditeurQuestions from "@/components/recrutement/EditeurQuestions";
import ReponseChoixMultiple from "@/components/recrutement/ReponseChoixMultiple";
import { nettoyerQuestions, validerReponses, type QuestionOffre } from "@/lib/recrutement/questions-offre";

const Q: QuestionOffre[] = [
  { rang: 1, libelle: "Outils maîtrisés ?", genre: "choix_multiple", options: ["Excel", "SQL", "Power BI"], obligatoire: true },
  { rang: 2, libelle: "Mobilité ?", genre: "choix", options: ["Oui", "Non"], obligatoire: false },
];

describe("D-218 : éditeur", () => {
  it("un champ par réponse possible, ajout et retrait, trois types de réponse", () => {
    const h = renderToString(<EditeurQuestions questions={[{ libelle: "Outils ?", genre: "choix_multiple", options: ["Excel", "SQL", "Power BI"], obligatoire: false }]} onChange={() => {}} />);
    for (const t of ["Réponse libre", "Choix unique", "Choix multiples", "Réponse 1", "Réponse 2", "Réponse 3", "Ajouter une réponse", "Retirer"]) expect(h, t).toContain(t);
    expect(h).not.toContain("une par ligne");
    expect(h.match(/id="question-0-option-/g)?.length).toBe(3);
  });
  it("deux réponses seulement : pas de bouton Retirer par réponse ; six réponses : plus d'ajout", () => {
    const deux = renderToString(<EditeurQuestions questions={[{ libelle: "Q", genre: "choix", options: ["A", "B"], obligatoire: false }]} onChange={() => {}} />);
    expect(deux).not.toContain("Retirer la réponse");
    const six = renderToString(<EditeurQuestions questions={[{ libelle: "Q", genre: "choix", options: ["1", "2", "3", "4", "5", "6"], obligatoire: false }]} onChange={() => {}} />);
    expect(six).not.toContain("Ajouter une réponse");
  });
  it("réponse libre : aucun champ de réponse possible", () => {
    const h = renderToString(<EditeurQuestions questions={[{ libelle: "Q", genre: "texte", options: [], obligatoire: false }]} onChange={() => {}} />);
    expect(h).not.toContain("Ajouter une réponse");
  });
});

describe("D-218 : règles", () => {
  it("nettoyage : choix multiples accepté, doublons, saut de ligne ou moins de 2 réponses refusés", () => {
    expect(nettoyerQuestions([{ libelle: "Q", genre: "choix_multiple", options: ["A", "B"], obligatoire: false }])).toEqual([{ libelle: "Q", genre: "choix_multiple", options: ["A", "B"], obligatoire: false }]);
    expect(nettoyerQuestions([{ libelle: "Q", genre: "choix_multiple", options: ["A", "A"] }])).toBeNull();
    expect(nettoyerQuestions([{ libelle: "Q", genre: "choix", options: ["A\nB", "C"] }])).toBeNull();
    expect(nettoyerQuestions([{ libelle: "Q", genre: "choix_multiple", options: ["A"] }])).toBeNull();
  });
  it("réponses : plusieurs choix valides remis dans l'ordre de l'offre ; hors liste, doublon ou vide obligatoire refusés", () => {
    expect(validerReponses(Q, { "1": "Power BI\nExcel" }).reponses["1"]).toBe("Excel\nPower BI");
    expect(validerReponses(Q, { "1": "Excel\nPython" }).erreurs[1]).toBeTruthy();
    expect(validerReponses(Q, { "1": "Excel\nExcel" }).erreurs[1]).toBeTruthy();
    expect(validerReponses(Q, { "1": "" }).erreurs[1]).toBe("Cette question est obligatoire.");
    expect(validerReponses(Q, { "1": "SQL", "2": "Oui" })).toEqual({ erreurs: {}, reponses: { "1": "SQL", "2": "Oui" } });
  });
  it("côté candidat : une case par réponse possible", () => {
    const h = renderToString(<ReponseChoixMultiple id="q" libelle="Outils ?" obligatoire options={["Excel", "SQL"]} valeur={"Excel"} onChange={() => {}} />);
    expect(h.match(/type="checkbox"/g)?.length).toBe(2);
    expect(h).toContain("plusieurs réponses");
  });
});

describe("D-218 : base", () => {
  const sql = readFileSync("supabase/migrations/20261203000018_questions_choix_multiple.sql", "utf8");
  it("genre accepté, réponses revérifiées en base, migration listée", () => {
    for (const t of ["'choix','choix_multiple','texte'", "string_to_array(r, chr(10))", "count(distinct x)", "to service_role"]) expect(sql).toContain(t);
    expect(readFileSync("supabase/controle-migrations.sql", "utf8")).toContain("20261203000018_questions_choix_multiple");
  });
});

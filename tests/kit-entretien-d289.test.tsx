// RG-REC-123 (D-289) : kit d'entretien : questions par compétence, avis Oui / Non des évaluateurs.
import { describe, expect, it } from "vitest";
import { questionsKit, estAvis } from "@/lib/recrutement/kit-entretien";
import { syntheseAvis } from "@/lib/recrutement/avis-regles";

describe("RG-REC-123 : questions suggérées", () => {
  it("deux questions par compétence, dont une comportementale qui cite la compétence ; préfixe « Compétence : » retiré", () => {
    const q = questionsKit("Compétence : Gestion de projet");
    expect(q).toHaveLength(2);
    expect(q[0]).toContain("« Gestion de projet »");
    expect(q[1]).toMatch(/projet qui a dérapé/);
  });
  it("famille repérée sans tenir compte des accents ni de la casse ; sinon question générique", () => {
    expect(questionsKit("Négociation")[1]).toMatch(/client ou d'un interlocuteur/);
    expect(questionsKit("Management d'équipe")[1]).toMatch(/recadrer/);
    expect(questionsKit("Soudure TIG")[1]).toMatch(/difficulté.*« Soudure TIG »/);
    expect(questionsKit("  ")).toEqual([]);
  });
  it("jamais de chiffre ni de score dans les questions (RG-REC-27)", () => {
    for (const c of ["Excel", "Paie", "Anglais", "Vente"]) for (const q of questionsKit(c)) expect(q).not.toMatch(/\d|score|note/i);
  });
});

describe("RG-REC-123 : avis des évaluateurs", () => {
  it("seuls « oui » et « non » sont des avis", () => {
    expect(estAvis("oui")).toBe(true); expect(estAvis("non")).toBe(true); expect(estAvis("")).toBe(false); expect(estAvis("peut-etre")).toBe(false);
  });
  it("comptés sur les grilles terminées seulement, et rattachés à chaque entretien", () => {
    const g = (id: string, terminee: boolean, recommandation: string | null) => ({ entretienId: id, debut: `2026-12-0${id}`, terminee, criteres: [], synthese: null, recommandation });
    const r = syntheseAvis([g("1", true, "oui"), g("2", true, "non"), g("3", true, "oui"), g("4", false, "non"), g("5", true, null)])!;
    expect(r.recommandations).toEqual({ oui: 2, non: 1 });
    expect(r.avis.map((x) => x.recommandation)).toEqual(["oui", "non", "oui", null]);
  });
});

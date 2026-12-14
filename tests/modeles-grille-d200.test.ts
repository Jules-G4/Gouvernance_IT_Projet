// D-200 : choix du modèle de grille (contrat de l'offre, sinon favori), composition des critères, nettoyage de la saisie
import { describe, expect, it } from "vitest";
import { critereDepuisModele, modelePropose, type ModeleGrille } from "@/lib/recrutement/modeles-grille-regles";
import { nettoyerModele } from "@/lib/recrutement/modeles-grille";

const modeles: ModeleGrille[] = [
  { id: "1", nom: "Général", typeContrat: null, questions: ["Q1", "Q2"], favori: true },
  { id: "2", nom: "Alternance", typeContrat: "Alternance", questions: ["A1"], favori: false },
  { id: "3", nom: "CDI", typeContrat: "CDI", questions: ["C1"], favori: false },
];

describe("D-200 : modèle proposé", () => {
  it("une offre d'alternance reçoit la grille alternance, même si ce n'est pas le favori", () => {
    expect(modelePropose(modeles, "Alternance")?.id).toBe("2");
    expect(modelePropose(modeles, "CDI")?.id).toBe("3");
  });
  it("un contrat sans modèle dédié reçoit le favori ; sans favori, le premier ; sans modèle, rien", () => {
    expect(modelePropose(modeles, "Freelance")?.id).toBe("1");
    expect(modelePropose(modeles, null)?.id).toBe("1");
    expect(modelePropose(modeles.map((m) => ({ ...m, favori: false })), "Stage")?.id).toBe("1");
    expect(modelePropose([], "CDI")).toBeNull();
  });
});

describe("D-200 : critères de la grille", () => {
  it("questions du modèle (réponse libre) puis compétences de l'offre (appréciation seule), 12 critères au plus", () => {
    const c = critereDepuisModele(["Q1", "Q2"], ["SIRH", "Paie", " "]);
    expect(c.map((x) => [x.type, x.libelle])).toEqual([["question", "Q1"], ["question", "Q2"], ["question", "Négociation de salaire"], ["competence", "Compétence : SIRH"], ["competence", "Compétence : Paie"]]);
    const beaucoup = critereDepuisModele(Array.from({ length: 8 }, (_, i) => `Q${i}`), ["a", "b", "c", "d", "e", "f"]);
    expect(beaucoup).toHaveLength(12);
  });
  it("changer de modèle garde les réponses d'une question identique", () => {
    const avant = critereDepuisModele(["Q1", "Q2"], ["SIRH"]);
    avant[0].note = "Ma réponse"; avant[3].appreciation = "satisfaisant";
    const apres = critereDepuisModele(["Q2", "Q1", "Q3"], ["SIRH"], avant);
    expect(apres.find((x) => x.libelle === "Q1")?.note).toBe("Ma réponse");
    expect(apres.find((x) => x.libelle === "Compétence : SIRH")?.appreciation).toBe("satisfaisant");
    expect(apres.find((x) => x.libelle === "Q3")?.note).toBe("");
  });
});

describe("D-200 : saisie d'un modèle", () => {
  it("nettoie les espaces, retire les questions vides, refuse les valeurs hors limites", () => {
    expect(nettoyerModele({ nom: " Test ", typeContrat: "", questions: [" a ", "", "b"], favori: true })).toEqual({ nom: "Test", typeContrat: null, questions: ["a", "b"], favori: true });
    expect(nettoyerModele({ nom: "", questions: ["a"] })).toBeNull();
    expect(nettoyerModele({ nom: "x", questions: [] })).toBeNull();
    expect(nettoyerModele({ nom: "x", questions: ["a"], typeContrat: "Bénévolat" })).toBeNull();
    expect(nettoyerModele({ nom: "x", questions: ["y".repeat(101)] })).toBeNull();
    expect(nettoyerModele({ nom: "x", questions: Array.from({ length: 9 }, () => "a") })).toBeNull();
    expect(nettoyerModele("pas un objet")).toBeNull();
  });
});

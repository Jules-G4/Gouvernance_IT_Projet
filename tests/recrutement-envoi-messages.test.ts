/** Lot L (envoi réel) : deux verrous, textes sans donnée interne. Aucun appel réseau. */
import { describe, expect, it } from "vitest";
import { envoiActif, envoyerMessagesEnAttente, sujetEtTexte } from "@/lib/recrutement/envoi-messages";
import { validerQuestions } from "@/lib/recrutement/preselection";

describe("verrous d'envoi", () => {
  it("sans l'interrupteur « oui », rien ne part même avec une clé", () => {
    expect(envoiActif({ RESEND_API_KEY: "k" })).toBe(false);
    expect(envoiActif({ ENVOI_CANDIDATS_ACTIF: "oui" })).toBe(false);
    expect(envoiActif({ ENVOI_CANDIDATS_ACTIF: "oui", RESEND_API_KEY: "k" })).toBe(true);
  });
  it("sans verrous, l'envoi renvoie « inactif » et ne touche à rien", async () => {
    expect(await envoyerMessagesEnAttente({})).toEqual({ envoyes: 0, echecs: 0, inactif: true });
  });
});

describe("textes", () => {
  it("l'accusé reprend le prénom et le poste, rien d'autre", () => {
    const m = sujetEtTexte("accuse", { prenom: "Léa", nom: "Dupont", poste: "Chargée de paie" });
    expect(m.texte).toContain("Bonjour Léa,");
    expect(m.texte).toContain("Chargée de paie");
    expect(m.texte).not.toContain("Dupont");
  });
  it("le refus n'embarque aucune note ni motif interne", () => {
    const m = sujetEtTexte("refus", { prenom: "Léa", nom: "Dupont", poste: "Chargée de paie" });
    expect(m.texte).not.toMatch(/motif|note|commentaire|score|vivier/i);
  });
});

describe("validation des questions", () => {
  it("une liste correcte passe, les libellés sont coupés", () => {
    expect(validerQuestions([{ libelle: "  Disponible ? ", eliminatoire: true }, { libelle: "Mobile ?" }])).toEqual([
      { libelle: "Disponible ?", eliminatoire: true }, { libelle: "Mobile ?", eliminatoire: false },
    ]);
  });
  it("plus de 10 questions, un libellé vide ou trop long sont refusés", () => {
    expect(validerQuestions(Array.from({ length: 11 }, (_, i) => ({ libelle: `Q${i}` })))).toBeNull();
    expect(validerQuestions([{ libelle: " " }])).toBeNull();
    expect(validerQuestions([{ libelle: "x".repeat(201) }])).toBeNull();
    expect(validerQuestions("pas une liste")).toBeNull();
  });
});

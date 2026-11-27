/** Modèles de proposition et de convocation (lot I) : texte pur, aucune donnée interne. */
import { describe, expect, it } from "vitest";
import { modeleConvocation, modeleProposition } from "@/lib/recrutement/modeles-proposition";

describe("proposition d'embauche", () => {
  it("reprend le prénom, le nom et le poste ; les conditions restent à compléter", () => {
    const m = modeleProposition({ prenom: "  Léa ", nom: "Dupont", poste: "Chargée de paie" });
    expect(m.texte).toContain("Bonjour Léa Dupont,");
    expect(m.texte).toContain("le poste de Chargée de paie");
    expect(m.texte).toContain("[à compléter]");
  });
  it("ne contient jamais de note, de motif, de commentaire ni d'autre candidature", () => {
    const m = modeleProposition({ prenom: "A", nom: "B", poste: "P" });
    expect(m.texte).not.toMatch(/note|motif|commentaire|score|vivier|candidature(s)? (chez|ailleurs)/i);
  });
});

describe("convocation à un entretien", () => {
  it("donne la date, l'heure, la durée et la modalité", () => {
    const m = modeleConvocation({ prenom: "Léa", nom: "Dupont", poste: "Chargée de paie", date: "15/12/2026", heure: "10:00", duree: 45, type: "Visio" });
    expect(m.texte).toContain("Date : 15/12/2026");
    expect(m.texte).toContain("Heure : 10:00");
    expect(m.texte).toContain("Durée prévue : 45 minutes");
    expect(m.texte).toContain("en visioconférence");
  });
  it("une modalité inconnue reste à compléter plutôt que devinée", () => {
    expect(modeleConvocation({ prenom: "L", nom: "D", poste: "P", date: "d", heure: "h", duree: 15, type: "Autre" }).texte).toContain("[modalité à compléter]");
  });
  it("l'identifiant du modèle change avec la date et l'heure", () => {
    const a = modeleConvocation({ prenom: "L", nom: "D", poste: "P", date: "15/12/2026", heure: "10:00", duree: 45, type: "Visio" });
    const b = modeleConvocation({ prenom: "L", nom: "D", poste: "P", date: "16/12/2026", heure: "10:00", duree: 45, type: "Visio" });
    expect(a.id).not.toBe(b.id);
  });
});

// D-323 (RG-REC-LEC-01 à 03) : lecture rapide d'une fiche, sans IA générative
import { describe, expect, it } from "vitest";
import { lectureRapide } from "@/lib/recrutement/lecture-rapide-regles";

const base = { source: "LinkedIn", dateCandidature: "2026-12-01", jour: "2026-12-06", correspondance: { pourcentage: 50, couvertes: ["SQL", "Excel"], manquantes: ["Paie", "SIRH"], demandees: 4 }, nbCriteresNonRemplis: 0, nbEntretiensRealises: 0, nbDocuments: 0, cvPresent: true };
describe("D-323 lecture rapide", () => {
  it("assemble des phrases factuelles tirées de la fiche", () => {
    const l = lectureRapide(base);
    expect(l[0]).toBe("Candidature reçue il y a 5 jours, source : LinkedIn.");
    expect(l[1]).toContain("2 compétences sur 4 demandées retrouvées (SQL, Excel)");
    expect(l[2]).toBe("Non retrouvées : Paie, SIRH.");
    expect(l).toContain("Aucun entretien réalisé pour l'instant.");
    expect(l).toContain("Pièces jointes : CV.");
  });
  it("signale les critères indispensables et les entretiens, abrège les longues listes", () => {
    const l = lectureRapide({ ...base, nbCriteresNonRemplis: 2, nbEntretiensRealises: 1, nbDocuments: 2, correspondance: { pourcentage: 10, couvertes: [], manquantes: ["a", "b", "c", "d", "e", "f"], demandees: 6 } });
    expect(l.join(" ")).toContain("2 critères indispensables non remplis");
    expect(l.join(" ")).toContain("1 entretien réalisé");
    expect(l.join(" ")).toContain("a, b, c, d et 2 autres");
    expect(l.join(" ")).toContain("CV, 2 documents complémentaires");
  });
  it("correspondance non calculable : le dit sans inventer", () => {
    expect(lectureRapide({ ...base, correspondance: { pourcentage: null, couvertes: [], manquantes: [], demandees: 0 }, cvPresent: false }).join(" ")).toContain("non calculable");
  });
});

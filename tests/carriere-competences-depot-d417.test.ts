// D-417, RG-CAR-22 : compétences confirmées par le candidat au dépôt, relues côté serveur.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { libelleCompetenceValide, lireCompetencesConfirmees, MAX_COMPETENCES_DEPOT } from "@/lib/carriere/competences-depot";
import { extraireTextePdf } from "@/lib/cv/extraction-pdf";
import { detecterCompetences } from "@/lib/cv/competences-cv";

describe("RG-CAR-22 : assainissement de la liste confirmée", () => {
  it("garde les libellés valides, sans doublon (casse et accents ignorés)", () => {
    expect(lireCompetencesConfirmees(JSON.stringify(["Excel", "excel", "Power BI", "C++", "Gestion de la paie"]))).toEqual(["Excel", "Power BI", "C++", "Gestion de la paie"]);
  });
  it("refuse formules, caractères inattendus, libellés trop courts ou trop longs", () => {
    expect(lireCompetencesConfirmees(JSON.stringify(["=SUM(A1)", "<script>", "x", "a".repeat(41), "+33 6", "@pirate", "Excel"]))).toEqual(["Excel"]);
  });
  it("refuse un mot sensible (santé)", () => {
    expect(libelleCompetenceValide("Arrêt maladie")).toBeNull();
    expect(libelleCompetenceValide("Paie")).toBe("Paie");
  });
  it("40 compétences au plus ; liste vide = confirmée vide ; champ absent ou illisible = null (analyse serveur)", () => {
    const beaucoup = Array.from({ length: 60 }, (_, i) => `Compétence ${i}`);
    expect(lireCompetencesConfirmees(JSON.stringify(beaucoup))?.length).toBe(MAX_COMPETENCES_DEPOT);
    expect(lireCompetencesConfirmees("[]")).toEqual([]);
    expect(lireCompetencesConfirmees(null)).toBeNull();
    expect(lireCompetencesConfirmees("")).toBeNull();
    expect(lireCompetencesConfirmees("pas du json")).toBeNull();
    expect(lireCompetencesConfirmees('{"a":1}')).toBeNull();
  });
});

describe("RG-CAR-22 : ce que le navigateur propose", () => {
  it("un vrai PDF donne des compétences que le candidat peut ensuite retirer", async () => {
    const t = await extraireTextePdf(new Uint8Array(readFileSync("tests/fixtures/cv/cv-reportlab-ttf.pdf")));
    const trouvees = detecterCompetences(t, ["Excel"]);
    expect(trouvees).toEqual(expect.arrayContaining(["Excel", "SIRH"]));
    const apresRetrait = lireCompetencesConfirmees(JSON.stringify(trouvees.filter((c) => c !== "SIRH")));
    expect(apresRetrait).not.toContain("SIRH");
    expect(apresRetrait).toContain("Excel");
  });
});

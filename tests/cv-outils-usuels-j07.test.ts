// J07 (recette 15/12/2026) : SQL et Power BI présents dans un CV texte doivent être repérés (D-185, méthode : libellé en mot entier, sans casse ni accents).
import { describe, expect, it } from "vitest";
import { detecterCompetences } from "@/lib/cv/competences-cv";

describe("J07 : outils usuels repérés dans un CV", () => {
  const cv = "Compétences : Excel, SQL, Python, Power BI et analyse de données. PostgreSQL en option.";
  it("repère SQL et Power BI en plus du référentiel", () => {
    const r = detecterCompetences(cv);
    expect(r).toEqual(expect.arrayContaining(["Excel", "SQL", "Python", "Power BI", "Analyse de données"]));
  });
  it("SQL n'est pas repéré à l'intérieur de PostgreSQL", () => {
    expect(detecterCompetences("Administration PostgreSQL")).not.toContain("SQL");
  });
  it("rien d'inventé : un texte sans outil ne donne rien", () => {
    expect(detecterCompetences("Passionnée de randonnée")).toEqual([]);
  });
});

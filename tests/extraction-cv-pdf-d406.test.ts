// D-406, RG-REC-80 à 83 : extraction du texte de vrais PDF (Chromium, LibreOffice) et états de l'analyse.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { extraireTextePdf } from "@/lib/cv/extraction-pdf";
import { detecterCompetences } from "@/lib/cv/competences-cv";
import { messageAnalyseCv, statutAnalyse } from "@/lib/recrutement/analyse-cv-regles";

const lire = (f: string) => new Uint8Array(readFileSync(`tests/fixtures/cv/${f}`));
const OFFRE = ["Excel", "SIRH", "Paie", "Python"];

describe("RG-REC-80 : PDF réels", () => {
  it.each(["cv-chromium.pdf", "cv-libreoffice.pdf"])("%s : texte lisible et compétences reconnues", async (f) => {
    const t = await extraireTextePdf(lire(f));
    expect(t).toContain("Léa DUPONT");
    expect(detecterCompetences(t, OFFRE)).toEqual(expect.arrayContaining(["Excel", "SIRH", "Paie", "Python"]));
  });
  // D-416 : PDF générés par ReportLab (filtres [/ASCII85Decode /FlateDecode]), CV de test « illisibles » en production avant correction
  it.each(["cv-reportlab-ascii85.pdf", "cv-reportlab-ttf.pdf"])("%s : filtres chaînés ASCII85 + Flate lus", async (f) => {
    const t = await extraireTextePdf(lire(f));
    expect(t).toContain("Noé DUPONT");
    expect(detecterCompetences(t, OFFRE)).toEqual(expect.arrayContaining(["Excel", "SIRH", "Paie", "Python"]));
  });
  it("PDF sans texte ou fichier non PDF : texte vide, sans exception", async () => {
    expect(await extraireTextePdf(new TextEncoder().encode("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF"))).toBe("");
    expect(await extraireTextePdf(new TextEncoder().encode("pas un pdf"))).toBe("");
  });
});

describe("RG-REC-81 : états de l'analyse", () => {
  it("texte vide = illisible ; texte sans compétence = aucune ; sinon lu", () => {
    expect(statutAnalyse("", [])).toBe("illisible");
    expect(statutAnalyse("   \n ", [])).toBe("illisible");
    expect(statutAnalyse("Jardinage et cuisine, passionnée de randonnée.", [])).toBe("aucune");
    expect(statutAnalyse("Compétences : Excel et SIRH au quotidien.", ["Excel", "SIRH"])).toBe("lu");
  });
  it("messages distincts, aucun pour un CV lu ou sans PDF", () => {
    const t = (["attente", "illisible", "aucune"] as const).map((e) => messageAnalyseCv(e)!.texte);
    expect(new Set(t).size).toBe(3);
    expect(t[1]).toMatch(/Extraction impossible/);
    expect(messageAnalyseCv("lu")).toBeNull();
    expect(messageAnalyseCv("sans_pdf")).toBeNull();
  });
});

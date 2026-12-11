// D-314 (idée 20) : synthèse CODIR en PDF, agrégats seulement (RG-STA-06)
import { describe, expect, it } from "vitest";
import { genererPdfCodir } from "@/lib/recrutement/pdf-codir";
import type { StatistiquesVue } from "@/lib/recrutement/statistiques";

const stats = {
  calculeesLe: "2026-12-06T10:00:00Z", offresActives: 3,
  cles: { candidatures: 40, recrutements: 4, delaiMoyen: 31.5, tauxGlobal: 10 },
  precedent: { du: "2026-01-01", au: "2026-06-30", cles: { candidatures: 30, recrutements: 3, delaiMoyen: 35, tauxGlobal: 10 }, variations: { candidatures: 33.3, recrutements: 33.3, delaiMoyen: -10, tauxGlobal: 0 } },
  goulots: { lignes: [], principal: { etape: "Entretien", dureeMoyenne: 8.2, sorties: 7, enCours: 2, ancienneteMoyenne: 3, tauxSuivante: 50 } },
  taux: [{ de: "Nouveau", vers: "Présélectionné", pourcent: 60, depart: 40, arrivee: 24 }],
  qualite: { recrues: 4, eligibles90: 2, restes90: 2, taux90: 100, questionnaires: 2, satisfaction: 4.5, parQuestion: [], parSource: [] },
  cout: { moyen: 1200, offresComptees: 2, offresSansCout: 1 },
  sources: { total: 40, lignes: [{ source: "LinkedIn", nombre: 20, pourcent: 50 }] },
  delaiSources: { lignes: [{ source: "LinkedIn", moyenne: 30, recrues: 5 }], insuffisantes: 0 },
  filtre: { services: [], offres: [], statuts: [], du: "2026-07-01", au: "2026-12-06" },
} as unknown as StatistiquesVue;

describe("D-314 PDF CODIR", () => {
  it("produit un PDF une page avec les chiffres clés et sans donnée nominative", () => {
    const pdf = genererPdfCodir(stats, new Date("2026-12-06T10:00:00Z"));
    const t = new TextDecoder("latin1").decode(pdf);
    expect(t.startsWith("%PDF-1.4")).toBe(true);
    expect(t).toContain("Synth");
    expect(t).toContain("Entretien");
    expect(t).toContain("+33,3 %");
    expect(t).not.toMatch(/@/);
  });
  it("D-406 : toutes les sources comptent (reste regroupé en « Autres sources ») et le total est écrit", () => {
    const lignes = [["LinkedIn", 20], ["Indeed", 8], ["Cooptation", 4], ["Site carrière", 4], ["APEC", 2], ["Forum", 1], ["Interne", 1]].map(([source, nombre]) => ({ source: source as string, nombre: nombre as number, pourcent: (nombre as number) * 2.5 }));
    const pdf = new TextDecoder("latin1").decode(genererPdfCodir({ ...stats, sources: { total: 40, lignes } } as StatistiquesVue, new Date("2026-12-06T10:00:00Z")));
    expect(pdf).toMatch(/Autres sources \\\(2\\\) : 2 candidature/);
    expect(pdf).toContain("Total : 40 candidature");
  });
  it("tolère l'absence de période précédente et de données", () => {
    const vide = { ...stats, precedent: undefined, goulots: { lignes: [], principal: null }, taux: [], sources: { total: 0, lignes: [] }, cout: { moyen: null, offresComptees: 0, offresSansCout: 0 }, qualite: { ...stats.qualite, eligibles90: 0, satisfaction: null } } as StatistiquesVue;
    expect(() => genererPdfCodir(vide, new Date())).not.toThrow();
  });
});

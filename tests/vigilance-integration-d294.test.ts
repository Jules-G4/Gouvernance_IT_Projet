// RG-REC-127 (D-294) : vigilance d'intégration, raisons explicables, sans score.
import { describe, expect, it } from "vitest";
import { finFenetreVigilance, vigilanceIntegration } from "@/lib/recrutement/vigilance-regles";

const base = { arrivee: "2026-09-01", dateRef: "2026-10-20", finEssai: null, interne: false, reponses: null, j60Fait: false };

describe("RG-REC-127 : vigilance d'intégration", () => {
  it("questionnaire sans réponse 15 jours après son ouverture (J+45)", () => {
    expect(vigilanceIntegration({ ...base, dateRef: "2026-10-16" })).toEqual([]);
    expect(vigilanceIntegration({ ...base, dateRef: "2026-10-17" })).toEqual(["Questionnaire J+30 toujours sans réponse, 15 jours après son ouverture"]);
  });
  it("candidat interne : pas de questionnaire, donc pas de signal de non-réponse", () => {
    expect(vigilanceIntegration({ ...base, interne: true })).toEqual([]);
  });
  it("« Pas du tout d'accord » cité avec la phrase ; 3 réponses défavorables signalées", () => {
    const r = vigilanceIntegration({ ...base, reponses: [1, 2, 2, 4, 4] });
    expect(r).toHaveLength(2);
    expect(r[0]).toContain("Pas du tout d'accord");
    expect(r[1]).toBe("Questionnaire J+30 : 3 réponses défavorables sur 5");
    expect(vigilanceIntegration({ ...base, reponses: [3, 2, 2, 4, 4] })).toEqual([]);
  });
  it("point J+60 non fait après J+60", () => {
    expect(vigilanceIntegration({ ...base, dateRef: "2026-11-01", reponses: [4, 4, 4, 4, 4] })).toEqual(["Point à mi-parcours (J+60) pas encore fait"]);
    expect(vigilanceIntegration({ ...base, dateRef: "2026-11-01", reponses: [4, 4, 4, 4, 4], j60Fait: true })).toEqual([]);
  });
  it("fenêtre : jusqu'à J+90 ou la fin de période d'essai si plus tardive ; rien avant l'arrivée", () => {
    expect(finFenetreVigilance("2026-09-01", null)).toBe("2026-11-30");
    expect(finFenetreVigilance("2026-09-01", "2026-12-31")).toBe("2026-12-31");
    expect(vigilanceIntegration({ ...base, dateRef: "2026-12-01" })).toEqual([]);
    expect(vigilanceIntegration({ ...base, dateRef: "2026-12-01", finEssai: "2026-12-31" })).toHaveLength(2);
    expect(vigilanceIntegration({ ...base, dateRef: "2026-08-31" })).toEqual([]);
  });
});

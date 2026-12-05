// RG-REC-125 (D-292) : qualité du recrutement, calcul pur.
import { describe, expect, it } from "vitest";
import { qualiteRecrutement, resteA90, SEUIL_QUESTIONNAIRES } from "@/lib/recrutement/qualite-regles";

const r = (source: string, arrivee: string, finContrat: string | null = null, reponses: number[] | null = null) => ({ source, arrivee, finContrat, reponses });

describe("RG-REC-125 : rétention à 90 jours", () => {
  it("seules les recrues arrivées depuis 90 jours comptent ; un départ avant J+90 n'est pas « en poste »", () => {
    const q = qualiteRecrutement([r("LinkedIn", "2026-08-01"), r("LinkedIn", "2026-08-01", "2026-09-15"), r("Site carrière", "2026-11-20")], "2026-12-05");
    expect(q).toMatchObject({ recrues: 3, eligibles90: 2, restes90: 1, taux90: 50 });
    expect(q.parSource).toEqual([{ source: "LinkedIn", recrues: 2, eligibles90: 2, restes90: 1 }, { source: "Site carrière", recrues: 1, eligibles90: 0, restes90: 0 }]);
  });
  it("fin de contrat le jour J+90 ou après : en poste", () => {
    expect(resteA90(r("x", "2026-08-01", "2026-10-30"))).toBe(true);
    expect(resteA90(r("x", "2026-08-01", "2026-10-29"))).toBe(false);
  });
  it("aucune recrue éligible : taux absent (jamais 0 %)", () => {
    expect(qualiteRecrutement([r("x", "2026-12-01")], "2026-12-05").taux90).toBeNull();
  });
});

describe("RG-REC-125 : satisfaction d'intégration", () => {
  it(`masquée sous ${SEUIL_QUESTIONNAIRES} questionnaires (anonymat)`, () => {
    const q = qualiteRecrutement([1, 2, 3, 4].map(() => r("x", "2026-08-01", null, [4, 4, 4, 4, 4])), "2026-12-05");
    expect(q.questionnaires).toBe(4);
    expect(q.satisfaction).toBeNull();
    expect(q.parQuestion.every((p) => p === null)).toBe(true);
  });
  it("part des réponses 3 et 4, globale et par question", () => {
    const rep = [[4, 4, 1, 3, 4], [3, 2, 2, 3, 4], [4, 4, 1, 3, 4], [3, 3, 2, 4, 4], [4, 4, 1, 3, 2]];
    const q = qualiteRecrutement(rep.map((x) => r("x", "2026-08-01", null, x)), "2026-12-05");
    expect(q.parQuestion).toEqual([100, 80, 0, 100, 80]);
    expect(q.satisfaction).toBe(72);
  });
});

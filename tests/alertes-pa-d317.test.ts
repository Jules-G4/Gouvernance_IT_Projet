// D-317 (RG-STA-07, 08) : seuils d'alerte People analytics
import { describe, expect, it } from "vitest";
import { alertesPeopleAnalytics } from "@/lib/recrutement/alertes-pa-regles";

const base = {
  cles: { candidatures: 40, recrutements: 4, delaiMoyen: 30, tauxGlobal: 10 },
  goulots: { lignes: [], principal: null },
  qualite: { recrues: 6, eligibles90: 6, restes90: 6, taux90: 100, questionnaires: 6, satisfaction: 4.5, parQuestion: [], parSource: [] },
  precedent: undefined,
} as unknown as Parameters<typeof alertesPeopleAnalytics>[0];

describe("D-317 alertes People analytics", () => {
  it("aucune alerte quand tout va bien", () => expect(alertesPeopleAnalytics(base)).toEqual([]));
  it("délai long et étape lente, avec explication", () => {
    const a = alertesPeopleAnalytics({ ...base, cles: { ...base.cles, delaiMoyen: 52 }, goulots: { lignes: [], principal: { etape: "Entretien", dureeMoyenne: 12, sorties: 8, enCours: 1, ancienneteMoyenne: 2, tauxSuivante: null } } } as never);
    expect(a.map((x) => x.id)).toEqual(["delai", "goulot"]);
    expect(a[0].explication).toContain("45 jours");
  });
  it("maintien et satisfaction : pas d'alerte sous 5 personnes", () => {
    const peu = { ...base, qualite: { ...base.qualite, eligibles90: 3, taux90: 50, questionnaires: 2, satisfaction: 2 } } as never;
    expect(alertesPeopleAnalytics(peu)).toEqual([]);
    const assez = { ...base, qualite: { ...base.qualite, eligibles90: 6, taux90: 66.7, questionnaires: 6, satisfaction: 3 } } as never;
    expect(alertesPeopleAnalytics(assez).map((x) => x.id)).toEqual(["maintien", "satisfaction"]);
  });
  it("baisse de candidatures de 30 % ou plus, base de 5 au moins", () => {
    const p = (c: number, v: number | null) => ({ ...base, precedent: { cles: { candidatures: c }, variations: { candidatures: v } } }) as never;
    expect(alertesPeopleAnalytics(p(50, -35)).map((x) => x.id)).toEqual(["baisse"]);
    expect(alertesPeopleAnalytics(p(3, -80))).toEqual([]);
    expect(alertesPeopleAnalytics(p(50, null))).toEqual([]);
  });
});

// D-238 (R1, M2) : « À faire » du RH et compteurs par étape : calcul pur, nombres seuls.
import { describe, expect, it } from "vitest";
import { resumeEtapes, tachesRecrutement } from "@/lib/recrutement/a-faire";
import type { OffreVue } from "@/lib/recrutement/offres";

const base = { id: "o1", intitule: "Gestionnaire paie", statut: "publiee", mienne: true, dateCloture: null, clotureDepassee: false, etapes: {}, aPreciser: 0 } as unknown as OffreVue;

describe("D-238 tâches du recrutement", () => {
  it("compte les candidatures à trier et les refus à préciser sur mes offres publiées", () => {
    const t = tachesRecrutement([{ ...base, etapes: { Nouveau: 3 }, aPreciser: 1 }], "2026-12-04");
    expect(t.map((x) => x.texte)).toEqual(["Gestionnaire paie : 3 candidatures à trier", "Gestionnaire paie : 1 refus à préciser"]);
  });
  it("signale une clôture à 7 jours ou moins, ou dépassée", () => {
    expect(tachesRecrutement([{ ...base, dateCloture: "2026-12-10" }], "2026-12-04")[0].texte).toContain("clôture le 10/12/2026");
    expect(tachesRecrutement([{ ...base, dateCloture: "2026-12-30" }], "2026-12-04")).toEqual([]);
    expect(tachesRecrutement([{ ...base, clotureDepassee: true, dateCloture: "2026-12-01" }], "2026-12-04")[0].texte).toContain("dépassée");
  });
  it("ignore les offres des autres personnes RH et les offres non publiées", () => {
    expect(tachesRecrutement([{ ...base, mienne: false, etapes: { Nouveau: 2 } }, { ...base, statut: "brouillon", etapes: { Nouveau: 2 } }], "2026-12-04")).toEqual([]);
  });
  it("résume les étapes sans afficher les étapes vides", () => {
    expect(resumeEtapes({ Nouveau: 3, "Entretien planifié": 1, Refusé: 4 })).toBe("3 nouveaux · 1 entretien planifié");
    expect(resumeEtapes(null)).toBe("");
  });
});

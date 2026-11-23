/**
 * People Insights : calculs purs (docs/regles/people-insights.md, RG-PIN-04 à 10 ; D-108). Chaque test cite la règle vérifiée.
 */
import { describe, expect, it } from "vitest";
import {
  absenteismePour100, ancienneteMoyenneAns, coherent, grouperAbsenteisme, jourMoinsDouzeMois, masquerMouvement, moisRevolus,
  mouvements12Mois, tauxRotation, tranchesAnciennete, trancheDe,
} from "@/lib/people-insights/calculs";

describe("RG-PIN-04 : mois révolus et ancienneté moyenne", () => {
  it("1033 (embauche 2006-01-01) a 251 mois au 15/12/2026 ; 1075 (2020-11-01) en a 73", () => {
    expect(moisRevolus("2006-01-01", "2026-12-15")).toBe(251);
    expect(moisRevolus("2020-11-01", "2026-12-15")).toBe(73);
  });
  it("embauche le jour J : 0 mois ; embauche plus tardive dans le mois que J : 11 mois et non 12", () => {
    expect(moisRevolus("2026-12-15", "2026-12-15")).toBe(0);
    expect(moisRevolus("2025-12-20", "2026-12-15")).toBe(11);
    expect(moisRevolus("2025-12-15", "2026-12-15")).toBe(12);
  });
  it("8 293 mois sur 66 personnes : 10,5 ans (10,47) ; effectif nul : null", () => {
    expect(ancienneteMoyenneAns(8293, 66)).toBe(10.5);
    expect(ancienneteMoyenneAns(0, 0)).toBeNull();
  });
  it("RG-PIN-10 : la moitié est arrondie à l'écart de zéro (126 mois sur 1 personne = 10,5 ; 7,05 ans -> 7,1)", () => {
    expect(ancienneteMoyenneAns(126, 1)).toBe(10.5);
    expect(ancienneteMoyenneAns(846, 10)).toBe(7.1); // 84,6 mois ÷ 12 = 7,05
  });
});

describe("RG-PIN-05 : 4 tranches, bornes à 60, 120 et 180 mois", () => {
  it("59 -> moins de 5 ans ; 60 -> 5 à moins de 10 ; 119/120 ; 179/180", () => {
    expect([59, 60, 119, 120, 179, 180].map(trancheDe)).toEqual([
      "Moins de 5 ans", "5 à moins de 10 ans", "5 à moins de 10 ans", "10 à moins de 15 ans", "10 à moins de 15 ans", "15 ans et plus",
    ]);
  });
  it("15 / 20 / 16 / 15 : parts 22,7 / 30,3 / 24,2 / 22,7 % ; tranche à 0 non affichée", () => {
    const mois = [...Array(15).fill(10), ...Array(20).fill(70), ...Array(16).fill(130), ...Array(15).fill(200)];
    const r = tranchesAnciennete(mois);
    expect(r.statut === "ok" && r.lignes.map((l) => [l.nombre, l.pourcent])).toEqual([[15, 22.7], [20, 30.3], [16, 24.2], [15, 22.7]]);
    const sans = tranchesAnciennete([...Array(6).fill(10), ...Array(6).fill(200)]);
    expect(sans.statut === "ok" && sans.lignes.map((l) => l.libelle)).toEqual(["Moins de 5 ans", "15 ans et plus"]);
  });
  it("une tranche de 4 est regroupée avec la plus petite tranche d'au moins 5 (seuil de 5 conservé pour l'ancienneté)", () => {
    const r = tranchesAnciennete([...Array(15).fill(10), ...Array(20).fill(70), ...Array(16).fill(130), ...Array(4).fill(200)]);
    expect(r.statut === "ok" && r.lignes.map((l) => [l.libelle, l.nombre, l.regroupe])).toEqual([
      ["5 à moins de 10 ans", 20, false], ["10 à moins de 15 ans", 16, false], ["Autres (effectifs réduits)", 19, true],
    ]);
  });
  it("moins de 5 personnes au total : « trop réduit »", () => {
    expect(tranchesAnciennete([10, 20, 30, 40]).statut).toBe("trop_reduit");
  });
});

describe("RG-PIN-07 : seuil de 10 pour l'absentéisme par service (D-108)", () => {
  const eff = (o: Record<string, number>) => new Map(Object.entries(o));
  it("fichier remis : IT 12, LOG 11, VENTES 13 seuls ; DIR, MKT, RH, COMPTA, ACHAT, JUR regroupés (30)", () => {
    const g = grouperAbsenteisme(eff({ DIR: 5, IT: 12, LOG: 11, MKT: 7, RH: 7, COMPTA: 6, VENTES: 13, ACHAT: 3, JUR: 2 }));
    expect(g?.map((x) => [x.code, x.effectif])).toEqual([["IT", 12], ["LOG", 11], ["VENTES", 13], [null, 30]]);
  });
  it("exactement 10 : affiché seul ; 9 : regroupé", () => {
    expect(grouperAbsenteisme(eff({ A: 10, B: 15, C: 12 }))?.map((x) => x.code)).toEqual(["A", "B", "C"]);
    const g = grouperAbsenteisme(eff({ A: 9, B: 15, C: 12 }));
    // 9 est regroupé, donc sous 10 : il absorbe le plus petit service d'au moins 10 (C, 12)
    expect(g?.map((x) => [x.code, x.effectif])).toEqual([["B", 15], [null, 21]]);
    expect(grouperAbsenteisme(eff({ A: 9, B: 15, C: 12, D: 4, E: 3 }))?.map((x) => [x.code, x.effectif])).toEqual([["B", 15], ["C", 12], [null, 16]]);
  });
  it("regroupement sous 10 : fusion avec le plus petit service d'au moins 10 (IT 12 + ACHAT 3 + JUR 2 : une seule ligne « Autres »)", () => {
    const g = grouperAbsenteisme(eff({ IT: 12, ACHAT: 3, JUR: 2 }));
    expect(g).toEqual([{ code: null, services: ["ACHAT", "JUR", "IT"], effectif: 17 }]);
  });
  it("population de 8 sans service de 10 : null (« Non applicable »)", () => {
    expect(grouperAbsenteisme(eff({ A: 4, B: 4 }))).toBeNull();
  });
  it("aucun service de 10 mais total d'au moins 10 : une seule ligne « Autres »", () => {
    expect(grouperAbsenteisme(eff({ A: 6, B: 6 }))).toEqual([{ code: null, services: ["A", "B"], effectif: 12 }]);
  });
});

describe("RG-PIN-06 et 10 : jours d'absence pour 100 jours ouvrés", () => {
  it("4 jours (8 demi-journées) sur 17 × 30 : 0,8 ; 3 sur 11 × 12 : 2,3 ; 2 sur 11 × 11 : 1,7 ; 4 sur 11 × 13 : 2,8 ; 2 sur 11 × 30 : 0,6", () => {
    expect(absenteismePour100(8, 17, 30)).toBe(0.8);
    expect(absenteismePour100(6, 11, 12)).toBe(2.3);
    expect(absenteismePour100(4, 11, 11)).toBe(1.7);
    expect(absenteismePour100(8, 11, 13)).toBe(2.8);
    expect(absenteismePour100(4, 11, 30)).toBe(0.6);
  });
  it("aucune absence : 0,0 (et non null) ; aucun jour ouvré écoulé : null (« Non applicable »)", () => {
    expect(absenteismePour100(0, 11, 12)).toBe(0);
    expect(absenteismePour100(0, 0, 12)).toBeNull();
  });
  it("demi-journée : 0,5 jour compté (1 demi-journée sur 10 × 10 = 0,5)", () => {
    expect(absenteismePour100(1, 10, 10)).toBe(0.5);
  });
});

describe("RG-PIN-08 et 09 : fenêtre de 12 mois, masquage sous 5", () => {
  it("D0 : même quantième un an avant ; 29/02/2028 -> 28/02/2027", () => {
    expect(jourMoinsDouzeMois("2026-12-15")).toBe("2025-12-15");
    expect(jourMoinsDouzeMois("2028-02-29")).toBe("2027-02-28");
  });
  const p = (dateEmbauche: string, dateFin: string | null = null) => ({ dateEmbauche, dateFin });
  it("embauche à D0 + 1 = entrée, à D0 = pas une entrée ; fin à D0 = sortie, fin à J = pas encore sortie, fin à J - 1 = sortie", () => {
    const m = mouvements12Mois([p("2025-12-15"), p("2025-12-16"), p("2020-01-01", "2025-12-15"), p("2020-01-01", "2026-12-15"), p("2020-01-01", "2026-12-14"), p("2020-01-01", "2025-12-14")], "2026-12-15");
    expect(m.entrees).toBe(1); // 2025-12-16 seulement
    expect(m.sorties).toBe(2); // fin à D0 et fin à J - 1
    expect(m.debutFenetre).toBe("2025-12-16");
  });
  it("une personne entrée et sortie dans la fenêtre est comptée dans les deux ; E1 = E0 + entrées - sorties", () => {
    const m = mouvements12Mois([p("2020-01-01"), p("2026-02-01", "2026-06-30"), p("2020-01-01", "2026-03-31"), p("2026-03-01")], "2026-12-15");
    expect(m).toMatchObject({ e0: 2, e1: 2, entrees: 2, sorties: 2 });
    expect(coherent(m)).toBe(true);
  });
  it("5 sorties, E0 = 67, E1 = 62 : effectif moyen 64,5 et rotation 7,8 % (5 ÷ 64,5 = 7,75)", () => {
    expect(tauxRotation(5, 67, 62)).toBe(7.8);
  });
  it("effectif moyen inférieur à 5 : null ; 0 sortie : 0,0", () => {
    expect(tauxRotation(1, 4, 4)).toBeNull();
    expect(tauxRotation(0, 67, 67)).toBe(0);
  });
  it("0 affiché, 1 à 4 masqué, 5 et plus affiché (D-108, NC-PIN-01)", () => {
    expect([0, 1, 4, 5, 6].map(masquerMouvement)).toEqual([
      { statut: "zero" }, { statut: "moins_de_5" }, { statut: "moins_de_5" }, { statut: "nombre", nombre: 5 }, { statut: "nombre", nombre: 6 },
    ]);
  });
});

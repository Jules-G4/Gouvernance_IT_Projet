// D-330, D-331 / RG-PA-RAP-01 à 05 : constructeur de rapports, seuil de 5, CSV, comparaison avec références saisies
import { describe, expect, it } from "vitest";
import { agreger, comparer, DIMENSIONS_EFFECTIFS, MESURES_EFFECTIFS, rapportCsv, tranche, trancheAge, turnover12Mois, validerReference, type LigneEffectif } from "@/lib/tableau-de-bord-rh/rapports-regles";

const p = (service: string, ans = 2, salaire = 3000): LigneEffectif => ({ service, contrat: "CDI", categorie: "Cadre", ancienneteAns: ans, tempsPartiel: false, salaire });
const dim = DIMENSIONS_EFFECTIFS.find((d) => d.code === "service")!;
const eff = MESURES_EFFECTIFS.find((m) => m.code === "effectif")!;
const sal = MESURES_EFFECTIFS.find((m) => m.code === "salaire_moyen")!;
const lignes = [...Array(6).fill(0).map(() => p("IT")), ...Array(5).fill(0).map(() => p("RH")), p("JUR"), p("JUR"), p("MKT")];

describe("RG-PA-RAP-01 : regroupement et seuil de 5", () => {
  it("garde les groupes de 5 et plus, trie par effectif décroissant", () => {
    const r = agreger([...lignes, ...Array(4).fill(0).map(() => p("RH"))], dim, eff);
    expect(r.lignes.map((l) => [l.libelle, l.effectif])).toEqual([["RH", 9], ["Autres (regroupés)", 9]]);
    expect(r.total).toMatchObject({ effectif: 18 });
  });
  it("D-393 suppression complémentaire : le reste masqué (3) est réuni au plus petit groupe visible, il ne se déduit plus du total", () => {
    const r = agreger(lignes, dim, eff);
    expect(r.masques).toBe(0);
    expect(r.lignes.map((l) => [l.libelle, l.effectif])).toEqual([["IT", 6], ["Autres (regroupés)", 8]]);
    expect(JSON.stringify(r)).not.toMatch(/JUR|MKT|"RH"/);
  });
  it("D-393 : aucun effectif visible sous le seuil, total moins visibles = reste regroupé (≥ 5)", () => {
    const r = agreger([...lignes, ...Array(7).fill(0).map(() => p("ACHAT"))], dim, eff);
    for (const l of r.lignes) expect(l.effectif).toBeGreaterThanOrEqual(5);
  });
  it("réunit les petits groupes dans « Autres » dès que leur somme atteint 5", () => {
    const r = agreger([...lignes, p("MKT"), p("ACHAT")], dim, eff);
    expect(r.lignes.at(-1)).toMatchObject({ libelle: "Autres (moins de 5)", valeur: 5, effectif: 5 }); expect(r.masques).toBe(0);
  });
  it("aucune moyenne de salaire sous 5 personnes, même pour le total", () => {
    const petit = agreger([p("IT", 1, 9000), p("IT", 1, 1000)], dim, sal);
    expect(petit.lignes).toEqual([]); expect(petit.total.valeur).toBeNull();
    expect(agreger(lignes, dim, sal).lignes[0].valeur).toBe(3000);
  });
  it("ancienneté : tranches ordonnées", () => {
    expect([0.5, 1, 3, 5, 10].map(tranche)).toEqual(["Moins d'1 an", "1 à 3 ans", "3 à 5 ans", "5 à 10 ans", "10 ans et plus"]);
    const r = agreger([...Array(5).fill(0).map(() => p("IT", 12)), ...Array(5).fill(0).map(() => p("IT", 0.2))], DIMENSIONS_EFFECTIFS.find((d) => d.code === "anciennete")!, eff);
    expect(r.lignes.map((l) => l.libelle)).toEqual(["Moins d'1 an", "10 ans et plus"]);
  });
});

describe("RG-PA-RAP-02 : export CSV", () => {
  it("BOM, point-virgule, virgule décimale, total", () => {
    const csv = rapportCsv(agreger(lignes, dim, sal));
    expect(csv.startsWith("﻿Service;Salaire brut mensuel moyen (€);Nombre de personnes")).toBe(true);
    expect(csv).toContain("IT;3000;6"); expect(csv).toContain("Total;3000;14");
  });
  it("neutralise une cellule qui commencerait par une formule", () => {
    const r = agreger([...Array(5)].map(() => p("=CMD()")), dim, eff);
    expect(rapportCsv(r)).toContain("'=CMD()");
  });
});

describe("RG-PA-RAP-03 : comparaison avec des références saisies", () => {
  it("turnover : null sous 5 personnes, sinon départs / (actifs + départs)", () => { expect(turnover12Mois(2, 1)).toBeNull(); expect(turnover12Mois(90, 10)).toBe(10); });
  it("calcule l'écart en %, n.d. sans référence", () => {
    const c = comparer({ turnover: 12, salaire_moyen: 3000, anciennete_moyenne: null, taux_integration: 10 }, [{ indicateur: "turnover", valeur: 10, source: "Étude X", annee: 2025 }]);
    expect(c.find((x) => x.code === "turnover")).toMatchObject({ nous: 12, reference: 10, ecartPct: 20, source: "Étude X" });
    expect(c.find((x) => x.code === "salaire_moyen")).toMatchObject({ reference: null, ecartPct: null });
    expect(c.find((x) => x.code === "anciennete_moyenne")?.ecartPct).toBeNull();
  });
  it("contrôle la saisie d'une référence : indicateur, valeur, source obligatoire, année", () => {
    expect(validerReference({ indicateur: "turnover", valeur: "12,5", source: "Baromètre Apec 2025", annee: 2025 })).toMatchObject({ ok: true, v: { valeur: 12.5 } });
    const mauvais = validerReference({ indicateur: "x", valeur: "-1", source: "", annee: 1999 });
    expect(mauvais.ok).toBe(false); if (!mauvais.ok) expect(Object.keys(mauvais.champs).sort()).toEqual(["annee", "indicateur", "source", "valeur"]);
    expect(validerReference({ indicateur: "turnover", valeur: 5, source: "=SOMME(A1)", annee: 2025 }).ok).toBe(false);
  });
});

describe("D-335 : référence du délai d'embauche", () => {
  it("RG-PA-RAP-04 : l'indicateur existe et se compare à la valeur sourcée (39 jours, Tellent 2025)", () => {
    const c = comparer({ delai_embauche: 42.9 }, [{ indicateur: "delai_embauche", valeur: 39, source: "Tellent 2025", annee: 2025 }]);
    const l = c.find((x) => x.code === "delai_embauche")!;
    expect(l.unite).toBe("jours");
    expect(l.ecartPct).toBe(10);
  });
});

describe("D-338 : tranches d'âge (RG-PA-RAP-06)", () => {
  const l = (age?: number) => ({ service: "RH", contrat: "CDI", categorie: "Employé", ancienneteAns: 2, tempsPartiel: false, salaire: 3000, ageAns: age });
  it("tranches, âge inconnu à part, ordre fixe, seuil de 5 respecté", () => {
    expect([29, 30, 39, 40, 59, 60, undefined].map((a) => trancheAge(a))).toEqual(["Moins de 30 ans", "30 à 39 ans", "30 à 39 ans", "40 à 49 ans", "50 à 59 ans", "60 ans et plus", "Non renseigné"]);
    const lignes = [...Array(6).fill(0).map(() => l(25)), ...Array(5).fill(0).map(() => l(58)), l(61), l(62)];
    const dim = DIMENSIONS_EFFECTIFS.find((d) => d.code === "age")!, mes = MESURES_EFFECTIFS.find((m) => m.code === "effectif")!;
    const r = agreger(lignes, dim, mes);
    // D-393 : les 2 personnes de 60 ans et plus ne sont jamais montrées seules : réunies au plus petit groupe visible (5)
    expect(r.lignes.map((x) => [x.libelle, x.effectif])).toEqual([["Moins de 30 ans", 6], ["Autres (regroupés)", 7]]);
    expect(r.masques).toBe(0);
  });
  it("part des 55 ans et plus : calculée sur les âges connus, null sans âge", () => {
    const m = MESURES_EFFECTIFS.find((x) => x.code === "part_55_plus")!;
    expect(m.calcul([l(56), l(30), l(60), l(20)])).toBe(50);
    expect(m.calcul([l(undefined)])).toBeNull();
  });
});

describe("D-339 : taux d'acceptation des offres (RG-PA-RAP-07)", () => {
  it("acceptées ÷ réponses connues, null sous 5 réponses, sans compter les offres sans réponse", async () => {
    const { tauxAcceptation } = await import("@/lib/tableau-de-bord-rh/rapports-regles");
    const r = (x: "acceptee" | "refusee" | null) => ({ reponse: x });
    expect(tauxAcceptation([r("acceptee"), r("acceptee"), r("acceptee"), r("refusee"), r("refusee"), r(null), r(null)])).toBe(60);
    expect(tauxAcceptation([r("acceptee"), r("refusee"), r("refusee"), r("refusee")])).toBeNull();
    expect(tauxAcceptation([])).toBeNull();
  });
});

describe("D-400 : le CSV se lit sans l'écran d'origine", () => {
  it("titre, périmètre, unité et confidentialité avant le tableau ; la dernière colonne dit ce qu'elle compte", () => {
    const r = { ...agreger(lignes, dim, sal), perimetre: "Collaborateurs actifs au 10/12/2026", libelleEffectif: "Nombre de personnes" };
    const l = rapportCsv(r).replace("﻿", "").split("\r\n");
    expect(l[0]).toBe("Rapport;Salaire brut mensuel moyen par service");
    expect(l[1]).toBe("Périmètre;Collaborateurs actifs au 10/12/2026");
    expect(l[2]).toBe("Unité;€");
    expect(l[5]).toBe("Service;Salaire brut mensuel moyen (€);Nombre de personnes");
    expect(rapportCsv({ ...r, libelleEffectif: "Nombre de candidatures" })).toContain(";Nombre de candidatures");
  });
});

/** D-486 : rapports sur mesure (RG-PA-RAP-10 à 13) : validation, champs calculés, confidentialité, export multi-colonnes. */
import { describe, expect, it } from "vitest";
import { calculer, composerSurMesure, csvSurMesure, validerSurMesure } from "@/lib/tableau-de-bord-rh/rapports-mesure-regles";
import { classeurXlsx } from "@/lib/tableau-de-bord-rh/export-xlsx";
import type { LigneEffectif } from "@/lib/tableau-de-bord-rh/rapports-regles";

const p = (service: string, salaire: number, anc: number): LigneEffectif => ({ service, contrat: "CDI", categorie: "Cadre", ancienneteAns: anc, tempsPartiel: false, salaire });
const lignes = [...Array(6).fill(0).map((_, i) => p("Informatique", 3000 + i * 100, 2 + i)), ...Array(7).fill(0).map((_, i) => p("Finance", 4000, 1 + i)), ...Array(2).fill(0).map(() => p("Juridique", 5000, 9))];
const base = { nom: "Mon rapport", jeu: "effectifs", dimension: "service", mesures: ["effectif", "salaire_moyen"], calculs: [], diffusion: "equipe" };

describe("D-486 validation (RG-PA-RAP-10, 13)", () => {
  it("accepte une définition valide", () => expect(validerSurMesure(base).ok).toBe(true));
  it("refuse mesure inconnue, dimension inconnue, plus de 4 champs, diffusion inconnue, nom trop court", () => {
    for (const mauvais of [{ mesures: ["effectif", "x"] }, { dimension: "nom" }, { mesures: ["effectif", "anciennete_moyenne", "salaire_moyen", "part_55_plus", "effectif2"] }, { diffusion: "internet" }, { nom: "ab" }, { mesures: [] }]) {
      expect(validerSurMesure({ ...base, ...mauvais }).ok, JSON.stringify(mauvais)).toBe(false);
    }
  });
  it("champ calculé : deux champs différents déjà choisis, opération connue, nom sans formule, 2 maximum", () => {
    const ok = { libelle: "Salaire par tête", operation: "rapport", a: "salaire_moyen", b: "effectif" };
    expect(validerSurMesure({ ...base, calculs: [ok] }).ok).toBe(true);
    for (const c of [{ ...ok, operation: "eval" }, { ...ok, b: "salaire_moyen" }, { ...ok, a: "part_55_plus" }, { ...ok, libelle: "=1+1" }, { ...ok, libelle: "x" }]) expect(validerSurMesure({ ...base, calculs: [c] }).ok, JSON.stringify(c)).toBe(false);
    expect(validerSurMesure({ ...base, calculs: [ok, ok, ok] }).ok).toBe(false);
  });
});

describe("D-486 calcul (RG-PA-RAP-11, 12)", () => {
  it("écart, somme, rapport en % arrondis à 0,1 ; n.d. si une valeur manque ou si le diviseur est nul", () => {
    expect(calculer("ecart", 10.25, 4)).toBe(6.3);
    expect(calculer("somme", 1.5, 2)).toBe(3.5);
    expect(calculer("rapport", 1, 3)).toBe(33.3);
    expect(calculer("rapport", 5, 0)).toBeNull();
    expect(calculer("ecart", null, 2)).toBeNull();
  });
  it("les groupes < 5 restent réunis ou masqués (Juridique = 2 personnes), pour tous les champs", () => {
    const r = composerSurMesure(lignes, "effectifs", { dimension: "service", mesures: ["effectif", "salaire_moyen"], calculs: [{ libelle: "Salaire pour 1 personne", operation: "rapport", a: "salaire_moyen", b: "effectif" }] });
    // D-393 : Juridique (2) serait déductible du total ; Informatique est réuni au reste : « Autres (regroupés) » = 8 personnes
    expect(r.lignes.map((l) => l.libelle).sort()).toEqual(["Autres (regroupés)", "Finance"]);
    expect(r.masques).toBe(0);
    expect(r.colonnes.map((c) => c.calcule)).toEqual([false, false, true]);
    const fin = r.lignes.find((l) => l.libelle === "Finance")!;
    expect(fin.valeurs[0]).toBe(7);
    expect(fin.valeurs[1]).toBe(4000);
    expect(fin.valeurs[2]).toBe(Math.round((4000 / 7) * 1000) / 10);
    expect(r.colonnes[2].unite).toBe("%");
  });
});

describe("D-486 export", () => {
  const r = composerSurMesure(lignes, "effectifs", { dimension: "service", mesures: ["effectif", "salaire_moyen"], calculs: [] });
  it("CSV : en-tête, une colonne par champ, cellules neutralisées", () => {
    const csv = csvSurMesure(r, "=Titre");
    expect(csv).toContain("'=Titre");
    expect(csv).toContain("Service;Effectif (personnes);Salaire brut mensuel moyen (€);Nombre de personnes");
  });
  it("xlsx : une série de graphique par champ et une légende", () => {
    const t = new TextDecoder().decode(classeurXlsx({ titre: "T", libelleDimension: r.libelleDimension, libelleEffectif: "Nombre de personnes", colonnes: r.colonnes, lignes: r.lignes, total: r.total }));
    expect(t.match(/<c:ser>/g)).toHaveLength(2);
    expect(t).toContain("<c:legend>");
  });
});

import { comparerDansLeTemps, lienBenchmarkAdmis, PISTES_BENCHMARK, INDICATEURS_REFERENCE } from "@/lib/tableau-de-bord-rh/rapports-regles";
describe("D-487 comparaison interne et pistes de benchmark (RG-PA-RAP-14, 15)", () => {
  it("écart et évolution en % ; n.d. si une valeur manque ; base nulle sans pourcentage", () => {
    const l = comparerDansLeTemps({ effectif: 110, turnover: null, anciennete_moyenne: 4 }, { effectif: 100, turnover: 8, anciennete_moyenne: 0 });
    const g = (c: string) => l.find((x) => x.code === c)!;
    expect(g("effectif")).toMatchObject({ ecart: 10, ecartPct: 10 });
    expect(g("turnover")).toMatchObject({ ecart: null, ecartPct: null });
    expect(g("anciennete_moyenne")).toMatchObject({ ecart: 4, ecartPct: null });
    expect(g("candidatures").actuel).toBeNull();
  });
  it("pistes : liens https vers des organismes publics reconnus seulement, indicateurs connus", () => {
    expect(PISTES_BENCHMARK.length).toBeGreaterThan(0);
    for (const p of PISTES_BENCHMARK) { expect(lienBenchmarkAdmis(p.url), p.url).toBe(true); expect(INDICATEURS_REFERENCE.some((i) => i.code === p.indicateur), p.indicateur).toBe(true); }
    for (const mauvais of ["http://www.insee.fr/x", "https://insee.fr.evil.com/", "https://evil.com/insee.fr", "javascript:alert(1)", "pas une adresse"]) expect(lienBenchmarkAdmis(mauvais), mauvais).toBe(false);
  });
});

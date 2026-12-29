// D-672 : statistiques filtrables du suivi de campagne (évalués 1002, 1010, 1046 ; évaluateurs 1094 « MOREAU », 1007 « LEFEBVRE »).
import { describe, expect, it } from "vitest";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import { filtrerPerimetre, parEvaluateur, statsSuivi } from "@/lib/entretiens/stats-suivi";

const frise = (creeLe: string | null, signeLe: string | null) => [
  { etape: "Brouillon" as const, date: creeLe }, { etape: "En cours" as const, date: null }, { etape: "Soumis" as const, date: null }, { etape: "Vu" as const, date: null }, { etape: "Signé" as const, date: signeLe },
];
const l = (id: string, evalueId: number, service: string, evaluateur: string, statut: LigneSuivi["statut"], enRetard = false, f = frise("2026-11-02", null)): LigneSuivi => ({
  id, evalue: `P${evalueId}`, evalueId, service, inactif: false, estMoi: false, evaluateur, evaluateurId: 1, statut, statutLibelle: statut, enRetard, prochaineEtape: null, joursSansAction: null, derniereAction: null, frise: f,
});
const lignes = [
  l("a", 1002, "IT", "MOREAU", "signe", false, frise("2026-11-02", "2026-11-12")),
  l("b", 1010, "IT", "MOREAU", "en_cours", true),
  l("c", 1046, "Ventes", "LEFEBVRE", "brouillon"),
  l("d", 1047, "Ventes", "LEFEBVRE", "signe", false, frise("2026-11-02", "2026-11-22")),
];

describe("statistiques du suivi de campagne (D-672)", () => {
  it("campagne entière : 4 entretiens, 2 signés (50 %), 1 en retard, délai moyen (10 j + 20 j) / 2 = 15 j", () => {
    expect(statsSuivi(lignes)).toMatchObject({ total: 4, signes: 2, pourcentSignes: 50, enRetard: 1, delaiMoyenJours: 15, repartition: { nonCommence: 1, enCours: 1, soumis: 0, signe: 2 } });
  });
  it("périmètre service « IT » : 2 entretiens, 1 signé, 1 en retard", () => {
    expect(statsSuivi(filtrerPerimetre(lignes, { service: "IT" }))).toMatchObject({ total: 2, signes: 1, pourcentSignes: 50, enRetard: 1 });
  });
  it("périmètre évaluateur « LEFEBVRE » + service « IT » : aucun résultat, 0 % et pas de délai", () => {
    expect(statsSuivi(filtrerPerimetre(lignes, { service: "IT", evaluateur: "LEFEBVRE" }))).toMatchObject({ total: 0, pourcentSignes: 0, delaiMoyenJours: null });
  });
  it("aucun signé → délai moyen null (jamais 0 inventé)", () => {
    expect(statsSuivi(lignes.filter((x) => x.statut !== "signe")).delaiMoyenJours).toBeNull();
  });
  it("par évaluateur : du moins avancé (LEFEBVRE 1/2) au plus avancé (MOREAU 1/2 puis nom), avec ses services", () => {
    const p = parEvaluateur(lignes);
    expect(p.map((x) => x.evaluateur)).toEqual(["LEFEBVRE", "MOREAU"]);
    expect(p[0]).toMatchObject({ total: 2, signes: 1, services: ["Ventes"] });
  });
});

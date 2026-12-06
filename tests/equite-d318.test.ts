// D-318 (RG-STA-09) : équité du processus, taux de passage par source
import { describe, expect, it } from "vitest";
import { equiteParSource } from "@/lib/recrutement/equite-regles";
import type { Colonne } from "@/lib/recrutement/regles";

const c = (source: string, ...cols: Colonne[]) => ({ source, atteintes: new Set<Colonne>(["Nouveau", ...cols]) });
describe("D-318 équité par source", () => {
  it("masque une source sous 5 candidatures et compte les masquées", () => {
    const r = equiteParSource([...Array(4).fill(0).map(() => c("Indeed")), ...Array(5).fill(0).map(() => c("LinkedIn", "Présélectionné"))]);
    expect(r.lignes.map((x) => x.source)).toEqual(["LinkedIn"]);
    expect(r.masquees).toBe(1);
  });
  it("calcule les taux de passage et l'écart de présélection", () => {
    const a = [...Array(10).fill(0).map((_, i) => c("LinkedIn", ...(i < 6 ? (["Présélectionné"] as Colonne[]) : [])))];
    const b = [...Array(5).fill(0).map((_, i) => c("Indeed", ...(i < 1 ? (["Présélectionné", "Entretien planifié", "Intégré"] as Colonne[]) : [])))];
    const r = equiteParSource([...a, ...b]);
    const li = r.lignes.find((x) => x.source === "LinkedIn")!;
    expect(li.presel).toBe(60);
    const ind = r.lignes.find((x) => x.source === "Indeed")!;
    expect([ind.presel, ind.entretien, ind.integre]).toEqual([20, 20, 20]);
    expect(r.ecartPresel).toBe(40);
  });
  it("vide : pas de ligne, pas d'écart", () => {
    expect(equiteParSource([])).toEqual({ lignes: [], masquees: 0, ecartPresel: null });
  });
});

// RG-PA-EVO-01 à 05 (D-357) : évolution des effectifs et turnover
import { describe, expect, it } from "vitest";
import { evolutionEffectifs } from "@/lib/tableau-de-bord-rh/evolution-effectifs";
import type { PersonneTbrh } from "@/lib/tableau-de-bord-rh/calculs";

const p = (id: number, e: string, f: string | null = null): PersonneTbrh => ({ id, dateEmbauche: e, dateFin: f, typeContrat: "CDI", codeService: "S" });
const base = Array.from({ length: 20 }, (_, i) => p(i, "2020-01-01"));

describe("évolution des effectifs (D-357)", () => {
  it("RG-PA-EVO-04 : moins de 5 actifs = rien n'est affiché", () => {
    expect(evolutionEffectifs([p(1, "2020-01-01"), p(2, "2020-01-01")], "2026-12-09").statut).toBe("trop_reduit");
  });
  it("RG-PA-EVO-01 : 12 mois, effectif de fin de mois", () => {
    const r = evolutionEffectifs([...base, p(100, "2026-06-10")], "2026-12-09");
    expect(r.mois).toHaveLength(12);
    expect(r.mois[0].mois).toBe("2026-01");
    expect(r.mois.at(-1)!.mois).toBe("2026-12");
    expect(r.mois.find((m) => m.mois === "2026-05")!.effectif).toBe(20);
    expect(r.mois.find((m) => m.mois === "2026-06")!.effectif).toBe(21);
  });
  it("RG-PA-EVO-04 : 1 à 4 entrées ou sorties = « moins de 5 », jamais le chiffre", () => {
    const r = evolutionEffectifs([...base, p(100, "2026-06-10"), p(101, "2026-03-01", "2026-08-31")], "2026-12-09");
    expect(r.mois.find((m) => m.mois === "2026-06")!.entrees).toEqual({ petit: true });
    expect(r.mois.find((m) => m.mois === "2026-08")!.sorties).toEqual({ petit: true });
    expect(r.turnoverPct).toBeNull();
  });
  it("RG-PA-EVO-02 : une fin de contrat à venir n'est pas une sortie", () => {
    const r = evolutionEffectifs([...base, p(100, "2024-01-01", "2026-12-20")], "2026-12-09");
    expect(r.mois.at(-1)!.sorties).toEqual({ exact: 0 });
  });
  it("RG-PA-EVO-03 : turnover = sorties 12 mois / effectif moyen, si au moins 5 sorties", () => {
    const sortants = Array.from({ length: 6 }, (_, i) => p(200 + i, "2020-01-01", `2026-0${i + 2}-15`));
    const r = evolutionEffectifs([...base, ...sortants], "2026-12-09");
    expect(r.sorties12).toEqual({ exact: 6 });
    expect(r.effectifMoyen).toBeGreaterThan(20);
    expect(r.turnoverPct).toBeCloseTo((6 / r.effectifMoyen!) * 100, 0);
  });
});

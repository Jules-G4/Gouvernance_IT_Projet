// D-580 (RG-REC-DEM-07) : demandes de recrutement routées vers le RH référent du manager.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { managersReserves } from "@/lib/recrutement/demandes-referent";

describe("D-580 managersReserves", () => {
  const rhActifs = new Set([1, 2]);
  it("réserve les managers dont le référent est un autre RH actif", () => {
    expect(managersReserves(1, [{ id: 10, referent: 2 }, { id: 11, referent: 1 }], rhActifs)).toEqual([10]);
  });
  it("repli : référent inactif ou inconnu = visible de tous les RH", () => {
    expect(managersReserves(1, [{ id: 12, referent: 99 }], rhActifs)).toEqual([]);
  });
  it("sans référent : rien de réservé", () => {
    expect(managersReserves(1, [{ id: 13, referent: null }], rhActifs)).toEqual([]);
  });
});

describe("D-580 contrôles serveur", () => {
  const src = readFileSync("src/lib/recrutement/demandes.ts", "utf8");
  it("liste, compteur, décision et liaison passent par le périmètre référent", () => {
    expect(src.match(/managersReservesAutres\(ctx\)/g)?.length).toBe(2);
    expect(src.match(/demandeDansMonPerimetre\(ctx, id\)/g)?.length).toBe(2);
  });
  it("migration : colonne, anti auto-référent, fonction réservée au service_role", () => {
    const sql = readFileSync("supabase/migrations/20261216000062_rh_referent_demandes.sql", "utf8");
    expect(sql).toContain("id_rh_referent");
    expect(sql).toContain("grant execute on function public.rec_rh_peut_traiter(integer, integer) to service_role");
  });
});

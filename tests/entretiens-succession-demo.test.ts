// @vitest-environment node
/** Jeu de démonstration du plan de succession (RG-ENT-65, Q-ENT-19 ; migration 230) : 6 postes clés, successeurs, idempotence, purge, droits. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
beforeAll(async () => {
  db = await baseEntretiens();
  await db.query("select ent_charger_demo($1::jsonb)", [JSON.stringify(await evaluateurs(db))]);
}, 90000);
afterAll(async () => { await db.close(); });

describe("Chargement de démonstration de la succession", () => {
  it("refuse un appel hors RH", async () => {
    expect((await q("select succ_charger_demo(1004) r"))[0].r).toMatchObject({ ok: false, code: "ENT_DROIT" });
  });
  it("charge 6 postes clés dont Responsable logistique avec un successeur « maintenant »", async () => {
    const r = (await q("select succ_charger_demo(1091) r"))[0].r as { ok: boolean; postes: number };
    expect(r.ok).toBe(true);
    expect(r.postes).toBe(6);
    expect(Number((await q("select count(*)::int n from postes_cles"))[0].n)).toBe(6);
    expect(Number((await q("select count(*)::int n from succession_decisions where intitule = 'Responsable logistique' and horizon = 'maintenant'"))[0].n)).toBeGreaterThanOrEqual(1);
    expect(Number((await q("select count(*)::int n from succession_decisions where decision = 'retenu' and collaborateur_id in (1097,1090,1084)"))[0].n)).toBe(0);
    expect(Number((await q("select count(*)::int n from succession_historique where auteur_id = 1091"))[0].n)).toBeGreaterThan(10);
  });
  it("est idempotente puis se purge", async () => {
    expect((await q("select succ_charger_demo(1091) r"))[0].r).toMatchObject({ postes: 0, deja: true });
    expect((await q("select succ_purger_demo(1091) r"))[0].r).toMatchObject({ ok: true, postes: 6 });
    expect(Number((await q("select count(*)::int n from succession_decisions"))[0].n)).toBe(0);
  });
});

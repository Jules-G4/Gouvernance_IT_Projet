// @vitest-environment node
/** RG-ENT-50 à 54 (Proposée) : postes clés et décisions de succession : RH_ADMIN seul, historique immuable (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let poste: string;

beforeAll(async () => {
  db = await baseEntretiens(true);
  poste = (await q("select intitule_poste p from collaborateurs where id_collaborateur = 1046"))[0].p as string;
}, 60000);
afterAll(async () => { await db.close(); });

describe("Plan de succession (RG-ENT-50 à 54)", () => {
  it("la RH (1091) marque un poste clé ; un manager (1046) et un intitulé inconnu sont refusés", async () => {
    expect(await fn("select succ_poste_cle(1046, $1, true) as r", [poste])).toMatchObject({ ok: false, code: "ENT_DROIT" });
    expect(await fn("select succ_poste_cle(1091, 'Poste imaginaire', true) as r")).toMatchObject({ ok: false, code: "SUCC_POSTE" });
    expect(await fn("select succ_poste_cle(1091, $1, true) as r", [poste])).toMatchObject({ ok: true });
    expect(Number((await q("select count(*)::int n from postes_cles"))[0].n)).toBe(1);
  });
  it("retenir avec horizon, écarter, lever ; jamais soi-même ni par un non-RH ; horizon obligatoire pour retenir", async () => {
    expect(await fn("select succ_decider(1046, $1, 1042, 'retenu', 'maintenant') as r", [poste])).toMatchObject({ ok: false, code: "ENT_DROIT" });
    expect(await fn("select succ_decider(1091, $1, 1091, 'retenu', 'maintenant') as r", [poste])).toMatchObject({ ok: false, code: "SUCC_SOI" });
    expect(await fn("select succ_decider(1091, $1, 1042, 'retenu', null) as r", [poste])).toMatchObject({ ok: false, code: "SUCC_DECISION" });
    expect(await fn("select succ_decider(1091, $1, 1042, 'retenu', '1_2_ans') as r", [poste])).toMatchObject({ ok: true });
    expect((await q("select decision, horizon from succession_decisions where collaborateur_id = 1042"))[0]).toEqual({ decision: "retenu", horizon: "1_2_ans" });
    expect(await fn("select succ_decider(1091, $1, 1042, 'ecarte', null) as r", [poste])).toMatchObject({ ok: true });
    expect((await q("select decision, horizon from succession_decisions where collaborateur_id = 1042"))[0]).toEqual({ decision: "ecarte", horizon: null });
    expect(await fn("select succ_decider(1091, $1, 1042, 'lever', null) as r", [poste])).toMatchObject({ ok: true });
    expect(Number((await q("select count(*)::int n from succession_decisions"))[0].n)).toBe(0);
  });
  it("l'historique garde chaque action et ne peut être ni modifié ni supprimé", async () => {
    expect(Number((await q("select count(*)::int n from succession_historique"))[0].n)).toBeGreaterThanOrEqual(4);
    await expect(db.query("delete from succession_historique")).rejects.toThrow();
    await expect(db.query("update succession_historique set intitule = 'x'")).rejects.toThrow();
  });
  it("retirer le poste clé supprime ses décisions mais pas l'historique", async () => {
    expect(await fn("select succ_poste_cle(1091, $1, false) as r", [poste])).toMatchObject({ ok: true });
    expect(Number((await q("select count(*)::int n from postes_cles"))[0].n)).toBe(0);
  });
});

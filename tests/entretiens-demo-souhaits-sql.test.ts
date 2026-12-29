// @vitest-environment node
/** D-450 : jeu de démonstration des souhaits, pistes et postes clés (PGlite) : s'appuie sur les annuels 2026 signés, idempotent, sans effet sans eux. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
beforeAll(async () => { db = await baseEntretiens(true); }, 60000);
afterAll(async () => { await db.close(); });

describe("Démo souhaits et succession (D-450)", () => {
  it("sans entretien 2026 signé : la fonction ne crée aucun souhait ni poste clé et ne casse rien (rejouable)", async () => {
    const r = (await q("select ent_charger_demo_souhaits_succession() as r"))[0].r as Record<string, unknown>;
    expect(r.ok).toBe(true);
    expect(Number((await q("select count(*)::int n from entretien_souhaits"))[0].n)).toBe(0);
    expect(Number((await q("select count(*)::int n from postes_cles"))[0].n)).toBe(0);
  });
  it("après le jeu 9-box : postes clés, souhaits structurés et pistes créés ; rejouable sans doublon", async () => {
    const ev = JSON.stringify(await evaluateurs(db));
    await q("select ent_charger_demo($1::jsonb)", [ev]);
    await q("select ent_charger_demo_talents($1::jsonb)", [ev]);
    const r = (await q("select ent_charger_demo_souhaits_succession() as r"))[0].r as Record<string, number>;
    expect(r.souhaits).toBeGreaterThanOrEqual(6);
    expect(r.postes_cles).toBeGreaterThanOrEqual(1);
    expect(Number((await q("select count(*)::int n from postes_cles"))[0].n)).toBeGreaterThanOrEqual(1);
    const pistes = Number((await q("select count(*)::int n from entretien_pistes"))[0].n);
    expect(pistes).toBeGreaterThan(0);
    const bis = (await q("select ent_charger_demo_souhaits_succession() as r"))[0].r as Record<string, unknown>;
    expect(bis.deja).toBe(true);
    expect(Number((await q("select count(*)::int n from entretien_pistes"))[0].n)).toBe(pistes);
  });
});

// @vitest-environment node
/** RG-ENT-56 : pistes retenues dans l'entretien (évalué ou évaluateur ; figé après « Vu » ; suivi par l'évalué seul) (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string;
const retenir = (auteur: number, piste: string, v = true) => fn("select ent_piste_retenir($1, $2, 'P', $3, $4) as r", [id, auteur, piste, v]);

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 pistes", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-02-26", services: ["VENTES"] })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  id = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1042", [c.id]))[0].id as string;
}, 60000);
afterAll(async () => { await db.close(); });

describe("Pistes retenues (RG-ENT-56)", () => {
  it("l'évalué (1042) et l'évaluateur (1046) retiennent ; un tiers (1004) est refusé ; format de piste contrôlé", async () => {
    expect(await retenir(1004, "cpf")).toMatchObject({ ok: false, code: "ENT_INTROUVABLE" });
    expect(await retenir(1042, "CPF; drop")).toMatchObject({ ok: false, code: "ENT_PISTE" });
    expect(await retenir(1042, "cpf")).toMatchObject({ ok: true });
    expect(await retenir(1046, "tutorat")).toMatchObject({ ok: true });
    expect(await retenir(1042, "cpf")).toMatchObject({ ok: true });
    expect(Number((await q("select count(*)::int n from entretien_pistes where entretien_id=$1", [id]))[0].n)).toBe(2);
    expect(await retenir(1046, "tutorat", false)).toMatchObject({ ok: true });
    expect(Number((await q("select count(*)::int n from entretien_pistes where entretien_id=$1", [id]))[0].n)).toBe(1);
  });
  it("suivi : l'évalué seul, trois valeurs, piste existante", async () => {
    expect(await fn("select ent_piste_suivi($1, 1046, 'cpf', 'fait') as r", [id])).toMatchObject({ ok: false, code: "ENT_INTROUVABLE" });
    expect(await fn("select ent_piste_suivi($1, 1042, 'cpf', 'bientot') as r", [id])).toMatchObject({ ok: false, code: "ENT_PISTE" });
    expect(await fn("select ent_piste_suivi($1, 1042, 'vae', 'fait') as r", [id])).toMatchObject({ ok: false, code: "ENT_PISTE" });
    expect(await fn("select ent_piste_suivi($1, 1042, 'cpf', 'en_cours') as r", [id])).toMatchObject({ ok: true });
    expect((await q("select suivi from entretien_pistes where entretien_id=$1 and piste='cpf'", [id]))[0].suivi).toBe("en_cours");
  });
  it("8 pistes au plus", async () => {
    let r: Record<string, unknown> = { ok: true };
    for (const p of ["aa", "ab", "ac", "ad", "ae", "af", "ag", "ah", "ai"]) { if (r.ok) r = await retenir(1042, p); }
    expect(r).toMatchObject({ ok: false, code: "ENT_PISTES_MAX" });
  });
});

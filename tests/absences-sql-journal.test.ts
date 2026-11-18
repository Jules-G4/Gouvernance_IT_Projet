/** ANO-A-06 : le journal des tentatives refusées ne se remplit pas à volonté (base réelle PGlite). */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
});
afterAll(async () => { await db.close(); });

describe("tracer_tentative_absence (ANO-A-06)", () => {
  it("50 tentatives du même compte : 20 lignes écrites au plus par heure", async () => {
    for (let i = 0; i < 50; i++) await db.query("select tracer_tentative_absence(1004, 'Christophe FONTAINE', null, 'pas valideur')");
    expect((await q("select count(*)::int as n from journal_absences where evenement = 'tentative_refusee' and auteur_id = 1004"))[0].n).toBe(20);
    // un autre compte n'est pas pénalisé
    await db.query("select tracer_tentative_absence(1005, 'Thierry BARON', null, 'pas valideur')");
    expect((await q("select count(*)::int as n from journal_absences where auteur_id = 1005"))[0].n).toBe(1);
  });
  it("un identifiant de demande inventé n'est pas écrit dans le journal", async () => {
    await db.query("select tracer_tentative_absence(1009, 'X', '00000000-0000-4000-8000-00000000dead', 'pas valideur')");
    const l = await q("select demande_id from journal_absences where auteur_id = 1009");
    expect(l).toEqual([{ demande_id: null }]);
  });
  it("la raison est coupée à 120 caractères et la fonction n'est pas appelable par un utilisateur connecté", async () => {
    await db.query("select tracer_tentative_absence(1010, 'X', null, $1)", ["x".repeat(500)]);
    expect(String((await q("select detail from journal_absences where auteur_id = 1010"))[0].detail).length).toBe(120);
    const d = await q("select has_function_privilege('authenticated', 'tracer_tentative_absence(integer,text,uuid,text)', 'execute') as a");
    expect(d[0].a).toBe(false);
  });
});

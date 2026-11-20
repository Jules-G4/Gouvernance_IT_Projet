/**
 * Journal des exports : conservation de 12 mois puis purge (avis RGPD N-03, D-106, RG-EXP-10), sur une vraie base PostgreSQL embarquée.
 * Migration 20261125000001 : double application sans erreur ni changement de structure ; journal toujours non modifiable ; purge réservée au serveur.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
const MIGRATION = readFileSync(path.join(DOSSIER, "20261125000001_journal_exports_conservation.sql"), "utf8");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const erreur = async (sql: string, p: unknown[] = []) => { try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; } };
const trace = (quand: string, tableau = "candidats") =>
  db.query("insert into journal_exports (cree_le, auteur_id, profil, vue, tableau, colonnes, nb_lignes, filtres, format, resultat) values ($1::timestamptz, 1002, 'MANAGER', 'manager', $2, '{nom}', 3, '{}', 'csv', 'reussi')", [quand, tableau]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
});
afterAll(async () => { await db.close(); });

describe("RG-EXP-10, N-03 : conservation de 12 mois", () => {
  it("N-03 : une trace de plus de 12 mois disparaît à la purge, une trace de 11 mois et une trace récente restent", async () => {
    await trace("2025-10-01T10:00:00Z", "absences");
    await trace(new Date(Date.now() - 400 * 86400000).toISOString());
    await trace(new Date(Date.now() - 330 * 86400000).toISOString(), "entretiens");
    await trace(new Date().toISOString());
    expect((await q("select count(*)::int as n from journal_exports"))[0].n).toBe(4);
    expect((await q("select purger_journal_exports() as n"))[0].n).toBe(2);
    expect((await q("select tableau from journal_exports order by tableau")).map((x) => x.tableau)).toEqual(["candidats", "entretiens"]);
  });
  it("RG-EXP-10 : le journal reste non modifiable et non supprimable en dehors de la purge, même pour une ligne de plus de 12 mois", async () => {
    await trace("2024-01-01T00:00:00Z");
    expect(await erreur("update journal_exports set nb_lignes = 1")).toMatch(/non modifiable/);
    expect(await erreur("delete from journal_exports")).toMatch(/non modifiable/);
    expect(await erreur("delete from journal_exports where cree_le < now() - interval '12 months'")).toMatch(/non modifiable/);
    expect((await q("select count(*)::int as n from journal_exports where cree_le < now() - interval '12 months'"))[0].n).toBe(1);
  });
  it("après la purge, le drapeau est retombé : la suppression directe est de nouveau refusée", async () => {
    await q("select purger_journal_exports()");
    expect((await q("select count(*)::int as n from journal_exports where cree_le < now() - interval '12 months'"))[0].n).toBe(0);
    await trace("2024-01-01T00:00:00Z");
    expect(await erreur("delete from journal_exports")).toMatch(/non modifiable/);
    await q("select purger_journal_exports()");
  });
  it("la purge n'est appelable que par le serveur (service_role), ni par anon ni par un utilisateur connecté", async () => {
    const d = await q("select has_function_privilege('anon', 'purger_journal_exports()', 'execute') as a, has_function_privilege('authenticated', 'purger_journal_exports()', 'execute') as u, has_function_privilege('service_role', 'purger_journal_exports()', 'execute') as s");
    expect(d[0]).toEqual({ a: false, u: false, s: true });
  });
  it("migration idempotente : double application sans erreur, structure et données identiques", async () => {
    const empreinte = async () => ({
      declencheurs: await q("select tgname, pg_get_triggerdef(oid) as d from pg_trigger where tgrelid = 'journal_exports'::regclass and not tgisinternal order by 1"),
      fonctions: await q("select proname, md5(pg_get_functiondef(oid)) as h from pg_proc where proname in ('journal_exports_proteger','purger_journal_exports') order by 1"),
      lignes: await q("select count(*)::int as n from journal_exports"),
    });
    const avant = await empreinte();
    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    expect(await empreinte()).toEqual(avant);
    expect(await erreur("update journal_exports set nb_lignes = 1")).toMatch(/non modifiable/);
  });
});

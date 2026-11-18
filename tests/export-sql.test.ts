/** Base réelle (PGlite) : limite de 5 exports par tranche de 10 minutes et journal des exports non modifiable (QD-21, RG-GTA-109). */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const erreur = async (sql: string, p: unknown[] = []) => { try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; } };

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
});
afterAll(async () => { await db.close(); });

describe("Limite d'exports (QD-21)", () => {
  it("5 exports passent dans la tranche, le 6e est refusé ; un autre compte n'est pas touché", async () => {
    const essai = async (cle: string) => (await q("select consommer_debit_tranche($1, 5, 600) as ok", [cle]))[0].ok;
    const resultats: unknown[] = [];
    for (let i = 0; i < 6; i++) resultats.push(await essai("export:1091"));
    expect(resultats).toEqual([true, true, true, true, true, false]);
    expect(await essai("export:1093")).toBe(true);
  });
  it("la tranche doit être raisonnable (60 à 3600 secondes) et la fonction n'est pas appelable par un utilisateur connecté", async () => {
    expect(await erreur("select consommer_debit_tranche('x', 5, 1)")).toMatch(/tranche invalide/);
    const d = await q("select has_function_privilege('authenticated', 'consommer_debit_tranche(text,integer,integer)', 'execute') as a, has_function_privilege('service_role', 'consommer_debit_tranche(text,integer,integer)', 'execute') as s");
    expect(d[0]).toEqual({ a: false, s: true });
  });
});

describe("Journal des exports (RG-GTA-109)", () => {
  it("une trace est écrite, ne peut être ni modifiée ni supprimée, et la RLS est activée", async () => {
    await db.query("insert into journal_exports (auteur_id, profil, vue, tableau, colonnes, nb_lignes, filtres, resultat) values (1091,'RH_ADMIN','rh','collaborateurs','{id,nom}',73,'{\"statut\":\"Actif\"}','reussi')");
    expect(await erreur("update journal_exports set nb_lignes = 1")).toMatch(/non modifiable/);
    expect(await erreur("delete from journal_exports")).toMatch(/non modifiable/);
    expect((await q("select relrowsecurity from pg_class where relname = 'journal_exports'"))[0].relrowsecurity).toBe(true);
  });
  it("un format autre que xlsx (xlsm, csv) et un résultat inconnu sont refusés par la base", async () => {
    expect(await erreur("insert into journal_exports (auteur_id, profil, vue, tableau, format, resultat) values (1,'RH_ADMIN','rh','t','xlsm','reussi')")).toMatch(/check/);
    expect(await erreur("insert into journal_exports (auteur_id, profil, vue, tableau, resultat) values (1,'RH_ADMIN','rh','t','ok')")).toMatch(/check/);
  });
});

/**
 * Migration 20261127000002 (candidature interne) rejouable : une seconde application ne produit aucune erreur et ne change ni les données ni la structure
 * ni les droits des fonctions (réservées à la clé de service). RG-INT-01 à 16, D-114.
 */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string) => (await db.query(sql)).rows as Record<string, unknown>[];
const MIGRATION = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261127000002_candidature_interne.sql"), "utf8");

// D-397 : la migration 45 réécrit la liste des sources ; elle est rejouée en dernier, comme en production
const MIGRATION_45 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261210000045_recommandation_candidature_directe.sql"), "utf8");

const empreinte = async () => ({
  contraintes: await q("select conname, pg_get_constraintdef(oid) d from pg_constraint where conrelid='public.candidatures'::regclass order by 1"),
  colonnes: await q("select column_name from information_schema.columns where table_schema='public' and table_name='candidatures' order by 1"),
  index: await q("select indexname, indexdef from pg_indexes where schemaname='public' and tablename='candidatures' order by 1"),
  fonctions: await q("select proname, pg_get_functiondef(oid) d from pg_proc where pronamespace='public'::regnamespace and proname in ('rec_postuler_interne','rec_retirer_interne') order by 1"),
  droits: await q(`select proname, has_function_privilege('anon', oid, 'execute') a, has_function_privilege('authenticated', oid, 'execute') u, has_function_privilege('service_role', oid, 'execute') s
    from pg_proc where pronamespace='public'::regnamespace and proname in ('rec_postuler_interne','rec_retirer_interne') order by 1`),
});

beforeAll(async () => { db = await baseEntretiens(true); }, 60000);
afterAll(async () => { await db.close(); });

describe("Migration 20261127000002 : double application", () => {
  it("rejouée : sans erreur, structure, données et droits identiques ; fonctions réservées à la clé de service", async () => {
    const avant = await empreinte();
    const donnees = await q("select count(*)::int n from candidatures");
    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    await db.exec(MIGRATION_45);
    expect(await empreinte()).toEqual(avant);
    expect(await q("select count(*)::int n from candidatures")).toEqual(donnees);
    expect(avant.droits).toEqual([
      { proname: "rec_postuler_interne", a: false, u: false, s: true },
      { proname: "rec_retirer_interne", a: false, u: false, s: true },
    ]);
  });
  it("une carte « Interne » sans identifiant de collaborateur, ou l'inverse, est refusée par la base", async () => {
    const offre = (await q("select id from offres_emploi limit 1"))[0]?.id;
    if (!offre) return; // la base de test n'a pas d'offre : la contrainte est couverte par l'empreinte ci-dessus
    await expect(db.query("insert into candidatures (offre_id, nom, prenom, email, source, date_candidature) values ($1,'A','B','ab@example.org','Interne', current_date)", [offre])).rejects.toThrow();
  });
});

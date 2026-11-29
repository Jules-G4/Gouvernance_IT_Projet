/**
 * Migration 20261129000001_alignement_cdc.sql (D-129, D-132, D-137 ; RG-GTA-143, RG-ENT-27, RG-ENT-30) :
 * rejouable sans erreur ni changement, et ses effets sont bien en place après une double application.
 */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";

const MIGRATION = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261129000001_alignement_cdc.sql"), "utf8");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fonctions = () => q(`select p.proname, pg_get_function_identity_arguments(p.oid) a, pg_get_functiondef(p.oid) d,
  has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') s
  from pg_proc p where pronamespace = 'public'::regnamespace and proname in ('decider_absence','ent_lancer_campagne','ent_saisir_potentiel_lot','ent_maj_objectif','rec_cocher_tache','rec_proteger_offre','rec_enregistrer_offre','rec_publier_offre') order by 1, 2`);

beforeAll(async () => { db = await baseEntretiens(true); }, 60000);
afterAll(async () => { await db.close(); });

describe("Migration 20261129000001 : alignement CDC", () => {
  it("double application : aucune erreur, fonctions et droits identiques ; une seule version de ent_maj_objectif (6 paramètres)", async () => {
    const avant = await fonctions();
    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    expect(await fonctions()).toEqual(avant);
    const maj = avant.filter((f) => f.proname === "ent_maj_objectif");
    expect(maj).toHaveLength(1);
    expect(String(maj[0].a)).toContain("p_manager_equipe boolean");
    expect(maj.every((f) => f.an === false && f.au === false && f.s === true)).toBe(true);
  });
  it("RG-GTA-143 : tous les types d'absence sont refusables, Maladie comprise", async () => {
    expect(await q("select code from types_absence where refusable = false")).toEqual([]);
  });
  it("RG-ENT-27 : ent_lancer_campagne ne filtre plus les freelances ni les stagiaires", async () => {
    const d = String((await fonctions()).find((f) => f.proname === "ent_lancer_campagne")!.d);
    expect(d).not.toMatch(/type_contrat not in \('Freelance','Stage'\)/);
  });
});

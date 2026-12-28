/**
 * Migration 20261124000001 rejouable (ANO-D097-01) : une seconde application, par exemple après un échec partiel
 * rejoué à la main dans l'éditeur SQL, ne produit aucune erreur et ne change ni les données ni la structure.
 * Règles concernées : RG-ENT-21 à 26 (structure inchangée), D-097, D-098.
 */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

const RACINE = path.resolve(__dirname, "..");

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
// La migration des modèles (E-01a) reprend la fonction de suppression et la contrainte du journal : on la rejoue après, comme en production (ordre des noms)
const MIGRATION_MODELES = readFileSync(path.join(RACINE, "supabase", "migrations", "20261214000070_entretiens_modeles.sql"), "utf8");
const MIGRATION_REDUIRE = readFileSync(path.join(RACINE, "supabase", "migrations", "20261214000110_entretiens_objectifs_reduire.sql"), "utf8");
// Les migrations suivantes du module C reprennent la même contrainte du journal : rejouées aussi, dans l'ordre des noms
const MIGRATIONS_JOURNAL = ["20261218000100_potentiel_corrections.sql", "20261218000200_journal_departs_consultes.sql"].map((f) => readFileSync(path.join(RACINE, "supabase", "migrations", f), "utf8"));
// Le lot « Piloter » (RG-ENT-89 à 93, D-672) redéfinit le déclencheur de protection et la contrainte du journal : on le rejoue aussi après, dans l'ordre des noms
const MIGRATION_PILOTER = readFileSync(path.join(RACINE, "supabase", "migrations", "20261228000100_piloter_entretiens.sql"), "utf8");
// L'avis interne (RG-ENT-99, D-673) reprend aussi la contrainte du journal : rejoué après, dans l'ordre des noms
const MIGRATION_AVIS = readFileSync(path.join(RACINE, "supabase", "migrations", "20261228000200_avis_interne.sql"), "utf8");
const MIGRATION = readFileSync(path.join(RACINE, "supabase", "migrations", "20261124000001_campagnes_modifiables_lots.sql"), "utf8");

async function empreinte() {
  const contraintes = await q(`select conrelid::regclass::text t, conname, pg_get_constraintdef(oid) d from pg_constraint
    where connamespace = 'public'::regnamespace and conrelid::regclass::text in ('campagnes_entretien','entretiens','journal_entretiens','lots_potentiel','relances_evaluateurs') order by 1, 2`);
  const declencheurs = await q(`select tgrelid::regclass::text t, tgname from pg_trigger where not tgisinternal and tgrelid::regclass::text in ('campagnes_entretien','entretiens') order by 1, 2`);
  const politiques = await q(`select tablename, policyname, cmd, qual from pg_policies where schemaname='public' and tablename in ('journal_entretiens','relances_evaluateurs','lots_potentiel') order by 1, 2`);
  const colonnes = await q(`select table_name, column_name from information_schema.columns where table_schema='public' and table_name in ('campagnes_entretien','entretiens','journal_entretiens','lots_potentiel','relances_evaluateurs') order by 1, 2`);
  const fonctions = await q(`select p.proname, pg_get_functiondef(p.oid) d from pg_proc p where pronamespace='public'::regnamespace and proname like 'ent\\_%' order by 1`);
  const droits = await q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') u, has_function_privilege('service_role', p.oid, 'execute') s
    from pg_proc p where pronamespace='public'::regnamespace and proname like 'ent\\_%' order by 1`);
  return { contraintes, declencheurs, politiques, colonnes, fonctions, droits };
}

beforeAll(async () => { db = await baseEntretiens(true); }, 60000);
afterAll(async () => { await db.close(); });

describe("Migration 20261124000001 : double application (ANO-D097-01)", () => {
  it("rejouée sur une base déjà remplie : sans erreur, données et structure identiques, droits des fonctions inchangés", async () => {
    const ev = await evaluateurs(db);
    const c = (await q("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Rejeu", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "VENTES" })]))[0].r as { id: string };
    await db.query("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH')", [c.id, JSON.stringify(ev)]);
    await db.query("select ent_preparer_lot($1, 2, 1091)", ["a".repeat(64)]);
    const donneesAvant = { camp: await q("select * from campagnes_entretien order by id"), ent: await q("select id, statut, statut_avant_annulation from entretiens order by id"), lots: await q("select jeton, nb_lignes from lots_potentiel") };
    const avant = await empreinte();

    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    await db.exec(MIGRATION_MODELES);
    for (const m of MIGRATIONS_JOURNAL) await db.exec(m);
    await db.exec(MIGRATION_PILOTER);   // idem : rejouable (RG-ENT-89 à 93)
    await db.exec(MIGRATION_AVIS);      // idem : rejouable (RG-ENT-99)
    await db.exec(MIGRATION_REDUIRE);   // rejouée après les modèles (elle redéfinit ent_modele_dupliquer) : 110 est aussi rejouable

    expect(await empreinte()).toEqual(avant);
    expect({ camp: await q("select * from campagnes_entretien order by id"), ent: await q("select id, statut, statut_avant_annulation from entretiens order by id"), lots: await q("select jeton, nb_lignes from lots_potentiel") }).toEqual(donneesAvant);
    // Exception : deux fonctions de texte fictif (immutable, sans lecture de données ni security definer, migration 20261215000220) restent exécutables
    const TEXTES_FICTIFS = ["ent_demo_activite", "ent_demo_formation"];
    expect(avant.droits.filter((d) => !TEXTES_FICTIFS.includes(String(d.proname))).every((d) => d.a === false && d.u === false && d.s === true)).toBe(true);
  });
  it("après rejeu, les garde-fous fonctionnent toujours : une campagne annulée reste figée, la suppression directe reste refusée", async () => {
    const id = (await q("select id from campagnes_entretien where nom='Rejeu'"))[0].id as string;
    const conf = (await q("select ent_compter_campagne($1) as r", [id]))[0].r;
    const r = (await q("select ent_annuler_campagne($1, 'reorganisation', null, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify(conf)]))[0].r as { ok: boolean };
    expect(r.ok).toBe(true);
    await expect(db.query("update campagnes_entretien set nom='X' where id=$1", [id])).rejects.toThrow(/annulée/);
    await expect(db.query("delete from campagnes_entretien where id=$1", [id])).rejects.toThrow(/Suppression interdite/);
  });
});

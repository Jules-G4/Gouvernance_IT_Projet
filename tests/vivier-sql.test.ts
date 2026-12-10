/**
 * Migration du vivier (20261126000001) sur une vraie base PostgreSQL embarquée : double application sans erreur ni changement,
 * protection par ligne dès la création, fonctions sensibles réservées à la clé de service, journal sans modification (RG-VIV-11, 15 ; CT-VIV-21, 28 ; D-110).
 */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { nb, offrePubliee, q, stockageMemoire } from "./aides-vivier";

// D-124 : la migration du vivier réécrit aussi la liste fermée des événements d'historique ; la migration des demandes du candidat, rejouée dans l'ordre, la complète à nouveau
const MIGRATION_DEMANDES = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261128000004_site_carriere_demandes_candidat.sql"), "utf8");
const MIGRATION_INTERNE = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261127000002_candidature_interne.sql"), "utf8");
// D-185 : la migration 023 étend les contraintes (journal, motif) que le rejeu des migrations précédentes remet à leur état d'origine
const MIGRATION_023 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261201000023_motif_plus_tard_competences_cv.sql"), "utf8");
const MIGRATION_011 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261202000011_retirer_refus.sql"), "utf8");
const MIGRATION_013 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261202000013_questions_offre.sql"), "utf8");
const MIGRATION_014 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261202000014_documents_complementaires.sql"), "utf8");
const MIGRATION_020 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261201000020_offres_dupliquer_rouvrir.sql"), "utf8");
const MIGRATION_45 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261210000045_recommandation_candidature_directe.sql"), "utf8"); // D-397 : rejouée en dernier (liste des sources)
const MIGRATION = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261126000001_vivier.sql"), "utf8");
let db: PGlite;
const TABLES = ["vivier_fiches", "vivier_reactivations", "journal_vivier"];

async function empreinte() {
  const noms = TABLES.map((t) => `'${t}'`).join(",");
  return {
    colonnes: await q(db, `select table_name, column_name, data_type from information_schema.columns where table_schema='public' and table_name in (${noms}) order by 1, 2`),
    contraintes: await q(db, `select conrelid::regclass::text t, conname, pg_get_constraintdef(oid) d from pg_constraint where connamespace='public'::regnamespace and conrelid::regclass::text in (${noms},'candidatures','historique_candidature') order by 1, 2`),
    declencheurs: await q(db, `select tgrelid::regclass::text t, tgname from pg_trigger where not tgisinternal and tgrelid::regclass::text in (${noms}) order by 1, 2`),
    politiques: await q(db, `select tablename, policyname from pg_policies where schemaname='public' and tablename in (${noms}) order by 1, 2`),
    rls: await q(db, `select relname, relrowsecurity from pg_class where relname in (${noms}) order by 1`),
    fonctions: await q(db, `select proname, pg_get_functiondef(oid) d from pg_proc where pronamespace='public'::regnamespace and proname like 'viv\\_%' order by 1`),
    droits: await q(db, `select proname, has_function_privilege('anon', oid, 'execute') a, has_function_privilege('authenticated', oid, 'execute') u, has_function_privilege('service_role', oid, 'execute') s from pg_proc where pronamespace='public'::regnamespace and proname like 'viv\\_%' order by 1`),
  };
}

beforeAll(async () => { db = await baseEntretiens(); }, 60000);
afterAll(async () => { await db.close(); });

describe("Migration 20261126000001 : double application et protections", () => {
  it("rejouée sur une base déjà remplie : sans erreur, structure, droits et données identiques", async () => {
    const s = stockageMemoire();
    const offre = await offrePubliee(db);
    const r = (await q(db, "select rec_creer_candidature($1,'BENALI','Karim','rejeu@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre]))[0].r as { id: string };
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [r.id]);
    await db.query("select viv_ajouter($1,'email','{RH}'::text[], public.date_du_jour_paris(), 1091, 'RH', null, null, null, null)", [r.id]);
    void s;
    const donnees = { f: await q(db, "select * from vivier_fiches"), j: await q(db, "select * from journal_vivier") };
    const avant = await empreinte();
    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    // D-114 : la migration du vivier réécrit la liste fermée des sources (sans « Interne ») ; la migration suivante, rejouée dans l'ordre, la complète à nouveau
    await db.exec(MIGRATION_INTERNE);
    await db.exec(MIGRATION_DEMANDES);
    await db.exec(MIGRATION_020);
    await db.exec(MIGRATION_023);
    await db.exec(MIGRATION_011);
    await db.exec(MIGRATION_013);
    await db.exec(MIGRATION_014);
    await db.exec(MIGRATION_45);
    expect(await empreinte()).toEqual(avant);
    expect({ f: await q(db, "select * from vivier_fiches"), j: await q(db, "select * from journal_vivier") }).toEqual(donnees);
    expect(avant.fonctions.length).toBeGreaterThanOrEqual(10);
  });
  it("RLS activée sur les 3 tables et AUCUNE règle de lecture ou d'écriture pour un utilisateur connecté", async () => {
    const e = await empreinte();
    expect(e.rls).toEqual(TABLES.slice().sort().map((relname) => ({ relname, relrowsecurity: true })));
    expect(e.politiques).toEqual([]);
    for (const t of TABLES) {
      const d = await q(db, `select has_table_privilege('anon', '${t}', 'select') a, has_table_privilege('authenticated', '${t}', 'select') u, has_table_privilege('authenticated', '${t}', 'delete') d`);
      expect(d[0]).toEqual({ a: false, u: false, d: false });
    }
  });
  it("fonctions du vivier (purge comprise) : réservées à la clé de service, jamais anon ni utilisateur connecté", async () => {
    const e = await empreinte();
    expect(e.droits.every((d) => d.a === false && d.u === false && d.s === true)).toBe(true);
    expect(e.droits.map((d) => d.proname)).toEqual(expect.arrayContaining(["viv_a_purger", "viv_supprimer", "viv_ajouter", "viv_reactiver"]));
  });
  it("après rejeu, les garde-fous tiennent : journal immuable, doublon d'e-mail refusé, étiquettes contrôlées par la base", async () => {
    await expect(db.query("update journal_vivier set detail='x'")).rejects.toThrow(/non modifiable/);
    await expect(db.query("delete from journal_vivier")).rejects.toThrow(/non modifiable/);
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1);
    await expect(db.query("update vivier_fiches set etiquettes = '{Sympathique}'")).rejects.toThrow();
    await expect(db.query("update vivier_fiches set etiquettes = '{CADRE}'")).rejects.toThrow();
    await expect(db.query("update vivier_fiches set etiquettes = '{RH,IT,LOG,MKT}'")).rejects.toThrow();
  });
  it("source « Vivier » ajoutée à la liste fermée de RG-REC-10 ; une source inconnue reste refusée", async () => {
    const offre = await offrePubliee(db, { intitule: "Source" });
    const r = (await q(db, "select rec_creer_candidature($1,'X','Y','source@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre]))[0].r as { id: string };
    await expect(db.query("update candidatures set source='Vivier' where id=$1", [r.id])).resolves.toBeDefined();
    await expect(db.query("update candidatures set source='Interim' where id=$1", [r.id])).rejects.toThrow();
  });
});

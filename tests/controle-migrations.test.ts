/**
 * Contrôle des migrations (supabase/controle-migrations.sql) : rejoué sur une vraie base PostgreSQL embarquée.
 * Toutes les migrations appliquées → « OK » ; une migration omise → « À REJOUER » avec ce qui manque ; jamais d'erreur.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const RACINE = path.resolve(__dirname, "..", "supabase");
const CONTROLE = readFileSync(path.join(RACINE, "controle-migrations.sql"), "utf8");
const FICHIERS = readdirSync(path.join(RACINE, "migrations")).sort();

async function baseAvec(omises: string[]): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of FICHIERS) {
    if (omises.some((o) => f.startsWith(o))) continue;
    try { await db.exec(readFileSync(path.join(RACINE, "migrations", f), "utf8")); } catch { /* migration dépendante d'une omise */ }
  }
  return db;
}
const lignes = async (db: PGlite) => (await db.query(CONTROLE)).rows as { migration: string; "état": string; "ce qui manque": string }[];

describe("Contrôle des migrations", () => {
  it("toutes les migrations appliquées : verdict OK et une ligne OK par migration", async () => {
    const db = await baseAvec([]);
    const l = await lignes(db);
    expect(l).toHaveLength(FICHIERS.length + 1);
    expect(l[0].migration).toBe("VERDICT GLOBAL");
    expect(l[0]["état"]).toBe("OK");
    expect(l.slice(1).every((x) => x["état"] === "OK")).toBe(true);
    await db.close();
  });

  it("migration valideurs_connus omise (cas de la recette) : à rejouer, colonne nommée", async () => {
    const db = await baseAvec(["20261119000002"]);
    const l = await lignes(db);
    expect(l[0]["état"]).toBe("À REJOUER");
    const ko = l.slice(1).filter((x) => x["état"] === "À REJOUER");
    expect(ko).toHaveLength(1);
    expect(ko[0].migration).toBe("20261119000002_absences_valideurs_connus");
    expect(ko[0]["ce qui manque"]).toContain("demandes_absence.valideurs_connus");
    await db.close();
  });

  it("tables manquantes : aucune erreur, les migrations concernées sont à rejouer", async () => {
    const db = await baseAvec(["20261119000001"]);
    const l = await lignes(db);
    expect(l[0]["état"]).toBe("À REJOUER");
    expect(l.find((x) => x.migration.startsWith("20261119000001"))?.["état"]).toBe("À REJOUER");
    await db.close();
  });

  it("une fonction remplacée par une migration plus récente est détectée (20261120000004)", async () => {
    const db = await baseAvec(["20261120000004"]);
    const ko = (await lignes(db)).slice(1).filter((x) => x["état"] === "À REJOUER");
    expect(ko.map((x) => x.migration)).toEqual(["20261120000004_absences_corrections_recette"]);
    await db.close();
  });

  it("D-124 : le texte d'information version 3 omis (migration 20261128000003) est détecté, rien d'autre n'est à rejouer", async () => {
    const db = await baseAvec(["20261128000003"]);
    const ko = (await lignes(db)).slice(1).filter((x) => x["état"] === "À REJOUER");
    expect(ko.map((x) => x.migration)).toEqual(["20261128000003_site_carriere_texte_version_3"]);
    expect(ko[0]["ce qui manque"]).toContain("version 3");
    await db.close();
  });
  it("D-124 : les demandes du candidat omises (migration 20261128000004) sont détectées avec ce qui manque", async () => {
    const db = await baseAvec(["20261128000004"]);
    const ko = (await lignes(db)).slice(1).filter((x) => x["état"] === "À REJOUER");
    expect(ko.map((x) => x.migration)).toEqual(["20261128000004_site_carriere_demandes_candidat"]);
    expect(ko[0]["ce qui manque"]).toMatch(/car_rectifier|car_effacer_cv/);
    await db.close();
  });
});

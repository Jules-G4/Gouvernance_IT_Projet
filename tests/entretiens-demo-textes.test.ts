// @vitest-environment node
/** Textes cohérents de l'historique fictif (RG-ENT-69, migration 220) : plus de « fictif », phrases qui reprennent le poste, la note et le statut ; idempotent ; entretiens toujours protégés. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => {
  db = await baseEntretiens();
  const ev = JSON.stringify(await evaluateurs(db));
  await db.query("select ent_charger_demo($1::jsonb)", [ev]);
  await db.query("select ent_charger_demo_historique($1::jsonb)", [ev]);
}, 90000);
afterAll(async () => { await db.close(); });

describe("Textes cohérents de l'historique fictif", () => {
  it("la réécriture remplace tous les textes « fictif » et reprend le poste de la personne", async () => {
    expect(Number((await q("select count(*)::int n from entretiens where bilan_evaluateur like 'Bilan fictif%'"))[0].n)).toBeGreaterThan(50);
    const r = (await q("select ent_demo_reecrire_textes() as r"))[0].r as { ok: boolean; entretiens: number };
    expect(r.ok).toBe(true);
    expect(r.entretiens).toBeGreaterThan(50);
    expect(Number((await q("select count(*)::int n from entretiens where bilan_evaluateur like '%fictif%' or bilan_evalue like '%fictif%' or commentaire_evalue like '%fictif%'"))[0].n)).toBe(0);
    expect(Number((await q("select count(*)::int n from entretien_competences where commentaire like '%fictif%'"))[0].n)).toBe(0);
    const x = (await q(`select e.bilan_evaluateur t, c.intitule_poste p, c.prenom from entretiens e join collaborateurs c on c.id_collaborateur = e.id_evalue where e.id_evalue = 1013 and e.statut = 'signe' limit 1`))[0];
    expect(x.t as string).toContain(x.p as string);
    expect(x.t as string).toContain(x.prenom as string);
  });
  it("le commentaire d'une compétence suit la note (5 = référence, 2 = fragile)", async () => {
    expect(Number((await q("select count(*)::int n from entretien_competences where note = 5 and commentaire not like 'Maîtrise très solide%'"))[0].n)).toBe(0);
    expect(Number((await q("select count(*)::int n from entretien_competences where note = 2 and commentaire not like '%reste fragile%'"))[0].n)).toBe(0);
  });
  it("idempotente, et les protections d'un entretien signé sont rétablies", async () => {
    expect(((await q("select ent_demo_reecrire_textes() as r"))[0].r as { entretiens: number }).entretiens).toBe(0);
    await expect(db.query("update entretiens set bilan_evaluateur = 'modif' where statut = 'signe'")).rejects.toThrow();
    await expect(db.query("update historique_objectifs set commentaire = 'x'")).rejects.toThrow();
  });
});

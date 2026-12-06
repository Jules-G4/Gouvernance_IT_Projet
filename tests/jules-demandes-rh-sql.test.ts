// @vitest-environment node
/** D-341 (Jules J2) : migration 40 jouée sur PGlite : limite de 5 demandes en cours, transitions, jamais sa propre demande, purge à 12 mois. */
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let db: PGlite;
const appel = async (sql: string, p: unknown[] = []) => ((await db.query<{ r: { ok: boolean; code?: string; id?: string } }>(sql, p)).rows[0].r);
const demander = (auteur: number, msg = "Ma question pour la RH") => appel("select public.jules_demander_rh($1, 'Auteur', 'absences', $2, '/absences') r", [auteur, msg]);
const traiter = (id: string, statut: string, rh = 1091) => appel("select public.jules_traiter_demande_rh($1, $2, $3, 'RH') r", [id, statut, rh]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(readFileSync("supabase/migrations/20261206000040_jules_demandes_rh.sql", "utf8"));
}, 60000);
afterAll(async () => { await db.close(); });

describe("jules_demandes_rh (D-341)", () => {
  it("5 demandes en cours au plus par personne", async () => {
    for (let i = 0; i < 5; i++) expect((await demander(1004)).ok).toBe(true);
    expect(await demander(1004)).toMatchObject({ ok: false, code: "JULES_DEMANDE_LIMITE" });
    expect((await demander(1002)).ok).toBe(true);
  });
  it("transitions envoyée → prise en charge → traitée, pas de retour, jamais sa propre demande", async () => {
    const { id } = await demander(1091);
    expect(await traiter(id!, "traitee", 1091)).toMatchObject({ ok: false, code: "JULES_DEMANDE_SOI" });
    const d = (await db.query<{ id: string }>("select id from jules_demandes_rh where auteur_id = 1002")).rows[0].id;
    expect((await traiter(d, "prise_en_charge")).ok).toBe(true);
    expect(await traiter(d, "prise_en_charge")).toMatchObject({ ok: false, code: "JULES_DEMANDE_ETAT" });
    expect((await traiter(d, "traitee")).ok).toBe(true);
    expect(await traiter(d, "traitee")).toMatchObject({ ok: false, code: "JULES_DEMANDE_ETAT" });
    expect(await traiter("11111111-1111-4111-8111-111111111111", "traitee")).toMatchObject({ ok: false, code: "JULES_DEMANDE_INTROUVABLE" });
  });
  it("une demande traitée libère une place ; message trop court refusé par la table", async () => {
    const d = (await db.query<{ id: string }>("select id from jules_demandes_rh where auteur_id = 1004 limit 1")).rows[0].id;
    expect((await traiter(d, "traitee")).ok).toBe(true);
    expect((await demander(1004)).ok).toBe(true);
    await expect(demander(1003, "court")).rejects.toThrow();
  });
  it("purge : une demande de plus de 12 mois est supprimée au prochain envoi", async () => {
    await db.exec("update jules_demandes_rh set cree_le = now() - interval '13 months' where auteur_id = 1002");
    await demander(1005);
    expect((await db.query("select 1 from jules_demandes_rh where auteur_id = 1002")).rows).toHaveLength(0);
  });
});

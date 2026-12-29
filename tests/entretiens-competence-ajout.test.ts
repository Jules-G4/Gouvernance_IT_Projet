// @vitest-environment node
/** RG-ENT-47 : l'évaluateur ajoute une compétence (Brouillon ou En cours) ; ni l'évalué, ni un tiers ; pas de doublon ; 20 au plus ; figé ensuite (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string;
const ajouter = (auteur: number, nom: string) => fn("select ent_competence_ajouter($1, $2, 'P', $3) as r", [id, auteur, nom]);

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 ajout", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "tous", population_valeur: null })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  id = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1042", [c.id]))[0].id as string;
}, 60000);
afterAll(async () => { await db.close(); });

describe("Ajout d'une compétence par l'évaluateur (RG-ENT-47)", () => {
  it("l'évaluateur (1046) ajoute « Gestion de la relation client » ; l'évalué (1042) et un tiers (1004) sont refusés", async () => {
    expect(await ajouter(1042, "Autre")).toMatchObject({ ok: false, code: "ENT_INTROUVABLE" });
    expect(await ajouter(1004, "Autre")).toMatchObject({ ok: false, code: "ENT_INTROUVABLE" });
    const avant = Number((await q("select count(*)::int n from entretien_competences where entretien_id=$1", [id]))[0].n);
    expect(await ajouter(1046, "  Gestion de la relation client ")).toMatchObject({ ok: true });
    const l = await q("select competence, note from entretien_competences where entretien_id=$1 order by rang desc limit 1", [id]);
    expect(l[0]).toEqual({ competence: "Gestion de la relation client", note: null });
    expect(Number((await q("select count(*)::int n from entretien_competences where entretien_id=$1", [id]))[0].n)).toBe(avant + 1);
  });
  it("doublon (casse ignorée) et nom vide ou trop long refusés", async () => {
    expect(await ajouter(1046, "gestion de la RELATION client")).toMatchObject({ ok: false, code: "ENT_COMPETENCE_DOUBLON" });
    expect(await ajouter(1046, "   ")).toMatchObject({ ok: false, code: "ENT_COMPETENCE_LIBELLE" });
    expect(await ajouter(1046, "x".repeat(101))).toMatchObject({ ok: false, code: "ENT_COMPETENCE_LIBELLE" });
  });
  it("20 compétences au plus", async () => {
    let r: Record<string, unknown> = { ok: true };
    for (let i = 0; i < 25 && r.ok; i++) r = await ajouter(1046, `Compétence ${i}`);
    expect(r).toMatchObject({ ok: false, code: "ENT_COMPETENCE_MAX" });
    expect(Number((await q("select count(*)::int n from entretien_competences where entretien_id=$1", [id]))[0].n)).toBe(20);
  });
  it("entretien soumis : figé", async () => {
    await db.query("alter table entretiens disable trigger all");
    await db.query("update entretiens set statut='soumis', soumis_le=now() where id=$1", [id]);
    await db.query("alter table entretiens enable trigger all");
    await db.query("delete from entretien_competences where entretien_id=$1 and rang = (select max(rang) from entretien_competences where entretien_id=$1)", [id]).catch(() => null);
    expect(await ajouter(1046, "Trop tard")).toMatchObject({ ok: false, code: "ENT_FIGE" });
  });
});

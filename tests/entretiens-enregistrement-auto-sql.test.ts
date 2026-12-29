// @vitest-environment node
/** RG-ENT-93 (D-672, matrice 11.14 PIL-11) : enregistrement automatique : mêmes contrôles, aucun changement de statut, aucune trace, version la plus récente gagne (PGlite). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string;
let evaluateur: number;
let evalue: number;
const manuel = (auteur: number, v: object) => fn("select ent_enregistrer($1,$2,'P',$3::jsonb) as r", [id, auteur, JSON.stringify(v)]);
const auto = (auteur: number, v: object, attendu: string | null) => fn("select ent_enregistrer_auto($1,$2,'P',$3::jsonb,$4) as r", [id, auteur, JSON.stringify(v), attendu]);
const modifieLe = async () => String((await q("select modifie_le::text as m from entretiens where id=$1", [id]))[0].m);
const traces = async () => Number((await q("select count(*)::int as n from journal_entretiens where evenement='entretien_enregistre'"))[0].n);

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 auto", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "RH" })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  const l = (await q("select id, id_evaluateur, id_evalue from entretiens where campagne_id=$1 limit 1", [c.id]))[0];
  id = l.id as string; evaluateur = l.id_evaluateur as number; evalue = l.id_evalue as number;
}, 60000);
afterAll(async () => { await db.close(); });

describe("RG-ENT-93 : enregistrement automatique", () => {
  it("refusé en Brouillon (il changerait le statut) ; après la première saisie manuelle, accepté sans trace et sans changer le statut", async () => {
    expect(await auto(evaluateur, { bilan_evaluateur: "Début" }, await modifieLe())).toMatchObject({ ok: false, code: "ENT_AUTO_STATUT" });
    expect((await manuel(evaluateur, { bilan_evaluateur: "Début" })).ok).toBe(true);
    expect((await q("select statut from entretiens where id=$1", [id]))[0].statut).toBe("en_cours");
    const avant = await traces();
    const r = await auto(evaluateur, { bilan_evaluateur: "Début, suite" }, await modifieLe());
    expect(r.ok).toBe(true);
    expect((await q("select bilan_evaluateur, statut from entretiens where id=$1", [id]))[0]).toMatchObject({ bilan_evaluateur: "Début, suite", statut: "en_cours" });
    expect(await traces()).toBe(avant);                                     // aucune trace par passage
    expect((await manuel(evaluateur, { bilan_evaluateur: "Manuel" })).ok).toBe(true);
    expect(await traces()).toBe(avant + 1);                                 // l'enregistrement manuel garde sa trace
  });
  it("version la plus récente gagne : date périmée refusée, rien d'écrasé", async () => {
    const vue = await modifieLe();
    expect((await manuel(evaluateur, { bilan_evaluateur: "Ailleurs" })).ok).toBe(true);
    expect(await auto(evaluateur, { bilan_evaluateur: "Ancien onglet" }, vue)).toMatchObject({ ok: false, code: "ENT_MODIFIE_AILLEURS" });
    expect(await auto(evaluateur, { bilan_evaluateur: "Sans date" }, null)).toMatchObject({ ok: false, code: "ENT_MODIFIE_AILLEURS" });
    expect((await q("select bilan_evaluateur from entretiens where id=$1", [id]))[0].bilan_evaluateur).toBe("Ailleurs");
  });
  it("mêmes contrôles de rôle : un tiers est refusé, la personne évaluée ne peut pas écrire les sections du manager, entretien Soumis refusé", async () => {
    expect(await auto(1002 === evaluateur ? 1004 : 1002, { bilan_evaluateur: "x" }, await modifieLe())).toMatchObject({ ok: false });
    expect(await auto(evalue, { bilan_evaluateur: "Je me note" }, await modifieLe())).toMatchObject({ ok: false });
    expect((await q("select bilan_evaluateur from entretiens where id=$1", [id]))[0].bilan_evaluateur).toBe("Ailleurs");
    await db.query("set session_replication_role = replica"); await db.query("update entretiens set statut='soumis', soumis_le=now() where id=$1", [id]); await db.query("set session_replication_role = origin");
    expect(await auto(evaluateur, { bilan_evaluateur: "Trop tard" }, await modifieLe())).toMatchObject({ ok: false, code: "ENT_AUTO_STATUT" });
  });
});

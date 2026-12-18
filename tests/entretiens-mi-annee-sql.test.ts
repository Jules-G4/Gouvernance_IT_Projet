// @vitest-environment node
/** RG-ENT-58 : un point d'étape de mi-année se soumet sans objectifs, notes ni évaluation globale (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string;

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Mi-année 2027", type_campagne: "mi_annee", date_debut: "2027-06-01", date_cloture: "2027-07-15", services: ["VENTES"] })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  id = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1042", [c.id]))[0].id as string;
}, 60000);
afterAll(async () => { await db.close(); });

describe("Point d'étape de mi-année (RG-ENT-58)", () => {
  it("le contrôle de soumission est vide pour la mi-année, alors que l'annuel exige objectifs, notes et évaluation", async () => {
    expect(await fn("select ent_controler_soumission($1) as r", [id])).toEqual({ ok: true });
  });
  it("l'évaluateur (1046) soumet son point d'étape avec un bilan seulement", async () => {
    expect((await fn("select ent_enregistrer($1, 1046, 'P', $2::jsonb) as r", [id, JSON.stringify({ bilan_evaluateur: "Bon début d'année." })])).ok).toBe(true);
    expect(await fn("select ent_soumettre($1, 1046, 'P') as r", [id])).toMatchObject({ ok: true });
  });
});

describe("Relance des évaluateurs sélectionnés (RG-ENT-60)", () => {
  it("seuls les évaluateurs choisis sont relancés, une fois par jour, RH seule", async () => {
    const camp = (await q("select campagne_id from entretiens where id=$1", [id]))[0].campagne_id as string;
    await db.query("update campagnes_entretien set date_cloture = '2027-07-15' where id = $1", [camp]).catch(() => undefined);
    expect(await fn("select ent_relancer_evaluateurs_selection($1, '2027-08-01', array[1046], 1046, 'P') as r", [camp])).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    const r1 = await fn("select ent_relancer_evaluateurs_selection($1, '2027-08-01', array[1046], 1091, 'RH') as r", [camp]);
    expect(r1).toMatchObject({ ok: true, envoyees: 1 });
    expect(await fn("select ent_relancer_evaluateurs_selection($1, '2027-08-01', array[1046], 1091, 'RH') as r", [camp])).toMatchObject({ ok: true, envoyees: 0, deja: 1 });
    expect(await fn("select ent_relancer_evaluateurs_selection($1, '2027-08-01', array[9999], 1091, 'RH') as r", [camp])).toMatchObject({ ok: false, code: "ENT_PAS_EN_RETARD" });
    expect(await fn("select ent_relancer_evaluateurs_selection($1, '2027-07-01', array[1046], 1091, 'RH') as r", [camp])).toMatchObject({ ok: false, code: "ENT_PAS_EN_RETARD" });
  });
});

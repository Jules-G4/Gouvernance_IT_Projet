// @vitest-environment node
/** Mi-année étendue à tous, campagne de parcours et potentiels manquants (Q-ENT-18, migration 240) : volumes, statuts, cohérence, idempotence. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const n = async (sql: string) => Number((await q(sql))[0].n);
beforeAll(async () => {
  db = await baseEntretiens();
  const ev = JSON.stringify(await evaluateurs(db));
  await db.query("select ent_charger_demo($1::jsonb)", [ev]);
  await db.query("select ent_charger_demo_historique($1::jsonb)", [ev]);
}, 90000);
afterAll(async () => { await db.close(); });

describe("Mi-année et parcours de démonstration", () => {
  it("étend la mi-année 2026 et crée la campagne de parcours", async () => {
    const r = (await q("select ent_charger_demo_mi_annee_parcours() r"))[0].r as { ok: boolean; mi_annee: number; parcours: number };
    expect(r.ok).toBe(true);
    expect(r.parcours).toBeGreaterThan(20);
    expect(await n("select count(*)::int n from campagnes_entretien where type_campagne = 'parcours' and nom = 'Entretien de parcours professionnel 2026'")).toBe(1);
    expect(await n("select count(*)::int n from campagnes_entretien where type_campagne = 'mi_annee' and population_type <> 'tous'")).toBe(0);
    expect(await n("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.type_campagne = 'parcours' and e.statut = 'signe'")).toBeGreaterThan(3);
    expect(await n("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.type_campagne = 'parcours' and e.statut = 'en_cours'")).toBeGreaterThan(3);
    expect(await n("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.type_campagne = 'mi_annee' and e.statut = 'signe'")).toBeGreaterThan(5);
    expect(await n("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.type_campagne = 'mi_annee' and e.statut <> 'signe'")).toBeGreaterThan(5);
  });
  it("les textes reprennent le poste et ne contiennent plus « fictif »", async () => {
    expect(await n("select count(*)::int n from entretiens where bilan_evaluateur like '%fictif%' and bilan_evaluateur like 'Parcours de%'")).toBe(0);
    const x = (await q("select e.bilan_evaluateur t, c.intitule_poste p from entretiens e join campagnes_entretien ca on ca.id = e.campagne_id join collaborateurs c on c.id_collaborateur = e.id_evalue where ca.type_campagne = 'parcours' and e.bilan_evaluateur is not null limit 1"))[0];
    expect(x.t as string).toContain(x.p as string);
  });
  it("jamais d'entretien pour soi-même, un freelance ou un stagiaire ; potentiels cohérents ; idempotente", async () => {
    expect(await n("select count(*)::int n from entretiens e join campagnes_entretien ca on ca.id = e.campagne_id where ca.type_campagne in ('parcours','mi_annee') and e.id_evalue = e.id_evaluateur")).toBe(0);
    expect(await n("select count(*)::int n from entretiens e join campagnes_entretien ca on ca.id = e.campagne_id join collaborateurs c on c.id_collaborateur = e.id_evalue where ca.type_campagne = 'parcours' and c.type_contrat in ('Freelance','Stage')")).toBe(0);
    expect(await n(`select count(*)::int n from entretiens e join campagnes_entretien ca on ca.id = e.campagne_id where ca.type_campagne = 'annuel' and e.statut = 'signe' and e.evaluation_globale is not null
                    and not exists (select 1 from potentiels p where p.id_collaborateur = e.id_evalue)`)).toBe(0);
    const r2 = (await q("select ent_charger_demo_mi_annee_parcours() r"))[0].r as { mi_annee: number; parcours: number; potentiels: number };
    expect(r2).toMatchObject({ mi_annee: 0, parcours: 0, potentiels: 0 });
  });
});

// @vitest-environment node
/** E-02a (suite), RG-ENT-45 (objectif à réduire) et RG-ENT-46 (objectifs types préremplis) : calcul pur et SQL (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pourcentAvancement, validerMesure } from "@/lib/entretiens/regles";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

describe("Objectif à réduire : % d'avancement (RG-ENT-45)", () => {
  const r = (realise: number) => pourcentAvancement("chiffre", { sens: "reduire", depart: 6, cible: 4, realise });
  it("absentéisme de 6 % à 4 % : 5 % = 50 %, 4 % = 100 %, 3 % = 150 % (dépassé), 7 % = 0 % (jamais négatif)", () => {
    expect(r(5)).toBe(50);
    expect(r(4)).toBe(100);
    expect(r(3)).toBe(150);
    expect(r(7)).toBe(0);
    expect(r(6)).toBe(0);
  });
  it("départ absent ou ≤ cible : pas de %", () => {
    expect(pourcentAvancement("chiffre", { sens: "reduire", depart: null, cible: 4, realise: 5 })).toBeNull();
    expect(pourcentAvancement("chiffre", { sens: "reduire", depart: 4, cible: 4, realise: 4 })).toBeNull();
  });
  it("sens « augmenter » (défaut) : calcul inchangé, 90 000 € sur 90 000 € = 100 %", () => {
    expect(pourcentAvancement("chiffre", { cible: 90000, realise: 45000 })).toBe(50);
    expect(pourcentAvancement("chiffre", { sens: "augmenter", cible: 90000, realise: 90000 })).toBe(100);
  });
  it("contrôle de la mesure : départ obligatoire et strictement supérieur à la cible, sens connu", () => {
    const base = { mode: "chiffre" as const, cible: 4, unite: "%", etapes: [] };
    expect(validerMesure({ ...base, sens: "reduire", depart: 6 })).toEqual({ ok: true });
    expect(validerMesure({ ...base, sens: "reduire", depart: null })).toEqual({ ok: false, code: "ENT_MESURE_DEPART" });
    expect(validerMesure({ ...base, sens: "reduire", depart: 4 })).toEqual({ ok: false, code: "ENT_MESURE_DEPART" });
    expect(validerMesure({ ...base, sens: "invalide" as never })).toEqual({ ok: false, code: "ENT_MESURE_SENS" });
    expect(validerMesure({ ...base })).toEqual({ ok: true });
  });
});

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string;

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 réduire", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "tous", population_valeur: null })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  id = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1042", [c.id]))[0].id as string;
  const comps = (await q("select rang from entretien_competences where entretien_id=$1 order by rang", [id])).map((x) => ({ rang: x.rang, note: 4, commentaire: "ok" }));
  const objs = [50, 50].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));
  expect((await fn("select ent_enregistrer($1, 1046, 'P', $2::jsonb) as r", [id, JSON.stringify({ bilan_evaluateur: "Bilan", competences: comps, objectifs: objs, evaluation_globale: 3 })])).ok).toBe(true);
}, 60000);
afterAll(async () => { await db.close(); });

describe("ent_pct et mesure « à réduire » en base (RG-ENT-45)", () => {
  it("ent_pct : mêmes résultats que le calcul pur", async () => {
    const pct = async (real: number) => (await q("select ent_pct('chiffre', 4, $1, 0, 0, null, 'reduire', 6) as p", [real]))[0].p;
    expect([await pct(5), await pct(4), await pct(3), await pct(7)]).toEqual([50, 100, 150, 0]);
    expect((await q("select ent_pct('chiffre', 90000, 45000, 0, 0, null) as p"))[0].p).toBe(50);
  });
  it("l'évaluateur règle un objectif à réduire (départ 6, cible 4, %) ; départ ≤ cible refusé ; sens inconnu refusé", async () => {
    const m = (o: object) => fn("select ent_mesures_enregistrer($1, 1046, $2::jsonb) as r", [id, JSON.stringify([{ rang: 1, mode: "chiffre", unite: "%", ...o }])]);
    expect(await m({ cible: 4, sens: "reduire", depart: 4 })).toMatchObject({ ok: false, code: "ENT_MESURE_DEPART" });
    expect(await m({ cible: 4, sens: "reduire" })).toMatchObject({ ok: false, code: "ENT_MESURE_DEPART" });
    expect(await m({ cible: 4, sens: "bizarre" })).toMatchObject({ ok: false, code: "ENT_MESURE_SENS" });
    expect(await m({ cible: 4, sens: "reduire", depart: 6 })).toMatchObject({ ok: true });
    expect((await q("select sens, depart, cible, unite from entretien_objectifs where entretien_id=$1 and rang=1", [id]))[0]).toMatchObject({ sens: "reduire", depart: "6", cible: "4", unite: "%" });
    expect(await m({ cible: 90000, unite: "€" })).toMatchObject({ ok: true });
    expect((await q("select sens, depart from entretien_objectifs where entretien_id=$1 and rang=1", [id]))[0]).toMatchObject({ sens: "augmenter", depart: null });
  });
});

describe("Objectifs types préremplis (RG-ENT-46)", () => {
  it("modèles de départ : Ventes propose « Chiffre d'affaires réalisé » en € à atteindre, Comptabilité « Délai de clôture mensuelle » en jours à réduire ; le qualitatif reste sans mesure", async () => {
    const v = await q("select o.mode_mesure, o.unite, o.sens from modele_objectifs o join modeles_formulaire m on m.id = o.modele_id where m.famille = 'VENTES' and o.intitule = 'Chiffre d''affaires réalisé'");
    expect(v[0]).toEqual({ mode_mesure: "chiffre", unite: "€", sens: "augmenter" });
    const c = await q("select o.mode_mesure, o.unite, o.sens from modele_objectifs o join modeles_formulaire m on m.id = o.modele_id where m.famille = 'COMPTA' and o.intitule = 'Délai de clôture mensuelle'");
    expect(c[0]).toEqual({ mode_mesure: "chiffre", unite: "jours", sens: "reduire" });
    expect((await q("select count(*)::int n from modele_objectifs where mode_mesure = 'chiffre' and sens is null"))[0].n).toBe(0);
  });
  it("RH seulement : un modèle non utilisé reçoit une mesure proposée ; 1004 (manager) refusé ; dupliquer la conserve", async () => {
    const m = await fn("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Test réduire", famille: "IT", type_campagne: "annuel", competences: ["Linux"], objectifs: [{ intitule: "Délai moyen", indicateur: "Jours" }, { intitule: "Qualité", indicateur: "Revue" }] })]);
    const mesures = JSON.stringify([{ mode: "chiffre", unite: "jours", sens: "reduire" }, { mode: "qualitatif" }]);
    expect(await fn("select ent_modele_mesures_enregistrer($1, 1004, $2::jsonb) as r", [m.id, mesures])).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await fn("select ent_modele_mesures_enregistrer($1, 1091, $2::jsonb) as r", [m.id, mesures])).toMatchObject({ ok: true });
    const copie = await fn("select ent_modele_dupliquer($1, 1091, 'RH') as r", [m.id]);
    const l = await q("select rang, mode_mesure, unite, sens from modele_objectifs where modele_id = $1 order by rang", [copie.id]);
    expect(l).toEqual([{ rang: 1, mode_mesure: "chiffre", unite: "jours", sens: "reduire" }, { rang: 2, mode_mesure: null, unite: null, sens: null }]);
  });
});

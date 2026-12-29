// @vitest-environment node
/** E-02a, RG-ENT-40 et 41 : mesure des objectifs, proposition de l'évalué, validation par l'évaluateur, historique (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const erreur = async (sql: string, p: unknown[] = []) => { try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; } };
const NOM = (id: number) => `P${id}`;
let ev: Record<string, number>;
let id: string;
let obj: string[] = [];

const enregistrer = (auteur: number, v: object) => fn("select ent_enregistrer($1, $2, $3, $4::jsonb) as r", [id, auteur, NOM(auteur), JSON.stringify(v)]);
const mesures = (auteur: number, m: object[]) => fn("select ent_mesures_enregistrer($1, $2, $3::jsonb) as r", [id, auteur, JSON.stringify(m)]);
const proposer = (o: string, auteur: number, v: object) => fn("select ent_avancement_enregistrer($1, $2, $3, $4::jsonb) as r", [o, auteur, NOM(auteur), JSON.stringify(v)]);
const decider = (o: string, auteur: number, d: string, motif: string | null = null) => fn("select ent_avancement_decider($1, $2, $3, $4, $5) as r", [o, auteur, NOM(auteur), d, motif]);
const etat = async (o: string) => (await q("select mode_mesure, cible, pct_valide, realise_valide from entretien_objectifs where id = $1", [o]))[0];

beforeAll(async () => {
  db = await baseEntretiens(true);
  ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 avancement", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "VENTES" })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  id = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1042", [c.id]))[0].id as string;
  const comps = (await q("select rang from entretien_competences where entretien_id=$1 order by rang", [id])).map((x) => ({ rang: x.rang, note: 4, commentaire: "ok" }));
  const objs = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));
  expect((await enregistrer(1046, { bilan_evaluateur: "Bilan", competences: comps, objectifs: objs, evaluation_globale: 3 })).ok).toBe(true);
}, 60000);
afterAll(async () => { await db.close(); });

describe("Mesure des objectifs (RG-ENT-40)", () => {
  it("par défaut qualitatif à 0 % ; seul l'évaluateur (1046) règle la mesure ; cible 0 et 2 étapes sont refusées", async () => {
    obj = (await q("select id from entretien_objectifs where entretien_id=$1 order by rang", [id])).map((x) => x.id as string);
    expect(await etat(obj[0])).toMatchObject({ mode_mesure: "qualitatif", pct_valide: 0 });
    const m = [{ rang: 1, mode: "chiffre", cible: 100000, unite: "€" }, { rang: 2, mode: "etapes", etapes: ["Cahier des charges", "Paramétrage", "Formation", "Mise en service"] }, { rang: 3, mode: "qualitatif" }];
    expect(await mesures(1042, m)).toMatchObject({ ok: false, code: "ENT_INTROUVABLE" });
    expect(await mesures(1046, [{ rang: 1, mode: "chiffre", cible: 0, unite: "€" }])).toMatchObject({ ok: false, code: "ENT_MESURE_CIBLE" });
    expect(await mesures(1046, [{ rang: 1, mode: "chiffre", cible: 5, unite: "kg" }])).toMatchObject({ ok: false, code: "ENT_MESURE_UNITE" });
    expect(await mesures(1046, [{ rang: 2, mode: "etapes", etapes: ["a", "b"] }])).toMatchObject({ ok: false, code: "ENT_MESURE_ETAPES" });
    expect(await mesures(1046, m)).toMatchObject({ ok: true });
    expect(await etat(obj[0])).toMatchObject({ mode_mesure: "chiffre", cible: "100000" });
    expect(Number((await q("select count(*) n from objectif_etapes where objectif_id=$1", [obj[1]]))[0].n)).toBe(4);
  });
  it("une nouvelle sauvegarde de l'entretien recrée les objectifs : la mesure se réapplique ensuite", async () => {
    const comps = (await q("select rang from entretien_competences where entretien_id=$1 order by rang", [id])).map((x) => ({ rang: x.rang, note: 4, commentaire: "ok" }));
    const objs = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));
    expect((await enregistrer(1046, { competences: comps, objectifs: objs })).ok).toBe(true);
    obj = (await q("select id from entretien_objectifs where entretien_id=$1 order by rang", [id])).map((x) => x.id as string);
    expect(await etat(obj[0])).toMatchObject({ mode_mesure: "qualitatif" });
    expect(await mesures(1046, [{ rang: 1, mode: "chiffre", cible: 100000, unite: "€" }, { rang: 2, mode: "etapes", etapes: ["Cahier des charges", "Paramétrage", "Formation", "Mise en service"] }])).toMatchObject({ ok: true });
  });
  it("avant la signature, aucune mise à jour d'avancement : objectifs pas encore suivis", async () => {
    expect(await proposer(obj[0], 1042, { realise: 10 })).toMatchObject({ ok: false, code: "ENT_OBJECTIF_CLOS" });
  });
});

describe("Proposition, validation, refus (RG-ENT-41)", () => {
  beforeAll(async () => {
    expect((await fn("select ent_soumettre($1, 1046, 'P1046') as r", [id])).ok).toBe(true);
    expect((await fn("select ent_prendre_connaissance($1, 1042, 'P1042') as r", [id])).ok).toBe(true);
    expect((await fn("select ent_finaliser($1, 1046, 'P1046') as r", [id])).ok).toBe(true);
  });
  it("la mesure est figée après la signature (mode, cible, étapes)", async () => {
    expect(await erreur("update entretien_objectifs set cible = 5 where id = $1", [obj[0]])).toMatch(/figée/);
    expect(await mesures(1046, [{ rang: 1, mode: "qualitatif" }])).toMatchObject({ ok: false, code: "ENT_FIGE" });
    expect(await erreur("delete from objectif_etapes where objectif_id = $1", [obj[1]])).toMatch(/figées/);
  });
  it("1042 propose 60 000 € : le % validé reste 0, la proposition est en attente, l'historique garde la trace", async () => {
    expect(await proposer(obj[0], 1042, { realise: 60000, commentaire: "Bon trimestre" })).toMatchObject({ ok: true, pct: 60, en_attente: true });
    expect(await etat(obj[0])).toMatchObject({ pct_valide: 0 });
    expect((await q("select realise from objectif_propositions where objectif_id=$1", [obj[0]]))[0].realise).toBe("60000");
    expect((await q("select action, ancien_pct, nouveau_pct, auteur_id from historique_avancement where objectif_id=$1", [obj[0]]))[0]).toMatchObject({ action: "propose", ancien_pct: 0, nouveau_pct: 60, auteur_id: 1042 });
  });
  it("droits : l'évalué ne valide pas sa propre proposition ; un autre manager (1094, 1043) ou le RH (1091) non plus", async () => {
    for (const a of [1042, 1094, 1043, 1091, 1047]) expect(await decider(obj[0], a, "valide")).toMatchObject({ ok: false, code: "ENT_INTERDIT" });
    expect(await proposer(obj[0], 1094, { realise: 1 })).toMatchObject({ ok: false, code: "ENT_INTERDIT" });
    expect(await etat(obj[0])).toMatchObject({ pct_valide: 0 });
  });
  it("refus : le motif est obligatoire ; avec motif, la proposition disparaît et le % validé reste", async () => {
    expect(await decider(obj[0], 1046, "refuse")).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_MOTIF" });
    expect(await decider(obj[0], 1046, "refuse", "Chiffre non confirmé")).toMatchObject({ ok: true });
    expect(await q("select 1 from objectif_propositions where objectif_id=$1", [obj[0]])).toEqual([]);
    expect(await etat(obj[0])).toMatchObject({ pct_valide: 0 });
    expect(await decider(obj[0], 1046, "valide")).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_AUCUNE" });
  });
  it("validation de 120 000 € sur 100 000 € : 120 % sans plafond, statut inchangé (100 % ne passe pas « Atteint »)", async () => {
    expect(await proposer(obj[0], 1042, { realise: 120000 })).toMatchObject({ ok: true, pct: 120 });
    expect(await decider(obj[0], 1046, "valide")).toMatchObject({ ok: true, pct: 120 });
    expect(await etat(obj[0])).toMatchObject({ pct_valide: 120, realise_valide: "120000" });
    expect((await q("select statut_suivi from entretien_objectifs where id=$1", [obj[0]]))[0].statut_suivi).toBe("non_demarre");
    expect((await q("select action from historique_avancement where objectif_id=$1 order by id", [obj[0]])).map((x) => x.action)).toEqual(["propose", "refuse", "propose", "valide"]);
  });
  it("par étapes : 3 étapes sur 4 validées = 75 % ; une étape inexistante est refusée", async () => {
    expect(await proposer(obj[1], 1042, { etapes_faites: [1, 5] })).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_ETAPES" });
    expect(await proposer(obj[1], 1042, { etapes_faites: [1, 2, 3] })).toMatchObject({ ok: true, pct: 75 });
    expect(await decider(obj[1], 1046, "valide")).toMatchObject({ ok: true, pct: 75 });
    expect((await q("select count(*)::int n from objectif_etapes where objectif_id=$1 and faite", [obj[1]]))[0].n).toBe(3);
  });
  it("qualitatif : l'évalué ne propose pas ; l'évaluateur saisit un niveau avec commentaire obligatoire, appliqué directement", async () => {
    expect(await proposer(obj[2], 1042, { niveau: 50, commentaire: "x" })).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_MANAGER" });
    expect(await proposer(obj[2], 1046, { niveau: 40, commentaire: "x" })).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_NIVEAU" });
    expect(await proposer(obj[2], 1046, { niveau: 50 })).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_COMMENTAIRE" });
    expect(await proposer(obj[2], 1046, { niveau: 50, commentaire: "À mi-parcours" })).toMatchObject({ ok: true, pct: 50, en_attente: false });
    expect(await etat(obj[2])).toMatchObject({ pct_valide: 50 });
    expect((await q("select action from historique_avancement where objectif_id=$1", [obj[2]]))[0].action).toBe("direct");
  });
  it("réalisé négatif ou texte trop long refusés ; l'historique est non modifiable", async () => {
    expect(await proposer(obj[0], 1042, { realise: -5 })).toMatchObject({ ok: false, code: "ENT_AVANCEMENT_REALISE" });
    expect(await proposer(obj[0], 1042, { realise: 5, commentaire: "x".repeat(501) })).toMatchObject({ ok: false, code: "ENT_TEXTE_LONG" });
    expect(await erreur("update historique_avancement set nouveau_pct = 1")).not.toBeNull();
    expect(await erreur("delete from historique_avancement")).not.toBeNull();
  });
});

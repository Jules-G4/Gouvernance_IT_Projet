// @vitest-environment node
/** RG-ENT-89, 90, 91 (D-672, matrice 11.14 PIL-01 à 09) : réaffecter, reprendre la main, rappeler (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string;
let evaluateur: number;
const reaffecter = (nouveau: number, motif = "manager_parti", com: string | null = null, attendu = evaluateur, auteur = 1091) =>
  fn("select ent_reaffecter($1,$2,$3,$4,$5,$6,'RH') as r", [id, nouveau, motif, com, attendu, auteur]);
const reprendre = (auteur: number, motif = "erreur_saisie") => fn("select ent_reprendre_main($1,$2,null,$3,'M') as r", [id, motif, auteur]);
const rappeler = (auteur: number) => fn("select ent_rappeler($1,$2,'M') as r", [id, auteur]);
/** Met l'entretien dans un état de départ sans passer par les gardes (le test porte sur les fonctions, pas sur la saisie du formulaire). */
const forcer = async (sql: string) => { await db.query("set session_replication_role = replica"); await db.query(sql, [id]); await db.query("set session_replication_role = origin"); };
const statut = async () => (await q("select statut, id_evaluateur, vu_le, soumis_le from entretiens where id=$1", [id]))[0];

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 piloter", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "RH" })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  const ligne = (await q("select id, id_evaluateur from entretiens where campagne_id=$1 limit 1", [c.id]))[0];
  id = ligne.id as string; evaluateur = ligne.id_evaluateur as number;

}, 60000);
afterAll(async () => { await db.close(); });

describe("RG-ENT-89 : réaffecter l'évaluateur", () => {
  it("RH seule ; motif, commentaire, évaluateur attendu (concurrence), nouvel évaluateur actif, ni l'évalué ni l'actuel", async () => {
    const evalue = (await q("select id_evalue from entretiens where id=$1", [id]))[0].id_evalue as number;
    expect(await reaffecter(1094, "manager_parti", null, evaluateur, 1002)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await reaffecter(1094, "inventé")).toMatchObject({ ok: false, code: "ENT_MOTIF_INVALIDE" });
    expect(await reaffecter(1094, "erreur_affectation", "  ")).toMatchObject({ ok: false, code: "ENT_COMMENTAIRE_BORNES" });
    expect(await reaffecter(1094, "reorganisation", "a".repeat(201))).toMatchObject({ ok: false, code: "ENT_COMMENTAIRE_BORNES" });
    expect(await reaffecter(evalue)).toMatchObject({ ok: false, code: "ENT_EVALUATEUR_INVALIDE" });
    expect(await reaffecter(evaluateur)).toMatchObject({ ok: false, code: "ENT_EVALUATEUR_INVALIDE" });
    expect(await reaffecter(1005)).toMatchObject({ ok: false, code: "ENT_EVALUATEUR_INVALIDE" });          // COLLABORATEUR : pas évaluateur
    expect(await reaffecter(1007)).toMatchObject({ ok: false, code: "ENT_EVALUATEUR_INVALIDE" });          // manager au contrat échu
    expect(await reaffecter(1094, "manager_parti", null, 9999)).toMatchObject({ ok: false, code: "ENT_EVALUATEUR_CHANGE" });
  });
  it("une réaffectation valide change l'évaluateur, garde statut et saisies, trace sans le commentaire ; la seconde, avec l'ancien évaluateur attendu, échoue", async () => {
    const avant = (await statut()).statut;
    expect(await reaffecter(1046, "erreur_affectation", "Affecté au mauvais manager")).toMatchObject({ ok: true });
    expect(await statut()).toMatchObject({ statut: avant, id_evaluateur: 1046 });
    expect(await reaffecter(1094, "reorganisation")).toMatchObject({ ok: false, code: "ENT_EVALUATEUR_CHANGE" });
    expect((await q("select commentaire from entretien_reaffectations where entretien_id=$1", [id]))[0].commentaire).toBe("Affecté au mauvais manager");
    const j = (await q("select * from journal_entretiens where evenement='entretien_reaffecte'"))[0];
    expect(JSON.stringify(j)).not.toContain("mauvais manager");
    evaluateur = 1046;
  });
});

describe("RG-ENT-90 et 91 : reprendre la main et rappeler", () => {
  it("avant Soumis : ni reprise ni rappel", async () => {
    expect(await reprendre(1046)).toMatchObject({ ok: false, code: "ENT_TRANSITION" });
    expect(await rappeler(1046)).toMatchObject({ ok: false, code: "ENT_TRANSITION" });
  });
  it("Soumis sans « Vu » : rappel une fois par jour, jamais par un tiers ; reprise par l'évaluateur seul, motif en liste, saisies conservées, refus après « Vu » ; réaffectation encore possible, jamais après signature", async () => {
    await forcer("update entretiens set statut='soumis', soumis_le=now() where id=$1");
    expect(await rappeler(1002)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await rappeler(1046)).toMatchObject({ ok: true });
    expect(await rappeler(1046)).toMatchObject({ ok: false, code: "ENT_DEJA_RAPPELE" });
    expect(await reprendre(1002)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await reprendre(1046, "inventé")).toMatchObject({ ok: false, code: "ENT_MOTIF_INVALIDE" });
    expect(await reprendre(1046)).toMatchObject({ ok: true });
    expect(await statut()).toMatchObject({ statut: "en_cours", soumis_le: null });
    expect((await q("select type, motif from entretien_signaux where entretien_id=$1 and type='reprise'", [id])).length).toBe(1);
    // nouveau cycle : Soumis, la personne a pris connaissance : ni reprise ni rappel
    await forcer("update entretiens set statut='soumis', soumis_le=now(), vu_le=now() where id=$1");
    expect(await reprendre(1046)).toMatchObject({ ok: false, code: "ENT_DEJA_VU" });
    expect(await rappeler(1046)).toMatchObject({ ok: false, code: "ENT_TRANSITION" });
    // signé : plus de réaffectation
    await forcer("update entretiens set statut='signe', finalise_le=now() where id=$1");
    expect(await reaffecter(1094, "reorganisation", null, 1046)).toMatchObject({ ok: false, code: "ENT_REAFFECTATION_STATUT" });
  });
});

// @vitest-environment node
/** RG-ENT-99 (D-673, matrice 11.15 AVI-01 à 10) : avis interne d'une tierce personne (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
let id: string; let evaluateur: number; let evalue: number; let tiers: number; let autre: number;
const demander = (sollicite: number, auteur = evaluateur) => fn("select ent_demander_avis($1,$2,$3,'X') as r", [id, sollicite, auteur]);
const repondre = (auteur: number, texte: string) => fn("select ent_repondre_avis($1,$2,$3,'X') as r", [id, texte, auteur]);
const annuler = (auteur = evaluateur) => fn("select ent_annuler_avis($1,$2,'X') as r", [id, auteur]);
const forcer = async (sql: string) => { await db.query("set session_replication_role = replica"); await db.query(sql, [id]); await db.query("set session_replication_role = origin"); };
const nb = async () => Number((await q("select count(*)::int n from entretien_avis where entretien_id=$1", [id]))[0].n);

beforeAll(async () => {
  db = await baseEntretiens(true);
  const ev = await evaluateurs(db);
  const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "Annuel 2027 avis", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31" })]);
  expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
  const l = (await q("select id, id_evaluateur, id_evalue from entretiens where campagne_id=$1 limit 1", [c.id]))[0];
  id = l.id as string; evaluateur = l.id_evaluateur as number; evalue = l.id_evalue as number;
  const candidats = (await q("select id_collaborateur i from collaborateurs where profil_acces in ('MANAGER','RH_ADMIN') and public.est_actif(date_embauche, date_fin_contrat) order by 1")).map((x) => x.i as number)
    .filter((i) => i !== evaluateur && i !== evalue);
  tiers = candidats[0]; autre = candidats[1];
}, 60000);
afterAll(async () => { await db.close(); });

describe("RG-ENT-99 : demander un avis (AVI-01 à 04)", () => {
  it("seul l'évaluateur de l'entretien ; la personne évaluée, le demandeur lui-même, un collaborateur et un contrat échu ne sont pas sollicitables", async () => {
    expect(await demander(tiers, tiers)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await demander(tiers, evalue)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await demander(evalue)).toMatchObject({ ok: false, code: "ENT_AVIS_PERSONNE" });
    expect(await demander(evaluateur)).toMatchObject({ ok: false, code: "ENT_AVIS_PERSONNE" });
    expect(await demander(1005)).toMatchObject({ ok: false, code: "ENT_AVIS_PERSONNE" });     // COLLABORATEUR
    expect(await demander(1007)).toMatchObject({ ok: false, code: "ENT_AVIS_PERSONNE" });     // manager au contrat échu
    expect(await demander(9999)).toMatchObject({ ok: false, code: "ENT_AVIS_PERSONNE" });
    expect(await nb()).toBe(0);
  });
  it("une demande valide est créée ; la seconde (même personne ou une autre) est refusée", async () => {
    expect(await demander(tiers)).toMatchObject({ ok: true });
    expect(await q("select statut, commentaire from entretien_avis where entretien_id=$1", [id])).toEqual([{ statut: "demande", commentaire: null }]);
    expect(await demander(tiers)).toMatchObject({ ok: false, code: "ENT_AVIS_DEJA" });
    expect(await demander(autre)).toMatchObject({ ok: false, code: "ENT_AVIS_DEJA" });
  });
});

describe("RG-ENT-99 : répondre (AVI-06, 07, 08)", () => {
  it("seule la personne sollicitée ; 1 à 1 000 caractères ; modifiable ; le journal ne reçoit jamais le texte", async () => {
    expect(await repondre(autre, "Mon avis")).toMatchObject({ ok: false, code: "ENT_AVIS_ABSENT" });
    expect(await repondre(evaluateur, "Mon avis")).toMatchObject({ ok: false, code: "ENT_AVIS_ABSENT" });
    expect(await repondre(evalue, "Mon avis")).toMatchObject({ ok: false, code: "ENT_AVIS_ABSENT" });
    expect(await repondre(tiers, "   ")).toMatchObject({ ok: false, code: "ENT_AVIS_TEXTE" });
    expect(await repondre(tiers, "a".repeat(1001))).toMatchObject({ ok: false, code: "ENT_AVIS_TEXTE" });
    expect(await repondre(tiers, "a".repeat(1000))).toMatchObject({ ok: true });
    expect(await repondre(tiers, "Bon avis secret-confidentiel")).toMatchObject({ ok: true });
    expect(await q("select statut, commentaire from entretien_avis where entretien_id=$1", [id])).toEqual([{ statut: "repondu", commentaire: "Bon avis secret-confidentiel" }]);
    const journal = JSON.stringify(await q("select * from journal_entretiens where evenement like 'avis_%'"));
    expect(journal).toContain("avis_demande");
    expect(journal).toContain("avis_repondu");
    expect(journal).not.toContain("secret-confidentiel");
  });
  it("aucune lecture ni écriture directe pour anon ou authenticated (RLS fermée, droits retirés)", async () => {
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      let refuse = false;
      try { await db.query("select * from entretien_avis"); } catch { refuse = true; }
      await db.exec("reset role");
      expect(refuse).toBe(true);
    }
    await db.exec("set role authenticated");
    let appel = false;
    try { await db.query("select ent_repondre_avis($1,'x',$2,'X')", [id, tiers]); } catch { appel = true; }
    await db.exec("reset role");
    expect(appel).toBe(true);
  });
});

describe("RG-ENT-99 : annuler (AVI-05) et clôture", () => {
  it("l'évaluateur seul annule ; le commentaire part avec la demande ; une seconde annulation échoue", async () => {
    expect(await annuler(tiers)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await nb()).toBe(1);
    expect(await annuler()).toMatchObject({ ok: true });
    expect(await nb()).toBe(0);
    expect(await annuler()).toMatchObject({ ok: false, code: "ENT_AVIS_ABSENT" });
  });
  it("après « Vu et pris connaissance » : plus de réponse, plus de demande, plus d'annulation", async () => {
    expect(await demander(tiers)).toMatchObject({ ok: true });
    await forcer("update entretiens set vu_le=now() where id=$1");
    expect(await repondre(tiers, "Trop tard")).toMatchObject({ ok: false, code: "ENT_AVIS_STATUT" });
    expect(await annuler()).toMatchObject({ ok: false, code: "ENT_AVIS_STATUT" });
    await forcer("update entretiens set vu_le=null where id=$1");
    expect(await annuler()).toMatchObject({ ok: true });
    await forcer("update entretiens set vu_le=now() where id=$1");
    expect(await demander(tiers)).toMatchObject({ ok: false, code: "ENT_AVIS_STATUT" });
    await forcer("update entretiens set vu_le=null where id=$1");
  });
  it("une demande ne se crée pas sur un entretien Soumis, et le commentaire est supprimé à la signature (AVI-09)", async () => {
    expect(await demander(tiers)).toMatchObject({ ok: true });
    expect(await repondre(tiers, "Avis avant signature")).toMatchObject({ ok: true });
    await forcer("update entretiens set statut='soumis', soumis_le=now() where id=$1");
    expect(await repondre(tiers, "Avis corrigé, entretien soumis")).toMatchObject({ ok: true });
    expect(await annuler()).toMatchObject({ ok: true });
    expect(await demander(tiers)).toMatchObject({ ok: false, code: "ENT_AVIS_STATUT" });
    await forcer("update entretiens set statut='en_cours', soumis_le=null where id=$1");
    expect(await demander(tiers)).toMatchObject({ ok: true });
    expect(await repondre(tiers, "Avis à purger")).toMatchObject({ ok: true });
    await forcer("update entretiens set statut='soumis', soumis_le=now(), vu_le=now() where id=$1");
    await db.query("update entretiens set statut='signe', finalise_le=now() where id=$1", [id]);
    expect(await nb()).toBe(0);
    expect(await repondre(tiers, "Après signature")).toMatchObject({ ok: false, code: "ENT_AVIS_ABSENT" });
  });
});

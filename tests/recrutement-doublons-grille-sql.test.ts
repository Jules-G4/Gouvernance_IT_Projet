/** Recrutement, lot F (RG-REC-62, 63) : doublons inter-offres (RH seul) ; grille d'évaluation sans note. Base réelle PGlite. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const OFFRE_A = "00000000-0000-4000-8000-0000000f5001";
const OFFRE_B = "00000000-0000-4000-8000-0000000f5002";
const N1 = 90501;
const cand = (n: number) => `00000000-0000-4000-8000-0000000c5${String(n).padStart(3, "0")}`;
const ENT = "00000000-0000-4000-8000-0000000e5001";

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
    code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager)
    values ($1,'MANAGERGRILLE','Test','managergrille@exemple.test','1980-01-01','2010-01-01','CDI','IT','Poste','Cadre','Cadre',4000,1,'MANAGER',null)`, [N1]);
  for (const o of [OFFRE_A, OFFRE_B]) {
    await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication)
      values ($1, 'Poste', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 3)`, [o, N1]);
  }
  // même personne (même e-mail) sur deux offres, une autre personne sur l'offre B
  await db.query(`insert into public.candidatures (id, offre_id, nom, prenom, email, source, date_candidature, colonne) values
    ($1, $2, 'Doublon', 'Ida', 'ida@exemple.test', 'Autre', current_date, 'Nouveau'),
    ($3, $4, 'Doublon', 'Ida', 'IDA@exemple.test', 'Autre', current_date, 'Nouveau'),
    ($5, $4, 'Autre', 'Paul', 'paul@exemple.test', 'Autre', current_date, 'Nouveau')`,
    [cand(1), OFFRE_A, cand(2), OFFRE_B, cand(3)]);
  await db.query(`insert into public.entretiens_recrutement (id, candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut)
    values ($1, $2, 'Visio', now() - interval '1 day', 45, '{90501}', 'planifie')`, [ENT, cand(1)]);
});
afterAll(async () => { await db.close(); });

const compte = async (carte: string, est: boolean) => (await q("select rec_autres_candidatures($1, $2) as n", [carte, est]))[0].n;

describe("RG-REC-62 : doublons inter-offres", () => {
  it("le RH voit le nombre d'autres candidatures de la même personne (casse ignorée)", async () => {
    expect(await compte(cand(1), true)).toBe(1);
    expect(await compte(cand(2), true)).toBe(1);
  });
  it("un manager (ou tout autre appelant sans droit RH) ne voit aucun nombre", async () => {
    expect(await compte(cand(1), false)).toBeNull();
  });
  it("une personne qui ne postule qu'une fois a zéro autre candidature", async () => {
    expect(await compte(cand(3), true)).toBe(0);
  });
  it("la fonction n'est pas appelable par un utilisateur connecté", async () => {
    const d = await q("select has_function_privilege('authenticated', 'rec_autres_candidatures(uuid,boolean)', 'execute') as a");
    expect(d[0].a).toBe(false);
  });
});

describe("RG-REC-63 : grille d'évaluation sans note", () => {
  it("un critère se renseigne après un entretien réalisé", async () => {
    await db.query("update public.entretiens_recrutement set statut = 'realise' where id = $1", [ENT]);
    const r = (await q("select rec_evaluer_critere($1, 'competences', 'Maîtrise de Python démontrée sur un cas', 90501, 'M', true) as r", [ENT]))[0].r as { ok: boolean };
    expect(r.ok).toBe(true);
  });
  it("un critère inconnu ou une observation vide sont refusés", async () => {
    expect((await q("select rec_evaluer_critere($1, 'note_sur_10', 'x', 90501, 'M', true) as r", [ENT]))[0].r).toMatchObject({ code: "REC_CRITERE_INCONNU" });
    expect((await q("select rec_evaluer_critere($1, 'motivation', '   ', 90501, 'M', true) as r", [ENT]))[0].r).toMatchObject({ code: "REC_OBSERVATION_INVALIDE" });
  });
  it("sans droit RH ou manager rattaché, rien n'est écrit", async () => {
    expect((await q("select rec_evaluer_critere($1, 'motivation', 'texte', 90599, 'X', false) as r", [ENT]))[0].r).toMatchObject({ code: "REC_RESERVE_RH_OU_MANAGER" });
  });
  it("une observation ne se modifie pas et ne se supprime pas ; le texte n'entre pas dans le journal", async () => {
    await expect(db.query("update public.entretien_criteres set observation = 'x'")).rejects.toThrow();
    await expect(db.query("delete from public.entretien_criteres")).rejects.toThrow();
    const j = await q("select detail from public.journal_recrutement where evenement = 'note_ajoutee' and candidature_id = $1", [cand(1)]);
    expect(JSON.stringify(j)).not.toContain("Python");
  });
  it("aucune colonne de note chiffrée n'existe dans la grille", async () => {
    const c = await q("select column_name from information_schema.columns where table_name = 'entretien_criteres'");
    const noms = c.map((x) => String(x.column_name));
    expect(noms.some((n) => /note|score|points/.test(n))).toBe(false);
  });
});

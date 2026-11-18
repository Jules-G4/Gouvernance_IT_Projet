/**
 * Politiques d'accès en base (RLS) jouées avec le rôle « authenticated » sur la base embarquée PGlite (B-4, D-082).
 * Chaque personne est « connectée » en fixant son identifiant de compte (comme le fait Supabase avec auth.uid()),
 * puis on lit les tables du recrutement et des absences : chacun ne voit que son périmètre (P-05, PA-06, RG-REC-30).
 * Les droits de table sont posés comme le fait Supabase par défaut, avant les migrations qui en retirent l'écriture.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
let offre: string;
const uid = (id: number) => `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`;

/** Exécute une requête en tant que « authenticated » (id = personne connectée) ou « anon » (null). */
async function en<T = Record<string, unknown>>(id: number | null, sql: string): Promise<T[]> {
  await db.exec(id === null ? "set role anon" : `set role authenticated; select set_config('test.uid', '${uid(id)}', false)`);
  try { return (await db.query(sql)).rows as T[]; } finally { await db.exec("reset role"); }
}
const nb = async (id: number | null, table: string) => Number((await en<{ n: number }>(id, `select count(*)::int as n from public.${table}`))[0].n);
const echec = async (id: number, sql: string) => {
  await db.exec(`set role authenticated; select set_config('test.uid', '${uid(id)}', false)`);
  try { await db.query(sql); return null; } catch (e) { return (e as Error).message; } finally { await db.exec("reset role"); }
};

const personne = async (id: number, mgr: number | null, profil: string) => {
  await db.query("insert into auth.users (id) values ($1)", [uid(id)]);
  await db.query(
    `insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces,auth_user_id)
     values ($1,'N','P',$2,'1990-01-01','2020-01-01','CDI','RH','x','x','Cadre',3000,1,5,5,$3,$4,$5)`,
    [id, `${id}@x.fr`, mgr, profil, uid(id)],
  );
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema if not exists public;
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await personne(1091, null, "RH_ADMIN");
  await personne(1094, null, "MANAGER");
  await personne(1002, 1094, "MANAGER");
  await personne(1004, 1002, "COLLABORATEUR");
  await personne(1009, 1002, "COLLABORATEUR");
  const o = (await db.query(
    "select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r",
    [JSON.stringify({ intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d", profil_recherche: "p", competences: ["SIRH"], poste_reference: "Gestionnaire paie", id_manager: "1002", date_cloture: "2099-12-31" })],
  )).rows[0] as { r: { id: string } };
  offre = o.r.id;
  await db.query("select rec_publier_offre($1, 1091, 'RH')", [offre]);
  await db.query("select rec_creer_candidature($1,'MARCHAND','Léa','c1@example.org',null,'LinkedIn',public.date_du_jour_paris(),array['SIRH'],1091,'RH')", [offre]);
  await db.query("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut) values (1004,'CP','2027-03-01','2027-03-02','en_attente')");
  await db.query("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut) values (1009,'CP','2027-04-01','2027-04-02','en_attente')");
  await db.query("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut) values (1009,'CP','2027-05-03','2027-05-04','brouillon')");
  await db.query("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut) values (1002,'CP','2027-06-01','2027-06-02','en_attente')");
});
afterAll(async () => { await db.close(); });

const RECRUTEMENT = ["offres_emploi", "candidatures", "historique_candidature", "journal_recrutement"];

describe("RLS recrutement avec le rôle authenticated (B-4, RG-REC-30)", () => {
  it("un RH_ADMIN actif lit l'offre, la candidature, l'historique et le journal", async () => {
    for (const t of RECRUTEMENT) expect(await nb(1091, t), t).toBeGreaterThan(0);
  });
  it("le manager de l'offre (1002) lit l'offre et sa candidature, mais jamais le journal", async () => {
    expect(await nb(1002, "offres_emploi")).toBe(1);
    expect(await nb(1002, "candidatures")).toBe(1);
    expect(await nb(1002, "journal_recrutement")).toBe(0);
  });
  it("un autre manager (1094), un collaborateur (1004) et un visiteur sans compte ne voient rien du recrutement", async () => {
    for (const t of RECRUTEMENT) {
      expect(await nb(1094, t), `1094 ${t}`).toBe(0);
      expect(await nb(1004, t), `1004 ${t}`).toBe(0);
    }
    await expect(en(null, "select * from public.offres_emploi")).rejects.toThrow(/permission denied/);
  });
  it("aucune écriture directe : ni le RH, ni le manager ne peuvent insérer, modifier ou supprimer", async () => {
    for (const id of [1091, 1002]) {
      expect(await echec(id, "delete from public.candidatures")).toMatch(/permission denied/);
      expect(await echec(id, "update public.offres_emploi set intitule = 'X'")).toMatch(/permission denied/);
      expect(await echec(id, `insert into public.journal_recrutement (evenement) values ('x')`)).toMatch(/permission denied|null value|violates/);
    }
  });
});

describe("RLS absences avec le rôle authenticated (PA-06, CT-ABS-18)", () => {
  it("un collaborateur ne lit que ses demandes (1004 : 1 sur 4)", async () => {
    expect(await nb(1004, "demandes_absence")).toBe(1);
  });
  it("un manager n'a aucune politique d'équipe : il ne lit que les siennes (1002 : 1), pas celles de 1004 ni 1009", async () => {
    expect(await nb(1002, "demandes_absence")).toBe(1);
    const lignes = await en<{ id_collaborateur: number }>(1002, "select id_collaborateur from public.demandes_absence");
    expect(lignes.map((l) => l.id_collaborateur)).toEqual([1002]);
  });
  it("un RH_ADMIN lit toutes les demandes envoyées, sans les brouillons d'autrui (3 sur 4)", async () => {
    expect(await nb(1091, "demandes_absence")).toBe(3);
  });
  it("le collaborateur lit son propre brouillon (1009 : 2 demandes dont 1 brouillon)", async () => {
    expect(await nb(1009, "demandes_absence")).toBe(2);
  });
  it("journal et délégations : réservés au RH ; aucune écriture directe pour personne", async () => {
    for (const t of ["journal_absences", "delegations_absences"]) {
      expect(await nb(1002, t)).toBe(0);
      expect(await nb(1004, t)).toBe(0);
    }
    expect(await nb(1091, "journal_absences")).toBeGreaterThanOrEqual(0);
    expect(await echec(1004, "update public.demandes_absence set statut = 'validee'")).toMatch(/permission denied/);
    expect(await echec(1004, "delete from public.demandes_absence")).toMatch(/permission denied/);
    await expect(en(null, "select * from public.demandes_absence")).rejects.toThrow(/permission denied/);
  });
});

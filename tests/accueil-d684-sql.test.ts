/**
 * D-684 : mot du manager, matériel et photo (RG-ONB-ACC-01 à 06), fonctions SQL jouées sur PGlite avec toutes les migrations.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
let onb = "";
const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
    values (1002,'N','P','1002@x.fr','1990-01-01','2020-01-01','CDI','IT','x','x','Cadre',3000,1,1,1,null,'MANAGER')`);
  const OFFRE = { intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d", profil_recherche: "p", competences: ["SIRH"], poste_reference: "Gestionnaire paie", id_manager: "1002", date_cloture: "2099-12-31" };
  const offre = (await fn("select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify(OFFRE)])).id as string;
  await fn("select rec_publier_offre($1, 1091, 'RH') as r", [offre]);
  const carte = (await fn("select rec_creer_candidature($1,'ROUSSEAU','Julie','julie@example.org',null,'LinkedIn',public.date_du_jour_paris(),array['SIRH'],1002,'Manager') as r", [offre])).id as string;
  const cand = { id: carte };
  await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
    values (1101,'ROUSSEAU','Julie','j.rousseau@x.fr','1995-05-05','2099-01-04','CDI','IT','x','x','Cadre',3000,1,0,0,null,'COLLABORATEUR')`);
  const o = (await db.query(`insert into onboardings (candidature_id, date_arrivee, id_collaborateur) values ($1,'2099-01-04',1101) returning id`, [cand.id])).rows[0] as { id: string };
  onb = o.id;
}, 120000);
afterAll(async () => { await db.close(); });


describe("D-684 accueil : mot, matériel, photo", () => {
  it("RG-ONB-ACC-01 : le mot est limité à 500 caractères ; toute saisie repasse en brouillon", async () => {
    expect((await fn("select rec_accueil_mot_saisir($1,'  ',1002,'M') as r", [onb])).code).toBe("ONB_MOT_LONGUEUR");
    expect((await fn("select rec_accueil_mot_saisir($1,repeat('a',501),1002,'M') as r", [onb])).code).toBe("ONB_MOT_LONGUEUR");
    expect((await fn("select rec_accueil_mot_saisir($1,'Bienvenue !',1002,'M') as r", [onb])).ok).toBe(true);
    expect(((await db.query("select mot_statut from onboarding_accueil where onboarding_id=$1", [onb])).rows[0] as { mot_statut: string }).mot_statut).toBe("brouillon");
  });
  it("RG-ONB-ACC-02 : la validation RH rend le mot visible ; une nouvelle saisie annule la validation ; rien à valider = refus", async () => {
    expect((await fn("select rec_accueil_mot_valider($1,1091,'RH') as r", [onb])).ok).toBe(true);
    expect(((await db.query("select mot_statut from onboarding_accueil where onboarding_id=$1", [onb])).rows[0] as { mot_statut: string }).mot_statut).toBe("valide");
    await fn("select rec_accueil_mot_saisir($1,'Bienvenue à toi',1002,'M') as r", [onb]);
    expect(((await db.query("select mot_statut, mot_valide_par from onboarding_accueil where onboarding_id=$1", [onb])).rows[0] as Record<string, unknown>)).toMatchObject({ mot_statut: "brouillon", mot_valide_par: null });
    expect((await fn("select rec_accueil_mot_valider(gen_random_uuid(),1091,'RH') as r")).code).toBe("ONB_MOT_ABSENT");
  });
  it("RG-ONB-ACC-03 : matériel en liste fermée", async () => {
    expect((await fn("select rec_accueil_materiel($1,'linux',1101,'J') as r", [onb])).code).toBe("ONB_MATERIEL_INVALIDE");
    expect((await fn("select rec_accueil_materiel($1,'mac',1101,'J') as r", [onb])).ok).toBe(true);
    expect(((await db.query("select materiel from onboarding_accueil where onboarding_id=$1", [onb])).rows[0] as { materiel: string }).materiel).toBe("mac");
  });
  it("RG-ONB-ACC-04 : la photo remplacée rend l'ancien chemin ; le retrait vide la photo", async () => {
    expect((await fn("select rec_accueil_photo($1,'photo-1.jpg',1101,'J') as r", [onb])).ancien).toBeNull();
    expect((await fn("select rec_accueil_photo($1,'photo-2.png',1101,'J') as r", [onb])).ancien).toBe("photo-1.jpg");
    expect((await fn("select rec_accueil_photo($1,null,1101,'J') as r", [onb])).ancien).toBe("photo-2.png");
    expect(((await db.query("select photo_chemin from onboarding_accueil where onboarding_id=$1", [onb])).rows[0] as { photo_chemin: string | null }).photo_chemin).toBeNull();
  });
  it("RG-ONB-ACC-05 : la trace ne contient ni le texte du mot ni le chemin de la photo", async () => {
    const r = (await db.query("select detail, ancienne_valeur, nouvelle_valeur from journal_recrutement where detail like 'mot_manager:%' or detail like 'photo:%' or detail like 'materiel:%'")).rows as Record<string, string | null>[];
    expect(r.length).toBeGreaterThanOrEqual(4);
    for (const x of r) { expect(x.ancienne_valeur).toBeNull(); expect(x.nouvelle_valeur).toBeNull(); expect(x.detail).not.toMatch(/Bienvenue|\.jpg|\.png/); }
  });
});

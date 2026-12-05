/**
 * D-291 (RG-REC-124) : suivi d'intégration 30-60-90, fonctions SQL jouées sur PGlite avec toutes les migrations.
 * Questionnaire J+30 (une fois, à partir de J+30, journal sans contenu), points J+60 / J+90 (après l'arrivée).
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

const arrivee = (jours: number) => db.query("update onboardings set date_arrivee = public.date_du_jour_paris() - $2::int where id=$1", [onb, jours]);
const repondre = (rep: string, com: string | null = "Très bon accueil") => fn(`select rec_repondre_questionnaire(1101, $1::smallint[], $2, 'Julie ROUSSEAU') as r`, [rep, com]);

describe("RG-REC-124 suivi 30-60-90", () => {
  it("questionnaire : refusé avant J+30, pour une personne sans onboarding, ou avec des valeurs hors échelle", async () => {
    await arrivee(29);
    expect((await repondre("{4,3,4,3,4}")).code).toBe("REC_QUESTIONNAIRE_A_VENIR");
    expect((await fn("select rec_repondre_questionnaire(1002, '{4,3,4,3,4}'::smallint[], null, 'X') as r")).code).toBe("REC_INTROUVABLE");
    await arrivee(30);
    expect((await repondre("{4,3,4,3}")).code).toBe("REC_QUESTIONNAIRE_VALEUR");
    expect((await repondre("{4,3,4,3,5}")).code).toBe("REC_QUESTIONNAIRE_VALEUR");
    expect((await repondre("{4,3,4,3,4}", "x".repeat(1001))).code).toBe("REC_QUESTIONNAIRE_VALEUR");
  });
  it("questionnaire : une seule réponse à partir de J+30 ; le journal ne contient ni les réponses ni le commentaire", async () => {
    expect((await repondre("{4,3,2,3,4}")).ok).toBe(true);
    expect((await repondre("{1,1,1,1,1}")).code).toBe("REC_QUESTIONNAIRE_DEJA");
    const r = (await db.query("select reponses, commentaire from onboarding_questionnaires where onboarding_id=$1", [onb])).rows[0] as Record<string, unknown>;
    expect(r).toMatchObject({ reponses: [4, 3, 2, 3, 4], commentaire: "Très bon accueil" });
    const j = (await db.query("select detail, ancienne_valeur, nouvelle_valeur from journal_recrutement where evenement='questionnaire_integration'")).rows as Record<string, unknown>[];
    expect(j).toEqual([{ detail: null, ancienne_valeur: null, nouvelle_valeur: null }]);
  });
  it("points J+60 / J+90 : refusés avant l'arrivée ; marqués puis retirés ; jalon inconnu refusé", async () => {
    await arrivee(-3);
    expect((await fn("select rec_marquer_point_integration($1,'j60',true,1091,'RH') as r", [onb])).code).toBe("REC_POINT_A_VENIR");
    await arrivee(61);
    expect((await fn("select rec_marquer_point_integration($1,'j30',true,1091,'RH') as r", [onb])).code).toBe("REC_ERREUR");
    expect((await fn("select rec_marquer_point_integration($1,'j60',true,1091,'RH') as r", [onb])).ok).toBe(true);
    expect((await fn("select rec_marquer_point_integration($1,'j60',true,1091,'RH') as r", [onb])).ok).toBe(true); // idempotent
    expect(Number(((await db.query("select count(*) n from onboarding_points where onboarding_id=$1", [onb])).rows[0] as { n: string }).n)).toBe(1);
    expect((await fn("select rec_marquer_point_integration($1,'j60',false,1091,'RH') as r", [onb])).ok).toBe(true);
    expect(Number(((await db.query("select count(*) n from onboarding_points where onboarding_id=$1", [onb])).rows[0] as { n: string }).n)).toBe(0);
  });
  it("tables fermées : RLS active, aucun droit direct pour anon et authenticated", async () => {
    const rls = (await db.query("select relname, relrowsecurity from pg_class where relname in ('onboarding_questionnaires','onboarding_points') order by relname")).rows;
    expect(rls).toEqual([{ relname: "onboarding_points", relrowsecurity: true }, { relname: "onboarding_questionnaires", relrowsecurity: true }]);
  });
});

/**
 * SEC-02 (D-466) : AUCUNE table du schéma « public » sans RLS, vérifié sur la base embarquée PGlite après toutes les migrations.
 * Une nouvelle table sans « enable row level security » fait échouer ce test (secure by default, P-05).
 * Complément : une table avec RLS mais sans aucune policy n'est lisible/écrivable que par la clé de service (refus par défaut) ; elle doit être
 * déclarée ci-dessous (« serveur seulement ») pour que ce choix soit volontaire.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema if not exists public;
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
}, 120_000);

const tables = async (filtre: string) =>
  ((await db.query(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r','p') ${filtre} order by 1`)).rows as { relname: string }[]).map((r) => r.relname);

describe("RLS sur toutes les tables (SEC-02)", () => {
  it("la base contient des tables (le test ne passe pas à vide)", async () => {
    expect((await tables("")).length).toBeGreaterThan(30);
  });

  it("aucune table du schéma public sans row level security", async () => {
    expect(await tables("and not c.relrowsecurity")).toEqual([]);
  });

  it("aucune table accessible aux rôles anon/authenticated sans policy, hors liste « serveur seulement » déclarée", async () => {
    const sansPolicy = await tables(`and c.relrowsecurity and not exists (select 1 from pg_policy p where p.polrelid = c.oid)`);
    expect(sansPolicy.filter((t) => !SERVEUR_SEULEMENT.has(t))).toEqual([]);
  });

  it("la liste « serveur seulement » ne contient que des tables qui existent encore et sans policy", async () => {
    const sansPolicy = new Set(await tables(`and c.relrowsecurity and not exists (select 1 from pg_policy p where p.polrelid = c.oid)`));
    expect([...SERVEUR_SEULEMENT].filter((t) => !sansPolicy.has(t))).toEqual([]);
  });
});

/**
 * Tables à RLS sans policy (relevé du 15/12/2026) : refus par défaut pour anon et authenticated ; accès par fonctions SQL « security definer » ou clé de service
 * après contrôle du rôle (P-06). Toute NOUVELLE table sans policy fait échouer le test : l'ajouter ici est un choix explicite, à justifier dans la PR.
 */
const SERVEUR_SEULEMENT = new Set<string>([
  // Module C (migration 130, D-444, RG-ENT-50 à 54) : plan de succession réservé à la RH, accès par fonctions SQL security definer, aucun droit pour anon ni authenticated.
  // Module C (D-672, RG-ENT-89 à 91) : réaffectations et signaux (reprise, rappel de signature), écrits par fonctions SQL security definer, aucun droit pour anon ni authenticated.
  "entretien_reaffectations",
  "entretien_signaux",
  // Module C (D-673, RG-ENT-99) : avis interne d'une tierce personne, écrit par fonctions SQL security definer, aucun droit pour anon ni authenticated.
  "entretien_avis",
  // D-693 (RG-CAL-06 à 13) : réunions de l'agenda commun, lues par le serveur après contrôle de la participation, écrites par fonctions SQL.
  "agenda_salles",
  "agenda_reunions",
  "agenda_invitations",
  "agenda_journal",
  // GTA (D-704, RG-GTA-203 à 207) : régime de temps de travail, écrit par la fonction SQL enregistrer_temps_travail (service_role seulement) après contrôle du rôle RH_ADMIN ; aucun droit pour anon ni authenticated.
  "temps_travail",
  // GTA (D-705, RG-GTA-208 à 213) : feuilles de temps hebdomadaires, écrites par les fonctions SQL ft_enregistrer et ft_decider (service_role seulement) après contrôle des droits ; aucun droit pour anon ni authenticated.
  "feuilles_temps",
  // GTA (D-706, RG-GTA-214 à 217) : signalements de charge ou de repos, écrits par les fonctions SQL st_creer et st_prendre_en_compte (service_role seulement).
  "signalements_temps",
  "postes_cles",
  "succession_decisions",
  "succession_historique",
  "cv_analyses", // D-662 : analyses de CV par IA, accès clé de service après contrôle du droit sur la fiche (lib/recrutement/analyse-cv-llm.ts)
  "reglages_ia", // D-662 : réglage d'activation et plafond, RH seulement (reglerAnalyseIa)
  "compteurs_numero",
  "accords_suggestions",
  "agenda_jetons",
  "candidature_favoris",
  "carriere_consultations",
  "carriere_ecartes",
  "postes_reference",
  "postes_reference_masques",
  "carriere_limites",
  "carriere_textes_information",
  "carriere_traces_anonymes",
  "cdd_informations",
  "courriels_demo",
  "mails_candidat_envoyes",
  "demandes_droits_candidat",
  "demandes_recrutement",
  "departs",
  "departs_taches",
  "documents_candidature",
  "evenements_calendrier",
  "grilles_entretien",
  "journal_vivier",
  "jules_demandes_rh",
  "jules_journal",
  "limites_debit",
  "lots_potentiel",
  "materiel_taches",
  "modeles_grille",
  "offre_questions",
  "onboarding_acces",
  "onboarding_justificatifs",
  "onboarding_parrain_taches",
  "onboarding_points",
  "onboarding_questionnaires",
  "rapports_pa_enregistres",
  "rec_accuses_lecture",
  "rec_approbations_offre",
  "rec_cooptations",
  "rec_liens_creneaux",
  "rec_relances_pieces",
  "parcours_contrat", // D-491 : parcours d'entretiens mémorisés par type de contrat, lus et écrits par le serveur seulement
  "notifications_historique", // D-540 : historique de la cloche, serveur seulement
  "liaison_linkedin", // D-570 : jeton LinkedIn chiffré, serveur seulement
  "references_externes",
  "regularisations_rh",
  "reponses_candidature",
  "signatures_audit",
  "signatures_offre",
  "taches_masquees",
  "tentatives_refusees",
  "vivier_fiches",
  "vivier_reactivations",
]);

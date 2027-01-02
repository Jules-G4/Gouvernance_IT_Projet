// @vitest-environment node
/**
 * Migration du site carrière (20261128000001) sur une vraie base PostgreSQL embarquée : rejeu, RLS, fonctions réservées à la clé de service,
 * lecture publique en liste blanche, dépôt tout ou rien, doublon, limites, purge, immuabilité des autres cartes (RG-CAR-01 à 20 ; CT-CAR-01, 17, 29).
 */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { nb, offrePubliee, q } from "./aides-vivier";

const lireMigration = (f: string) => readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", f), "utf8");
const MIGRATION = lireMigration("20261128000001_site_carriere.sql");
// D-124 : les migrations 0003 et 0004 complètent la 0001 (contraintes de journal, fonction de purge) ; un rejeu se fait DANS L'ORDRE, de la 0001 à la 0004, puis la migration 20261201000020 qui étend la contrainte du journal (D-176).
const CHAINE = ["20261128000001_site_carriere.sql", "20261128000002_site_carriere_cv_obligatoire.sql", "20261128000003_site_carriere_texte_version_3.sql", "20261128000004_site_carriere_demandes_candidat.sql", "20261201000020_offres_dupliquer_rouvrir.sql", "20261201000023_motif_plus_tard_competences_cv.sql", "20261201000024_site_carriere_texte_version_5.sql", "20261202000011_retirer_refus.sql", "20261202000013_questions_offre.sql", "20261202000014_documents_complementaires.sql", "20261202000016_site_carriere_texte_version_6.sql", "20261203000017_reprendre_offres_rh_inactif.sql", "20261203000018_questions_choix_multiple.sql", "20261204000020_demandes_recrutement.sql", "20261204000021_echanges_et_suivi_offre.sql", "20261205000025_onboarding_dossier_arrivee.sql", "20261205000027_onboarding_suivi_30_60_90.sql", "20261205000029_cout_offre.sql", "20261205000030_parrain.sql", "20261205000031_approbation_offre.sql", "20261205000032_liens_creneaux.sql", "20261206000034_lot_e.sql", "20261206000036_ecarts_best_of_breed.sql", "20261206000037_reference_delai_embauche.sql", "20261206000038_signature_preuve.sql", "20261206000039_signature_code_option.sql", "20261210000045_recommandation_candidature_directe.sql"].map(lireMigration);
const TABLES = ["carriere_textes_information", "carriere_limites", "carriere_ecartes", "carriere_consultations", "carriere_traces_anonymes"];
const REF = (n: number) => `K7QM-4D9X-ZT${n}B`;
let db: PGlite;
let offre: string;
let refOffre: string;
const jour = "2026-12-16";

beforeAll(async () => {
  db = await baseEntretiens();
  offre = await offrePubliee(db, { date_cloture: "2027-01-29" });
  refOffre = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [offre]))[0].r);
}, 60000);
afterAll(async () => { await db.close(); });

let n = 0;
const deposer = async (email: string, o: { ref?: string; jour?: string; cv?: string | null; cle?: string; msg?: string | null } = {}) =>
  (await q(db, "select car_deposer($1,'TEST','Samir',$2,'06 39 98 12 34',$3,$4,$5,$6,'CV de Samir TEST',1,$7) r",
    [o.ref ?? refOffre, email, o.msg ?? null, o.cle ?? `cle-${email.toLowerCase()}`, REF(++n % 10) + String(n), o.cv ?? null, o.jour ?? jour]))[0].r as { ok: boolean; code?: string; id?: string };

describe("Migration 20261128000001 : rejeu, RLS et droits", () => {
  it("rejouée deux fois sur une base remplie : sans erreur, structure, données et droits identiques", async () => {
    const ok = await deposer("rejeu@example.org");
    expect(ok.ok).toBe(true);
    const empreinte = async () => ({
      colonnes: await q(db, "select table_name, column_name, data_type, column_default is null sans_defaut from information_schema.columns where table_schema='public' and (table_name like 'carriere\\_%' or (table_name in ('candidatures','offres_emploi') and column_name in ('message_candidat','reference_candidature','info_acceptee_le','info_version','reference_publique'))) order by 1, 2"),
      contraintes: await q(db, "select conrelid::regclass::text t, conname, pg_get_constraintdef(oid) d from pg_constraint where connamespace='public'::regnamespace and (conrelid::regclass::text like 'carriere\\_%' or conname like 'candidatures\\_%' or conname like 'journal\\_recrutement%') order by 1, 2"),
      declencheurs: await q(db, "select tgrelid::regclass::text t, tgname from pg_trigger where not tgisinternal and tgrelid::regclass::text in ('candidatures','historique_candidature','notes_candidature','carriere_textes_information') order by 1, 2"),
      fonctions: await q(db, "select proname, pg_get_functiondef(oid) d from pg_proc where pronamespace='public'::regnamespace and proname like 'car\\_%' order by 1"),
      droits: await q(db, "select proname, has_function_privilege('anon', oid, 'execute') a, has_function_privilege('authenticated', oid, 'execute') u, has_function_privilege('service_role', oid, 'execute') s from pg_proc where pronamespace='public'::regnamespace and proname like 'car\\_%' order by 1"),
    });
    const avant = await empreinte();
    const donnees = { c: await q(db, "select id, reference_candidature, email from candidatures order by id"), o: await q(db, "select id, reference_publique from offres_emploi order by id"), t: await q(db, "select * from carriere_textes_information") };
    for (let i = 0; i < 2; i++) for (const m of CHAINE) await db.exec(m);
    expect(await empreinte()).toEqual(avant);
    expect({ c: await q(db, "select id, reference_candidature, email from candidatures order by id"), o: await q(db, "select id, reference_publique from offres_emploi order by id"), t: await q(db, "select * from carriere_textes_information") }).toEqual(donnees);
    expect(avant.fonctions.length).toBeGreaterThanOrEqual(11);
  });
  it("CAR-17 : RLS activée sur les 5 tables, AUCUNE règle, aucun droit pour la clé publique ni pour un utilisateur connecté", async () => {
    expect(await q(db, `select relname, relrowsecurity from pg_class where relname in (${TABLES.map((t) => `'${t}'`).join(",")}) order by 1`))
      .toEqual(TABLES.slice().sort().map((relname) => ({ relname, relrowsecurity: true })));
    expect(await q(db, `select tablename from pg_policies where schemaname='public' and tablename in (${TABLES.map((t) => `'${t}'`).join(",")})`)).toEqual([]);
    for (const t of TABLES) {
      const d = await q(db, `select has_table_privilege('anon','${t}','select') a, has_table_privilege('anon','${t}','insert') ai, has_table_privilege('authenticated','${t}','select') u, has_table_privilege('authenticated','${t}','insert') ui, has_table_privilege('authenticated','${t}','delete') ud`);
      expect(d[0]).toEqual({ a: false, ai: false, u: false, ui: false, ud: false });
    }
  });
  it("toutes les fonctions car_* sont réservées à la clé de service (jamais anon ni utilisateur connecté)", async () => {
    const d = await q(db, "select proname, has_function_privilege('anon', oid, 'execute') a, has_function_privilege('authenticated', oid, 'execute') u, has_function_privilege('service_role', oid, 'execute') s from pg_proc where pronamespace='public'::regnamespace and proname like 'car\\_%' and proname not like '%interdire%' order by 1");
    expect(d.length).toBeGreaterThanOrEqual(10);
    for (const f of d) expect(f).toMatchObject({ a: false, u: false, s: true });
  });
  it("RG-CAR-08 : la version 1 du texte d'information existe et n'est ni modifiable ni supprimable", async () => {
    expect(await nb(db, "select count(*) n from carriere_textes_information where version=1")).toBe(1);
    await expect(db.query("update carriere_textes_information set texte='x' where version=1")).rejects.toThrow(/non modifiable/);
    await expect(db.query("delete from carriere_textes_information where version=1")).rejects.toThrow(/non modifiable/);
  });
  it("CT-CAR-34 (D-123) : la version 2 (CV obligatoire) existe, est immuable, la version 1 reste inchangée ; la migration 20261128000002 est rejouable sans effet", async () => {
    const mig2 = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261128000002_site_carriere_cv_obligatoire.sql"), "utf8");
    const avant = await q(db, "select version, texte from carriere_textes_information order by version");
    await db.exec(mig2);
    await db.exec(mig2);
    expect(await q(db, "select version, texte from carriere_textes_information order by version")).toEqual(avant);
    expect(avant.map((x) => x.version)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(String(avant[0].texte)).toContain("CV en PDF (facultatif)");
    expect(String(avant[1].texte)).toContain("CV en PDF (obligatoire, 2 Mo au plus)");
    await expect(db.query("update carriere_textes_information set texte='x' where version=2")).rejects.toThrow(/non modifiable/);
    await expect(db.query("delete from carriere_textes_information where version=2")).rejects.toThrow(/non modifiable/);
  });
  it("CT-CAR-34 (D-124) : la version 3 existe, est immuable, les versions 1 et 2 restent inchangées ; la NOUVELLE migration 20261128000003 est rejouable sans effet", async () => {
    const mig3 = lireMigration("20261128000003_site_carriere_texte_version_3.sql");
    const avant = await q(db, "select version, texte from carriere_textes_information order by version");
    await db.exec(mig3);
    await db.exec(mig3);
    expect(await q(db, "select version, texte from carriere_textes_information order by version")).toEqual(avant);
    expect(String(avant[0].texte)).toContain("CV en PDF (facultatif)");
    expect(String(avant[0].texte)).not.toContain("suppression de votre CV seul");
    expect(String(avant[1].texte)).toContain("CV en PDF (obligatoire, 2 Mo au plus)");
    expect(String(avant[1].texte)).not.toContain("Ce message ne remplace pas une candidature");
    expect(String(avant[1].texte)).not.toContain("suppression de votre CV seul");
    expect(String(avant[2].texte)).toContain("Ce message ne remplace pas une candidature");
    expect(String(avant[2].texte)).toContain("suppression de votre CV seul");
    await expect(db.query("update carriere_textes_information set texte='x' where version=3")).rejects.toThrow(/non modifiable/);
    await expect(db.query("delete from carriere_textes_information where version=3")).rejects.toThrow(/non modifiable/);
    // une carte peut porter la version 3, la version 2 reste liée aux cartes déjà là
    expect((await q(db, "select car_deposer($1,'TEST','Samir','v3.sql@example.org',null,null,'cle-v3','K7QM-4D9X-ZV3B','carriere/v3.pdf','CV de Samir TEST',3,$2) r", [refOffre, jour]))[0].r).toMatchObject({ ok: true });
    expect(await nb(db, "select count(*) n from candidatures where email='v3.sql@example.org' and info_version=3")).toBe(1);
  });
  it("CT-CAR-34 (D-179) : la version 4 existe, est immuable ; la migration 20261201000022 est rejouable sans effet ; les versions 1 à 3 restent inchangées et la 3 garde « pas de score »", async () => {
    const mig4 = lireMigration("20261201000022_site_carriere_texte_version_4.sql");
    const avant = await q(db, "select version, texte from carriere_textes_information order by version");
    await db.exec(mig4);
    await db.exec(mig4);
    expect(await q(db, "select version, texte from carriere_textes_information order by version")).toEqual(avant);
    expect(String(avant[2].texte)).toContain("pas de score, pas de tri automatique");
    expect(String(avant[3].texte)).toContain("pourcentage de correspondance");
    expect(String(avant[3].texte)).not.toContain("pas de score, pas de tri automatique");
    await expect(db.query("update carriere_textes_information set texte='x' where version=4")).rejects.toThrow(/non modifiable/);
    expect((await q(db, "select car_deposer($1,'TEST','Samir','v4.sql@example.org',null,null,'cle-v4','K7QM-4D9X-ZV4B','carriere/v4.pdf','CV de Samir TEST',4,$2) r", [refOffre, jour]))[0].r).toMatchObject({ ok: true });
    expect(await nb(db, "select count(*) n from candidatures where email='v4.sql@example.org' and info_version=4")).toBe(1);
  });
  it("CT-CAR-34 (D-185) : la version 5 existe, est immuable ; la migration 20261201000024 est rejouable sans effet ; la version 4 reste telle quelle", async () => {
    const mig5 = lireMigration("20261201000024_site_carriere_texte_version_5.sql");
    const avant = await q(db, "select version, texte from carriere_textes_information order by version");
    await db.exec(mig5);
    await db.exec(mig5);
    expect(await q(db, "select version, texte from carriere_textes_information order by version")).toEqual(avant);
    expect(String(avant[3].texte)).toContain("pourcentage de correspondance");
    expect(String(avant[3].texte)).not.toContain("lit le texte de votre CV");
    expect(String(avant[4].texte)).toContain("lit le texte de votre CV");
    await expect(db.query("update carriere_textes_information set texte='x' where version=5")).rejects.toThrow(/non modifiable/);
  });
  it("une carte « Site carrière » sans preuve d'information, ou l'inverse, est refusée par la base", async () => {
    await expect(db.query("insert into candidatures (offre_id, nom, prenom, email, source, date_candidature) values ($1,'A','B','sans.preuve@example.org','Site carrière','2026-12-16')", [offre])).rejects.toThrow();
    await expect(db.query("insert into candidatures (offre_id, nom, prenom, email, source, date_candidature, info_version, info_acceptee_le, reference_candidature) values ($1,'A','B','autre.src@example.org','LinkedIn','2026-12-16',1,now(),'ZZZZ-ZZZZ-ZZZZ')", [offre])).rejects.toThrow();
  });
});

describe("RG-CAR-01 à 04 : lecture publique en liste blanche", () => {
  it("la référence publique est opaque : 32 hexadécimaux, sans lien avec l'identifiant interne, différente d'une offre à l'autre", async () => {
    const o2 = await offrePubliee(db, { intitule: "Gestionnaire formation" });
    const refs = (await q(db, "select reference_publique r, id from offres_emploi")).map((x) => ({ r: String(x.r), id: String(x.id) }));
    expect(new Set(refs.map((x) => x.r)).size).toBe(refs.length);
    for (const x of refs) { expect(x.r).toMatch(/^[0-9a-f]{32}$/); expect(x.r).not.toBe(x.id.replaceAll("-", "")); }
    expect(o2).not.toBe(offre);
  });
  it("la liste ne contient que les champs publics : ni manager, ni niveau, ni poste de référence, ni identifiant, ni nombre de candidats", async () => {
    const l = (await q(db, "select car_offres_publiques($1) r", [jour]))[0].r as Record<string, unknown>[];
    const o = l.find((x) => x.reference === refOffre)!;
    expect(Object.keys(o).sort()).toEqual(["contrat", "date_cloture", "date_publication", "intitule", "reference", "service"]);
    const brut = JSON.stringify(l);
    expect(brut).not.toMatch(/FRANCOIS|1002|Employé N3|Gestionnaire paie|id_manager|candidatures|description/);
    expect(brut).not.toContain(offre);
  });
  it("le détail ajoute description, profil et compétences, et rien d'interne", async () => {
    const d = (await q(db, "select car_offre_publique($1,$2) r", [refOffre, jour]))[0].r as Record<string, unknown>;
    expect(Object.keys(d).sort()).toEqual(["competences", "contrat", "date_cloture", "date_publication", "description", "intitule", "profil", "reference", "service"]);
    expect(JSON.stringify(d)).not.toMatch(/FRANCOIS|1002|Employé N3|Gestionnaire paie|id_manager/);
  });
  it("RG-CAR-02 : visible le 29/01/2027 (jour de clôture), invisible le 30/01/2027 ; prolongée, elle redevient visible", async () => {
    const vis = async (j: string) => ((await q(db, "select car_offre_publique($1,$2) r", [refOffre, j]))[0].r) !== null;
    expect(await vis("2027-01-29")).toBe(true);
    expect(await vis("2027-01-30")).toBe(false);
    expect(((await q(db, "select car_offres_publiques('2027-01-30') r"))[0].r as { reference: string }[]).some((x) => x.reference === refOffre)).toBe(false);
    await db.query("select rec_enregistrer_offre($1, jsonb_build_object('intitule','Chargé(e) de paie','code_service','RH','type_contrat','CDI','niveau_classification','Employé N3','description','d','profil_recherche','p','competences',jsonb_build_array('SIRH'),'poste_reference','Gestionnaire paie','id_manager','1002','date_cloture','2027-02-12'), 1091, 'RH')", [offre]);
    expect(await vis("2027-01-30")).toBe(true);
  });
  it("RG-CAR-04 : brouillon, annulée, pourvue, inexistante, mal formée : MÊME réponse (null)", async () => {
    const brouillon = String((await q(db, "select rec_enregistrer_offre(null, '{\"intitule\":\"Brouillon\"}'::jsonb, 1091, 'RH') r"))[0].r && (await q(db, "select id from offres_emploi where intitule='Brouillon'"))[0].id);
    const annulee = await offrePubliee(db, { intitule: "A annuler" });
    await db.query("select rec_annuler_offre($1, 1091, 'RH')", [annulee]);
    for (const id of [brouillon, annulee]) {
      const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [id]))[0].r);
      expect((await q(db, "select car_offre_publique($1,$2) r", [ref, jour]))[0].r).toBeNull();
    }
    for (const ref of ["0".repeat(32), "n'importe quoi", "", offre]) expect((await q(db, "select car_offre_publique($1,$2) r", [ref, jour]))[0].r).toBeNull();
    const liste = JSON.stringify((await q(db, "select car_offres_publiques($1) r", [jour]))[0].r);
    expect(liste).not.toContain("Brouillon");
    expect(liste).not.toContain("A annuler");
  });
});

describe("RG-CAR-09, 10, 11, 13 : dépôt tout ou rien", () => {
  it("RG-CAR-13 : la carte arrive dans « Nouveau », source « Site carrière », date du jour, e-mail en minuscules, historique « Système (site carrière) », journal sans donnée personnelle", async () => {
    const r = await deposer("SAMIR.TEST@Example.org", { msg: "Bonjour", cv: "carriere/abc.pdf" });
    expect(r.ok).toBe(true);
    const c = (await q(db, "select * from candidatures where id=$1", [r.id]))[0];
    expect(c).toMatchObject({ colonne: "Nouveau", source: "Site carrière", email: "samir.test@example.org", info_version: 1, cv_type: "pdf", cv_chemin: "carriere/abc.pdf", cv_nom: "CV de Samir TEST", message_candidat: "Bonjour" });
    expect((await q(db, "select date_candidature::text d from candidatures where id=$1", [r.id]))[0].d).toBe("2026-12-16");
    expect(c.reference_candidature).toBeTruthy();
    const h = await q(db, "select evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle from historique_candidature where candidature_id=$1", [r.id]);
    expect(h).toEqual([{ evenement: "creation", colonne_depart: null, colonne_arrivee: "Nouveau", auteur_id: null, auteur_libelle: "Système (site carrière)" }]);
    const j = JSON.stringify(await q(db, "select * from journal_recrutement where candidature_id=$1", [r.id]));
    expect(j).toContain("Système (site carrière)");
    expect(j).not.toMatch(/samir|TEST|example\.org|Bonjour/i);
  });
  it("RG-CAR-10 : doublon refusé (majuscules, carte saisie à la main par le RH, carte refusée) ; rien créé, rien modifié ; autre offre acceptée", async () => {
    await db.query("select rec_creer_candidature($1,'MARCHAND','Léa','lea.marchand@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1002,'A F')", [offre]);
    const avant = await nb(db, "select count(*) n from candidatures");
    const d1 = await deposer("LEA.MARCHAND@example.org");
    expect(d1).toEqual({ ok: false, code: "CAR_DOUBLON" });
    const d2 = await deposer("samir.test@example.org", { cv: "carriere/second.pdf" });
    expect(d2).toEqual({ ok: false, code: "CAR_DOUBLON" });
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
    expect(await nb(db, "select count(*) n from candidatures where cv_chemin='carriere/second.pdf'")).toBe(0);
    // Léa est inchangée
    expect(await nb(db, "select count(*) n from candidatures where lower(email)='lea.marchand@example.org' and source='LinkedIn' and colonne='Nouveau'")).toBe(1);
    // refusée : toujours un doublon
    const lea = String((await q(db, "select id from candidatures where lower(email)='lea.marchand@example.org'"))[0].id);
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [lea]);
    expect(await deposer("lea.marchand@example.org")).toEqual({ ok: false, code: "CAR_DOUBLON" });
    // autre offre : acceptée (une carte par offre)
    const o2 = String((await q(db, "select reference_publique r from offres_emploi where intitule='Gestionnaire formation'"))[0].r);
    expect((await deposer("samir.test@example.org", { ref: o2 })).ok).toBe(true);
    // compteur anonyme des doublons écartés
    expect(await nb(db, "select coalesce(sum(nombre),0) n from carriere_ecartes where code='doublon' and offre_id=$1", [offre])).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(await q(db, "select * from carriere_ecartes"))).not.toMatch(/example|samir|lea/i);
  });
  it("RG-CAR-12 : un e-mail de collaborateur n'est pas reconnu (carte externe, aucun lien) ; le doublon avec une carte « Interne » est neutre", async () => {
    const o3 = await offrePubliee(db, { intitule: "Offre collab" });
    const ref3 = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o3]))[0].r);
    const email = String((await q(db, "select email from collaborateurs where id_collaborateur=1004"))[0].email);
    const r = await deposer(email.toUpperCase(), { ref: ref3 });
    expect(r.ok).toBe(true);
    expect(await q(db, "select source, collaborateur_id from candidatures where id=$1", [r.id])).toEqual([{ source: "Site carrière", collaborateur_id: null }]);
    const o4 = await offrePubliee(db, { intitule: "Offre interne" });
    const ref4 = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o4]))[0].r);
    expect((await q(db, "select rec_postuler_interne($1,1004,'{}'::text[],null,'C F') r", [o4]))[0].r).toMatchObject({ ok: true });
    expect(await deposer(email.toUpperCase(), { ref: ref4 })).toEqual({ ok: false, code: "CAR_DOUBLON" });
  });
  it("RG-CAR-09 : offre pourvue, annulée, clôture dépassée à l'instant de l'envoi : refus en bloc, aucune carte", async () => {
    // la base croit être le 16/12/2026 : la clôture du scénario ne doit pas dépendre du jour où les tests tournent
    await db.exec(`create or replace function public.date_du_jour_paris() returns date language sql stable as $$ select date '2026-12-16' $$`);
    const o = await offrePubliee(db, { intitule: "Offre fermante", date_cloture: "2026-12-20" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const avant = await nb(db, "select count(*) n from candidatures");
    expect(await deposer("tard@example.org", { ref, jour: "2026-12-21" })).toEqual({ ok: false, code: "CAR_OFFRE_FERMEE" });
    expect((await deposer("pile@example.org", { ref, jour: "2026-12-20" })).ok).toBe(true);
    await db.query("select rec_annuler_offre($1, 1091, 'RH')", [o]);
    expect(await deposer("annule@example.org", { ref })).toEqual({ ok: false, code: "CAR_OFFRE_FERMEE" });
    expect(await deposer("x@example.org", { ref: "0".repeat(32) })).toEqual({ ok: false, code: "CAR_OFFRE_FERMEE" });
    expect(await nb(db, "select count(*) n from candidatures where lower(email) in ('tard@example.org','annule@example.org','x@example.org')")).toBe(0);
    expect(avant).toBeGreaterThan(0);
    await db.exec(`create or replace function public.date_du_jour_paris() returns date language sql stable as $$ select (now() at time zone 'Europe/Paris')::date $$`);
  });
  it("RG-CAR-11 : 3 candidatures acceptées au plus par 24 h pour une même adresse, toutes offres confondues ; autre jour après 24 h", async () => {
    const refs: string[] = [];
    for (const t of ["Limite A", "Limite B", "Limite C", "Limite D"]) {
      const id = await offrePubliee(db, { intitule: t });
      refs.push(String((await q(db, "select reference_publique r from offres_emploi where id=$1", [id]))[0].r));
    }
    const cle = "cle-limite";
    for (const r of refs.slice(0, 3)) expect((await deposer("limite@example.org", { ref: r, cle })).ok).toBe(true);
    expect(await deposer("limite@example.org", { ref: refs[3], cle })).toEqual({ ok: false, code: "CAR_LIMITE" });
    expect(await nb(db, "select count(*) n from candidatures where email='limite@example.org'")).toBe(3);
    // 24 heures plus tard : acceptée
    await db.query("update carriere_limites set instant = instant - interval '25 hours' where cle=$1", [cle]);
    expect((await deposer("limite@example.org", { ref: refs[3], cle })).ok).toBe(true);
  });
  it("QRC-17 : plafond de sécurité de 100 candidatures du site par offre et par jour : au-delà, refus générique et compteur", async () => {
    const o = await offrePubliee(db, { intitule: "Plafond" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    await db.query(`insert into candidatures (offre_id, nom, prenom, email, source, date_candidature, info_version, info_acceptee_le, reference_candidature)
      select $1, 'N', 'P', 'p' || g || '@example.org', 'Site carrière', '2026-12-16', 1, now(), 'REF-' || g from generate_series(1, 100) g`, [o]);
    expect(await deposer("cent-un@example.org", { ref })).toEqual({ ok: false, code: "CAR_LIMITE" });
    expect(await nb(db, "select count(*) n from candidatures where email='cent-un@example.org'")).toBe(0);
    expect(await nb(db, "select coalesce(sum(nombre),0) n from carriere_ecartes where code='plafond' and offre_id=$1", [o])).toBe(1);
    // le lendemain, le plafond repart à zéro
    expect((await deposer("cent-un@example.org", { ref, jour: "2026-12-17" })).ok).toBe(true);
  });
  it("RG-CAR-11 : 5 envois par heure et par poste, refus compris ; les compteurs sont hachés et effacés après 24 h", async () => {
    const cle = "h".repeat(64);
    const res: boolean[] = [];
    for (let i = 0; i < 7; i++) res.push((await q(db, "select car_limite_ip($1) r", [cle]))[0].r as boolean);
    expect(res).toEqual([true, true, true, true, true, false, false]);
    await db.query("update carriere_limites set instant = instant - interval '25 hours' where genre='ip'");
    expect((await q(db, "select car_limite_ip($1) r", ["autre-poste"]))[0].r).toBe(true);
    expect(await nb(db, "select count(*) n from carriere_limites where genre='ip' and cle=$1", [cle])).toBe(0);
  });
  it("double clic : une seule carte (les envois simultanés d'une même adresse produisent un seul enregistrement)", async () => {
    const o = await offrePubliee(db, { intitule: "Double clic" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const [a, b] = await Promise.all([deposer("double@example.org", { ref }), deposer("double@example.org", { ref })]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    expect(await nb(db, "select count(*) n from candidatures where email='double@example.org'")).toBe(1);
  });
  it("RG-CAR-09 point 5 : l'échec du dépôt du CV retire la carte (jamais une carte avec un CV annoncé mais absent)", async () => {
    const o = await offrePubliee(db, { intitule: "Echec CV" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const r = await deposer("echec.cv@example.org", { ref, cv: "carriere/perdu.pdf" });
    expect((await q(db, "select car_annuler_depot($1) r", [r.id]))[0].r).toBe(true);
    expect(await nb(db, "select count(*) n from candidatures where email='echec.cv@example.org'")).toBe(0);
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1", [r.id])).toBe(0);
    // une carte d'une autre source ou déjà avancée ne peut pas être retirée par cette fonction
    const lea = String((await q(db, "select id from candidatures where source='LinkedIn' limit 1"))[0].id);
    expect((await q(db, "select car_annuler_depot($1) r", [lea]))[0].r).toBe(false);
  });
  it("RG-REC-14, 48 : les autres cartes restent non supprimables et leur historique non modifiable, même avec la clé de service", async () => {
    const lea = String((await q(db, "select id from candidatures where source='LinkedIn' limit 1"))[0].id);
    await expect(db.query("delete from candidatures where id=$1", [lea])).rejects.toThrow(/Suppression interdite/);
    await expect(db.query("delete from historique_candidature where candidature_id=$1", [lea])).rejects.toThrow(/non modifiable/);
    await expect(db.query("update historique_candidature set auteur_libelle='x' where candidature_id=$1", [lea])).rejects.toThrow(/non modifiable/);
    // même une carte « Site carrière » ne se supprime pas en dehors des fonctions de purge
    const site = String((await q(db, "select id from candidatures where source='Site carrière' limit 1"))[0].id);
    await expect(db.query("delete from candidatures where id=$1", [site])).rejects.toThrow(/Suppression interdite/);
    await expect(db.query("delete from historique_candidature where candidature_id=$1", [site])).rejects.toThrow(/non modifiable/);
  });
});

describe("RG-CAR-14 : repère « Non consultée » par personne", () => {
  it("chacun a son repère ; le manager rattaché ne voit que ses offres ; un manager non rattaché n'a aucun signal", async () => {
    const o = await offrePubliee(db, { intitule: "Signal paie" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const c = await deposer("signal@example.org", { ref });
    const s = async (p: number, rh: boolean) => ((await q(db, "select car_signaux($1,$2) r", [p, rh]))[0].r as { offre_id: string; nombre: number }[]).filter((x) => x.offre_id === o);
    expect(await s(1091, true)).toEqual([{ offre_id: o, intitule: "Signal paie", nombre: 1 }]);
    expect(await s(1002, false)).toEqual([{ offre_id: o, intitule: "Signal paie", nombre: 1 }]);
    expect(await s(1094, false)).toEqual([]);
    await db.query("select car_marquer_consultee($1, 1002, false)", [c.id]);
    expect(await s(1002, false)).toEqual([]);
    expect(await s(1091, true)).toHaveLength(1);
    expect(JSON.stringify(await s(1091, true))).not.toMatch(/signal@|TEST|Samir/);
    await db.query("select car_marquer_consultee($1, 1091, true)", [c.id]);
    expect(await s(1091, true)).toEqual([]);
    // un manager non rattaché ne peut pas poser de repère, même en appelant la fonction directement
    await db.query("select car_marquer_consultee($1, 1094, false)", [c.id]);
    expect(await nb(db, "select count(*) n from carriere_consultations where collaborateur_id=1094")).toBe(0);
    // une carte d'une autre source n'est jamais « non consultée »
    const lea = String((await q(db, "select id from candidatures where source='LinkedIn' limit 1"))[0].id);
    await db.query("select car_marquer_consultee($1, 1002, false)", [lea]);
    expect(await nb(db, "select count(*) n from carriere_consultations where candidature_id=$1", [lea])).toBe(0);
  });
});

describe("RG-CAR-17, 18 ; CT-CAR-29, 30 : purge à 2 ans et effacement à la demande (date injectée)", () => {
  const nouvelleCarte = async (email: string) => {
    const o = await offrePubliee(db, { intitule: `Purge ${email}` });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const r = await deposer(email, { ref, cv: `carriere/${email}.pdf` });
    return { id: String(r.id), offre: o };
  };
  const refuser = async (id: string, refuseLe: string) => {
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [id]);
    await db.query("update candidatures set refuse_le=$2::timestamptz where id=$1", [id, refuseLe]);
  };
  const aPurger = async (j: string) => ((await q(db, "select car_a_purger($1) r", [j]))[0].r as { id: string; motif: string; partiel: boolean }[]);
  it("refus le 17/12/2026 : conservée jusqu'au 17/12/2028 ; absente de la liste à J-1 et J, présente à J+1 (18/12/2028)", async () => {
    const c = await nouvelleCarte("purge1@example.org");
    await refuser(c.id, "2026-12-17T10:00:00+01:00");
    expect((await aPurger("2028-12-16")).some((x) => x.id === c.id)).toBe(false);
    expect((await aPurger("2028-12-17")).some((x) => x.id === c.id)).toBe(false);
    expect((await aPurger("2028-12-18")).find((x) => x.id === c.id)).toMatchObject({ motif: "expiration", partiel: false });
  });
  it("refus le 29/02/2028 : fin de conservation le 28/02/2030 (jour inexistant → dernier jour du mois)", async () => {
    const c = await nouvelleCarte("purge2@example.org");
    await refuser(c.id, "2028-02-29T10:00:00+01:00");
    expect((await aPurger("2030-02-28")).some((x) => x.id === c.id)).toBe(false);
    expect((await aPurger("2030-03-01")).some((x) => x.id === c.id)).toBe(true);
  });
  it("suppression réelle : carte, historique, notes, entretiens, repères supprimés ; trace anonyme au MOIS, sans référence ni nom ; journal sans donnée personnelle", async () => {
    const c = await nouvelleCarte("purge3@example.org");
    await db.query("insert into notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1,'NOTE-SECRETE',1002,'A F')", [c.id]);
    await db.query("select car_marquer_consultee($1, 1091, true)", [c.id]);
    await refuser(c.id, "2026-12-17T10:00:00+01:00");
    const r = (await q(db, "select car_supprimer($1,'expiration','oui','2028-12-18',null,'Système (site carrière)') r", [c.id]))[0].r;
    expect(r).toEqual({ ok: true, partiel: false });
    for (const t of ["candidatures", "historique_candidature", "notes_candidature", "carriere_consultations"]) {
      expect(await nb(db, `select count(*) n from ${t} where ${t === "candidatures" ? "id" : "candidature_id"}=$1`, [c.id])).toBe(0);
    }
    const trace = await q(db, "select source, mois::text m, colonne, nombre from carriere_traces_anonymes where offre_id=$1", [c.offre]);
    expect(trace).toEqual([{ source: "Site carrière", m: "2026-12-01", colonne: "Refusé", nombre: 1 }]);
    const journal = JSON.stringify(await q(db, "select * from journal_recrutement where candidature_id=$1 order by id", [c.id]));
    expect(journal).toContain("purge_carriere");
    expect(journal).not.toMatch(/purge3|example\.org|Samir|NOTE-SECRETE/);
    // rejouée : introuvable, rien d'autre ne bouge
    expect((await q(db, "select car_supprimer($1,'expiration','oui','2028-12-18',null,null) r", [c.id]))[0].r).toMatchObject({ ok: false, code: "CAR_INTROUVABLE" });
  });
  it("le fichier n'a pas pu être supprimé : la carte reste, la trace le dit, le passage suivant recommence", async () => {
    const c = await nouvelleCarte("purge4@example.org");
    await refuser(c.id, "2026-12-17T10:00:00+01:00");
    expect((await q(db, "select car_supprimer($1,'expiration','non','2028-12-18',null,null) r", [c.id]))[0].r).toMatchObject({ ok: false, code: "CAR_FICHIER" });
    expect(await nb(db, "select count(*) n from candidatures where id=$1", [c.id])).toBe(1);
    expect(await nb(db, "select count(*) n from journal_recrutement where evenement='purge_carriere_echec' and candidature_id=$1", [c.id])).toBe(1);
    expect((await aPurger("2028-12-18")).some((x) => x.id === c.id)).toBe(true);
  });
  it("RG-CAR-17 point 5 : une candidature sans mouvement depuis 2 ans est purgée ; une carte en cours plus récente ne l'est pas", async () => {
    const c = await nouvelleCarte("inactive@example.org");
    const aujourdhui = String((await q(db, "select public.date_du_jour_paris()::text d"))[0].d);
    const plus = (annees: number, jours: number) => ajouterAnneesJours(aujourdhui, annees, jours);
    expect((await aPurger(plus(2, 0))).some((x) => x.id === c.id)).toBe(false);
    expect((await aPurger(plus(2, 1))).find((x) => x.id === c.id)).toMatchObject({ motif: "inactivite" });
  });
  it("candidat « Intégré » : seules les pièces (CV, message, notes) sont effacées, 2 ans après l'arrivée ; la carte reste", async () => {
    const c = await nouvelleCarte("integre@example.org");
    await db.query("update candidatures set message_candidat='un message' where id=$1", [c.id]);
    await db.query("select rec_deplacer($1,'Nouveau','Présélectionné',1091,'RH',true,null,null,null)", [c.id]);
    await db.query("select rec_planifier_entretien($1,'Visio','2026-12-18T10:00:00Z',60,array[1002],1091,'RH')", [c.id]).catch(() => undefined);
    await db.query("update candidatures set colonne='Intégré', integre_le='2026-12-22T10:00:00+01:00', date_arrivee='2027-01-04' where id=$1", [c.id]);
    await db.query("insert into notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1,'NOTE',1002,'A F')", [c.id]);
    expect((await aPurger("2028-12-22")).some((x) => x.id === c.id)).toBe(false);
    expect((await aPurger("2028-12-23")).find((x) => x.id === c.id)).toMatchObject({ partiel: true });
    expect((await q(db, "select car_supprimer($1,'expiration','oui','2028-12-23',null,null) r", [c.id]))[0].r).toEqual({ ok: true, partiel: true });
    expect(await q(db, "select cv_chemin, message_candidat, colonne, nom from candidatures where id=$1", [c.id])).toEqual([{ cv_chemin: null, message_candidat: null, colonne: "Intégré", nom: "TEST" }]);
    expect(await nb(db, "select count(*) n from notes_candidature where candidature_id=$1", [c.id])).toBe(0);
    expect((await aPurger("2030-01-01")).some((x) => x.id === c.id)).toBe(false); // plus rien à effacer : jamais re-listée
  });
  it("une carte d'une autre source n'est jamais purgée ni effacée par ces fonctions", async () => {
    const lea = String((await q(db, "select id from candidatures where source='LinkedIn' limit 1"))[0].id);
    expect((await q(db, "select car_supprimer($1,'effacement','sans_cv','2026-12-20',1091,'RH') r", [lea]))[0].r).toMatchObject({ ok: false, code: "CAR_INTROUVABLE" });
    expect((await aPurger("2099-01-01")).some((x) => x.id === lea)).toBe(false);
  });
});

/** Date + n années + j jours (calendrier de l'ordinateur de test). */
function ajouterAnneesJours(d: string, annees: number, jours: number): string {
  const [a, m, j] = d.split("-").map(Number);
  const x = new Date(Date.UTC(a + annees, m - 1, j + jours));
  return x.toISOString().slice(0, 10);
}

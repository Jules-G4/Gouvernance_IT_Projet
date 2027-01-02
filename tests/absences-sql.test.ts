/**
 * Fonctions SQL des absences, jouées sur une vraie base PostgreSQL embarquée (PGlite) avec les migrations du dépôt.
 * Elles portent la règle « statut, solde et trace changent ensemble » (PA-07) : on les teste pour de bon, pas en simulation.
 * Les rôles et le schéma d'authentification de Supabase sont remplacés par de simples bouchons.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;

const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const solde = async (id: number, col = "solde_cp") => Number((await q(`select ${col} as s from collaborateurs where id_collaborateur=$1`, [id]))[0].s);
const erreur = async (sql: string, p: unknown[] = []) => {
  try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; }
};
const personne = (id: number, svc: string, mgr: number | null, profil: string, cp: number | null, rtt: number | null, contrat = "CDI") =>
  db.query(
    `insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
     values ($1,'N','P',$2,'1990-01-01','2020-01-01',$8,$3,'x','x','Cadre',3000,1,$4,$5,$6,$7)`,
    [id, `${id}@x.fr`, svc, cp, rtt, mgr, profil, contrat],
  );
const envoi = (collab: number, type: string, debut: string, fin: string, o: { dpm?: boolean; fmidi?: boolean; duree?: number; statut?: string; brouillon?: string | null } = {}) =>
  fn(`select envoyer_absence($1,'Test',$2,$3,$4,$5,$6,null,$7,$8,$9) as r`, [collab, type, debut, fin, o.dpm ?? false, o.fmidi ?? false, o.duree ?? 3, o.statut ?? "en_attente", o.brouillon ?? null]);
const decider = (id: string, auteur: number, action: string, duree: number, motif: string | null = null, comm: string | null = null, pour: number | null = null) =>
  fn(`select decider_absence($1,$2,'Valideur',$3,$4,$5,$6,$7,null) as r`, [id, auteur, action, duree, motif, comm, pour]);
const annuler = (id: string, auteur: number, origine: string, motif: string | null = null) =>
  fn(`select annuler_absence($1,$2,'Auteur',$3,$4) as r`, [id, auteur, origine, motif]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  // le scénario se déroule mi-décembre 2026 : « absence non commencée » ne doit pas dépendre du jour où les tests tournent
  await db.exec(`create or replace function public.date_du_jour_paris() returns date language sql stable as $$ select date '2026-12-15' $$`);
  await personne(1004, "RH", 1002, "COLLABORATEUR", 13.4, 2);
  await personne(1002, "RH", 1094, "MANAGER", 8.4, 0.7);
  await personne(1009, "RH", 1002, "COLLABORATEUR", 1.7, 6.1);
  await personne(1091, "DIR", null, "RH_ADMIN", 0.7, 5.2);
});
afterAll(async () => { await db.close(); });

describe("Migration des absences : référentiels fixes (RG-GTA-52, 59, 73)", () => {
  it("RG-GTA-59, 163 : 23 types (CONGE_N1 de RG-GTA-184, 5 d'origine, 10 de D-150, le télétravail de D-186 et 6 situations particulières de D-187), seuls CP et RTT touchent un solde, la Maladie n'est pas refusable", async () => {
    const t = await q("select code, solde_deduit, refusable from types_absence order by code");
    expect(t).toHaveLength(23);
    expect(t.find((x) => x.code === "CP")?.solde_deduit).toBe("cp");
    expect(t.find((x) => x.code === "RTT")?.solde_deduit).toBe("rtt");
    expect(t.filter((x) => x.solde_deduit === null).map((x) => x.code).sort()).toEqual(["ACCIDENT_TRAVAIL", "ANR", "ASSOCIATION", "Autre", "CONGE_EXCEPTIONNEL", "CONGE_N1", "CONGE_PATHOLOGIQUE", "DELEGATION", "DEUIL_ENFANT", "EVENEMENT_FAMILIAL", "HEURES_SYNDICALES", "INSTANCES_REPRESENTATIVES", "JOURNEE_ECOLE", "MECENAT", "Maladie", "NAISSANCE_ADOPTION", "PATERNITE", "PROCHE_AIDANT", "RESERVE", "REVISION", "TELETRAVAIL"]);
    expect(t.find((x) => x.code === "Maladie")?.refusable).toBe(false);
  });
  it("RG-GTA-52, 53 : 22 jours fériés dont les lundis de Pentecôte 2026 et 2027", async () => {
    expect(await q("select count(*)::int as n from jours_feries")).toEqual([{ n: 22 }]);
    expect((await q("select jour::text as j from jours_feries where libelle = 'Lundi de Pentecôte' order by jour")).map((x) => x.j)).toEqual(["2026-05-25", "2027-05-17"]);
  });
  it("RG-GTA-73 : table des désignés de D-051 ; 1015 n'y figure pas et ne peut pas y être ajouté", async () => {
    const t = await q("select code_service, id_rh_admin from rh_designes order by code_service");
    expect(Object.fromEntries(t.map((x) => [x.code_service, x.id_rh_admin]))).toEqual({
      ACHAT: 1095, COMPTA: 1091, DIR: 1014, IT: 1093, JUR: 1091, LOG: 1091, MKT: 1093, RH: 1091, VENTES: 1095,
    });
    expect(await erreur("insert into rh_designes (code_service, id_rh_admin) values ('RH', 1015) on conflict (code_service) do update set id_rh_admin = 1015")).toMatch(/check/);
  });
});

describe("Scénario 5.5 en base : envoi, validation, déduction (RG-GTA-75, 83)", () => {
  let id = "";
  it("l'envoi ne touche aucun solde ; la trace « envoi » est écrite", async () => {
    const r = await envoi(1004, "CP", "2026-12-21", "2026-12-23", { duree: 3 });
    expect(r.ok).toBe(true);
    id = String(r.id);
    expect(await solde(1004)).toBe(13.4);
    expect((await q("select evenement from journal_absences where demande_id = $1", [id])).map((x) => x.evenement)).toEqual(["envoi"]);
  });
  it("chevauchement : une RTT le 23/12 est refusée sous verrou ; le 24/12 passe ; matin et après-midi du même jour ne se chevauchent pas", async () => {
    expect(await envoi(1004, "RTT", "2026-12-23", "2026-12-23", { duree: 1 })).toMatchObject({ ok: false, code: "chevauchement" });
    expect((await envoi(1004, "RTT", "2026-12-24", "2026-12-24", { duree: 1 })).ok).toBe(true);
    expect((await envoi(1004, "ANR", "2027-02-02", "2027-02-02", { fmidi: true, duree: 0.5 })).ok).toBe(true);
    expect((await envoi(1004, "ANR", "2027-02-02", "2027-02-02", { dpm: true, duree: 0.5 })).ok).toBe(true);
    expect(await envoi(1004, "ANR", "2027-02-02", "2027-02-02", { duree: 1 })).toMatchObject({ ok: false, code: "chevauchement" });
  });
  it("chevauchement sur un seul samedi ou un seul férié : pas un vrai chevauchement", async () => {
    expect((await envoi(1004, "ANR", "2027-03-25", "2027-03-27", { duree: 2 })).ok).toBe(true); // jeu. → sam.
    expect((await envoi(1004, "ANR", "2027-03-27", "2027-03-28", { duree: 0 })).ok).toBe(true); // sam. → dim., zone commune = samedi
  });
  it("la validation par 1002 déduit 3 j une seule fois : 13,4 → 10,4 ; un second « Valider » est refusé et ne déduit rien", async () => {
    const r = await decider(id, 1002, "valider", 3);
    expect(r).toMatchObject({ ok: true, statut: "validee", solde_type: "cp", solde_avant: 13.4, solde_apres: 10.4 });
    expect(await solde(1004)).toBe(10.4);
    expect(await decider(id, 1002, "valider", 3)).toMatchObject({ ok: false, code: "pas_en_attente", statut: "validee", decide_par: 1002 });
    expect(await solde(1004)).toBe(10.4);
    const j = await q("select evenement, solde_avant::float as a, solde_apres::float as b from journal_absences where demande_id = $1 order by id", [id]);
    expect(j).toEqual([{ evenement: "envoi", a: null, b: null }, { evenement: "validation", a: 13.4, b: 10.4 }]);
  });
  it("l'annulation par l'auteur d'une absence non commencée recrédite exactement la durée décomptée : 10,4 → 13,4", async () => {
    const r = await annuler(id, 1004, "auteur");
    expect(r).toMatchObject({ ok: true, ancien_statut: "validee", solde_type: "cp", solde_avant: 10.4, solde_apres: 13.4 });
    expect(await solde(1004)).toBe(13.4);
    expect(await annuler(id, 1004, "auteur")).toMatchObject({ ok: false, code: "statut_definitif" });
    expect(await solde(1004)).toBe(13.4);
  });
});

describe("Règles de décision en base (RG-GTA-61, 71, 74, 75, 76)", () => {
  it("RG-GTA-75 : solde insuffisant (1,7 j pour 2 j) : validation refusée, solde et statut inchangés", async () => {
    const r = await envoi(1009, "CP", "2027-01-04", "2027-01-05", { duree: 2 });
    expect(await decider(String(r.id), 1002, "valider", 2)).toMatchObject({ ok: false, code: "solde_insuffisant", solde: 1.7, duree: 2 });
    expect(await solde(1009)).toBe(1.7);
    expect((await q("select statut from demandes_absence where id = $1", [r.id]))[0].statut).toBe("en_attente");
    // durée = solde : validée, solde 0,0
    const r2 = await envoi(1009, "CP", "2027-02-01", "2027-02-01", { duree: 1 });
    await q("update collaborateurs set solde_cp = 1 where id_collaborateur = 1009");
    expect(await decider(String(r2.id), 1002, "valider", 1)).toMatchObject({ ok: true, solde_apres: 0 });
  });
  it("RG-GTA-76 : refus sans motif ou « Autre motif » sans commentaire refusés ; refus valide : aucun solde ne bouge ; décision définitive", async () => {
    const r = String((await envoi(1009, "RTT", "2027-03-01", "2027-03-01", { duree: 1 })).id);
    expect(await decider(r, 1002, "refuser", 1)).toMatchObject({ ok: false, code: "motif_manquant" });
    expect(await decider(r, 1002, "refuser", 1, "Autre motif")).toMatchObject({ ok: false, code: "commentaire_manquant" });
    expect(await decider(r, 1002, "refuser", 1, "Motif inventé")).toMatchObject({ ok: false });
    expect(await decider(r, 1002, "refuser", 1, "Nécessités de service")).toMatchObject({ ok: true, statut: "refusee" });
    expect(await solde(1009, "solde_rtt")).toBe(6.1);
    expect(await decider(r, 1002, "valider", 1)).toMatchObject({ ok: false, code: "pas_en_attente", statut: "refusee" });
    expect(await erreur("update demandes_absence set statut = 'en_attente' where id = $1", [r])).toMatch(/définitive/);
  });
  it("RG-GTA-74 : personne ne traite sa propre demande, même par appel direct à la fonction", async () => {
    const r = String((await envoi(1002, "ANR", "2027-04-01", "2027-04-01", { duree: 1 })).id);
    expect(await decider(r, 1002, "valider", 1)).toMatchObject({ ok: false, code: "propre_demande" });
    expect(await annuler(r, 1002, "rh", "Changement de situation")).toMatchObject({ ok: false, code: "propre_demande" });
  });
  it("RG-GTA-61 : une Maladie ne se refuse pas ; elle se prend en compte sans toucher aucun solde", async () => {
    const r = String((await envoi(1004, "Maladie", "2026-12-07", "2026-12-08", { duree: 2 })).id);
    expect(await decider(r, 1091, "refuser", 2, "Autre motif", "non")).toMatchObject({ ok: false, code: "maladie_non_refusable" });
    expect(await decider(r, 1091, "valider", 2)).toMatchObject({ ok: false, code: "action_inadaptee" });
    const avant = [await solde(1004), await solde(1004, "solde_rtt")];
    expect(await decider(r, 1091, "prendre_en_compte", 2)).toMatchObject({ ok: true, solde_type: null, solde_apres: null });
    expect([await solde(1004), await solde(1004, "solde_rtt")]).toEqual(avant);
  });
  it("QR-26 : aucun commentaire n'est possible en base pour une Maladie", async () => {
    expect(await erreur("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, commentaire) values (1004,'Maladie','2026-12-01','2026-12-01','brouillon','opération')")).toMatch(/check/);
  });
});

describe("Annulation par un RH_ADMIN et règles de non-retour (RG-GTA-77, 78, 79)", () => {
  it("RG-GTA-78 : 1091 annule le CP validé de 1004 avec un motif : recrédit ; sans motif (moins de 5 caractères), refusé ; pas sa propre absence", async () => {
    const r = String((await envoi(1004, "CP", "2027-05-10", "2027-05-12", { duree: 3 })).id);
    await decider(r, 1002, "valider", 3);
    const avant = await solde(1004);
    expect(await annuler(r, 1091, "rh", "ok")).toMatchObject({ ok: false, code: "motif_manquant" });
    expect(await annuler(r, 1004, "rh", "Changement de situation")).toMatchObject({ ok: false, code: "propre_demande" });
    expect(await annuler(r, 1091, "rh", "Changement de situation")).toMatchObject({ ok: true, solde_apres: Math.round((avant + 3) * 10) / 10 });
    expect(await solde(1004)).toBe(Math.round((avant + 3) * 10) / 10);
    const j = await q("select evenement, auteur_id, motif from journal_absences where demande_id = $1 and evenement = 'annulation_rh'", [r]);
    expect(j).toEqual([{ evenement: "annulation_rh", auteur_id: 1091, motif: "Changement de situation" }]);
  });
  it("RG-GTA-77 : l'auteur ne peut annuler une absence validée qu'avant son début (date du jour à Paris)", async () => {
    const r = String((await envoi(1004, "ANR", "2026-01-05", "2026-01-06", { duree: 2 })).id);
    await decider(r, 1002, "valider", 2);
    expect(await annuler(r, 1004, "auteur")).toMatchObject({ ok: false, code: "deja_commencee" });
    expect(await annuler(r, 1009, "auteur")).toMatchObject({ ok: false, code: "pas_auteur" });
    expect(await annuler(r, 1091, "rh", "Erreur de dates")).toMatchObject({ ok: true });
  });
  it("RG-GTA-82 : annulation par le système, sans auteur, avec le motif « Contrat échu »", async () => {
    const r = String((await envoi(1009, "ANR", "2027-06-01", "2027-06-01", { duree: 1 })).id);
    expect(await annuler(r, 0, "systeme", "Contrat échu le 31/12/2026")).toMatchObject({ ok: true });
    expect((await q("select auteur_id, auteur_libelle from journal_absences where demande_id = $1 and evenement = 'annulation_systeme'", [r]))[0]).toEqual({ auteur_id: null, auteur_libelle: "Système" });
  });
  it("RG-GTA-79 : annuler une demande En attente ne recrédite rien", async () => {
    const avant = await solde(1004);
    const r = String((await envoi(1004, "CP", "2027-07-05", "2027-07-06", { duree: 2 })).id);
    expect(await annuler(r, 1004, "auteur")).toMatchObject({ ok: true, ancien_statut: "en_attente", solde_apres: null });
    expect(await solde(1004)).toBe(avant);
  });
});

describe("Garde-fous de la base, même avec la clé de service (ABS-20, CT-ABS-31, 32)", () => {
  it("le journal est non modifiable et non supprimable", async () => {
    expect(await erreur("update journal_absences set motif = 'x'")).toMatch(/non modifiable/);
    expect(await erreur("delete from journal_absences")).toMatch(/non modifiable/);
  });
  it("une demande envoyée ne se modifie plus (dates, type) et ne se supprime pas ; un brouillon se supprime", async () => {
    const r = String((await envoi(1004, "ANR", "2027-08-02", "2027-08-02", { duree: 1 })).id);
    expect(await erreur("update demandes_absence set date_fin = '2027-08-03' where id = $1", [r])).toMatch(/ne se modifie plus/);
    expect(await erreur("delete from demandes_absence where id = $1", [r])).toMatch(/brouillon/);
    expect(await erreur("update demandes_absence set id_collaborateur = 1005 where id = $1", [r])).toMatch(/demandeur/);
    await q("insert into demandes_absence (id, id_collaborateur, type_absence, date_debut, date_fin, statut) values (gen_random_uuid(), 1004,'CP','2027-09-01','2027-09-01','brouillon')");
    expect(await erreur("delete from demandes_absence where statut = 'brouillon'")).toBeNull();
  });
  it("les délégations ne se modifient pas ; une seule délégation active ; révocation tracée", async () => {
    const d = await fn("select creer_delegation(1091, 1093, '2026-12-21', '2027-01-03', 'Isabelle') as r");
    expect(d.ok).toBe(true);
    expect(await fn("select creer_delegation(1091, 1095, '2026-12-21', '2027-01-03', 'Isabelle') as r")).toMatchObject({ ok: false, code: "deja_active", id_delegataire: 1093 });
    expect(await erreur("update delegations_absences set id_delegataire = 1095 where id = $1", [d.id])).toMatch(/ne se modifie pas/);
    expect(await erreur("insert into delegations_absences (id_delegant, id_delegataire, date_debut, date_fin) values (1091, 1091, '2026-12-21', '2027-01-03')")).toMatch(/check/);
    expect(await erreur("insert into delegations_absences (id_delegant, id_delegataire, date_debut, date_fin) values (1091, 1093, '2026-12-21', '2028-01-03')")).toMatch(/check/);
    expect(await fn("select revoquer_delegation($1, 1093, 'x') as r", [d.id])).toMatchObject({ ok: false });
    expect(await fn("select revoquer_delegation($1, 1091, 'Isabelle') as r", [d.id])).toMatchObject({ ok: true });
    expect((await q("select evenement from journal_absences where delegation_id = $1 order by id", [d.id])).map((x) => x.evenement)).toEqual(["delegation_creee", "delegation_revoquee"]);
    expect((await fn("select creer_delegation(1091, 1095, '2026-12-21', '2027-01-03', 'Isabelle') as r")).ok).toBe(true);
  });
  it("RLS : activée sur toutes les tables des absences, et aucune politique d'écriture", async () => {
    const t = await q(`select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and c.relname in ('types_absence','jours_feries','rh_designes','demandes_absence','delegations_absences','journal_absences')`);
    expect(t).toHaveLength(6);
    expect(t.every((x) => x.relrowsecurity === true)).toBe(true);
    const p = await q(`select tablename, cmd from pg_policies where schemaname = 'public' and tablename in ('types_absence','jours_feries','rh_designes','demandes_absence','delegations_absences','journal_absences')`);
    expect(p.every((x) => x.cmd === "SELECT")).toBe(true);
    // un manager n'a aucune politique de lecture sur les demandes : seulement « soi » et « RH_ADMIN »
    expect(p.filter((x) => x.tablename === "demandes_absence")).toHaveLength(2);
  });
});

describe("Arrêt maladie : champs et pièce jointe en base (RG-GTA-165, 166, D-150, D-151)", () => {
  it("seule une Maladie peut porter les trois champs et le fichier ; un CP avec l'un d'eux est refusé par la base", async () => {
    const maladie = await q("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, arret_prolongation, arret_date_effet, arret_sortie_autorisee, arret_fichier, arret_fichier_nom) values (1009,'Maladie','2030-01-07','2030-01-08','brouillon', true, '2030-01-07', false, 'x/y.pdf', 'arret.pdf') returning id");
    expect(maladie).toHaveLength(1);
    expect(await erreur("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, arret_prolongation) values (1009,'CP','2030-02-01','2030-02-01','brouillon', true)")).toMatch(/check/);
    expect(await erreur("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, arret_fichier) values (1009,'RTT','2030-02-02','2030-02-02','brouillon', 'x/y.pdf')")).toMatch(/check/);
    expect(await erreur("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, arret_verifie_par) values (1009,'ANR','2030-02-03','2030-02-03','brouillon', 1091)")).toMatch(/check/);
  });
  it("les colonnes sont absentes de toute lecture directe d'un manager : la table n'a aucune politique pour lui (PA-06)", async () => {
    const pol = await q("select policyname from pg_policies where tablename = 'demandes_absence' order by 1");
    expect(pol.map((p) => p.policyname)).toEqual(["demandes_lecture_rh", "demandes_lecture_soi"]);
  });
});

describe("Régularisation d'une absence passée par un RH en base (RG-GTA-167, D-150)", () => {
  const regul = (collab: number, auteur: number, type: string, debut: string, fin: string, duree: number, motif: string | null = "Oubli de saisie") =>
    fn("select regulariser_absence($1,$2,'RH',$3,$4,$5,false,false,$6,$7) as r", [collab, auteur, type, debut, fin, duree, motif]);
  it("une opération : absence Validée + solde déduit + trace « regularisation » avec le motif", async () => {
    const avant = await solde(1004);
    const r = await regul(1004, 1091, "CP", "2026-10-05", "2026-10-06", 2);
    expect(r).toMatchObject({ ok: true, solde_type: "cp" });
    expect(await solde(1004)).toBe(Math.round((avant - 2) * 10) / 10);
    const d = (await q("select statut, duree, duree_decomptee, decide_par from demandes_absence where id=$1", [r.id]))[0];
    expect(d).toMatchObject({ statut: "validee", decide_par: 1091 });
    const j = (await q("select evenement, motif, auteur_id, solde_type from journal_absences where demande_id=$1", [r.id]))[0];
    expect(j).toMatchObject({ evenement: "regularisation", motif: "Oubli de saisie", auteur_id: 1091, solde_type: "cp" });
  });
  it("refus sans rien écrire : soi-même, motif trop court, Maladie, chevauchement, solde insuffisant", async () => {
    const avant = await solde(1009);
    expect(await regul(1009, 1009, "CP", "2026-09-07", "2026-09-07", 1)).toMatchObject({ ok: false, code: "propre_demande" });
    expect(await regul(1009, 1091, "CP", "2026-09-07", "2026-09-07", 1, "ok")).toMatchObject({ ok: false, code: "motif_manquant" });
    expect(await regul(1009, 1091, "CP", "2026-09-07", "2026-09-07", 1, null)).toMatchObject({ ok: false, code: "motif_manquant" });
    expect(await regul(1009, 1091, "Maladie", "2026-09-07", "2026-09-07", 1)).toMatchObject({ ok: false, code: "type_non_regularisable" });
    expect(await regul(1009, 1091, "CP", "2026-09-07", "2026-09-11", 5)).toMatchObject({ ok: false, code: "solde_insuffisant" }); // 1009 : 1,7 j
    const ok1 = await regul(1009, 1091, "ANR", "2026-09-07", "2026-09-08", 2);
    expect(ok1).toMatchObject({ ok: true });
    expect(await regul(1009, 1091, "ANR", "2026-09-08", "2026-09-09", 2)).toMatchObject({ ok: false, code: "chevauchement" });
    expect(await solde(1009)).toBe(avant);
  });
  it("la fonction n'est pas appelable par un utilisateur connecté : service_role seulement", async () => {
    const droits = await q("select has_function_privilege('authenticated', 'regulariser_absence(integer,integer,text,text,date,date,boolean,boolean,numeric,text)', 'execute') as a, has_function_privilege('anon', 'regulariser_absence(integer,integer,text,text,date,date,boolean,boolean,numeric,text)', 'execute') as b");
    expect(droits[0]).toEqual({ a: false, b: false });
  });
});

describe("Accident du travail : circuit de la Maladie en base (D-168)", () => {
  it("référentiel : Maladie, accident du travail et congé pathologique ne se refusent pas ; les autres types oui", async () => {
    const t = await q("select code from types_absence where not refusable order by code");
    expect(t.map((x) => x.code)).toEqual(["ACCIDENT_TRAVAIL", "CONGE_PATHOLOGIQUE", "Maladie"]);
  });
  it("accident : seule la prise en compte est permise (ni refus, ni validation) ; un CP ne se « prend » pas en compte ; aucun solde touché", async () => {
    const avant = await solde(1004);
    const e = await envoi(1004, "ACCIDENT_TRAVAIL", "2030-03-04", "2030-03-05", { duree: 2 });
    expect(e).toMatchObject({ ok: true });
    expect(await decider(e.id as string, 1091, "refuser", 2, "Nécessités de service")).toMatchObject({ ok: false, code: "maladie_non_refusable" });
    expect(await decider(e.id as string, 1091, "valider", 2)).toMatchObject({ ok: false, code: "action_inadaptee" });
    expect(await decider(e.id as string, 1091, "prendre_en_compte", 2)).toMatchObject({ ok: true, statut: "validee" });
    expect(await solde(1004)).toBe(avant);
    const cp = await envoi(1004, "CP", "2030-04-02", "2030-04-02", { duree: 1 });
    expect(await decider(cp.id as string, 1002, "prendre_en_compte", 1)).toMatchObject({ ok: false, code: "action_inadaptee" });
  });
});

describe("Télétravail : double accord en base (D-186, RG-GTA-177)", () => {
  it("accorder_teletravail : enregistre le 1er accord sans valider ; refus de la propre demande, d'un autre type, d'un second accord ; seul le télétravail porte l'accord", async () => {
    const e = await envoi(1009, "TELETRAVAIL", "2030-05-06", "2030-05-07", { duree: 2 });
    expect(e).toMatchObject({ ok: true });
    const accorder = (id: string, auteur: number) => fn("select accorder_teletravail($1,$2,'Manager',null,null) as r", [id, auteur]);
    expect(await accorder(e.id as string, 1009)).toMatchObject({ ok: false, code: "propre_demande" });
    expect(await accorder(e.id as string, 1002)).toMatchObject({ ok: true, statut: "en_attente" });
    expect(await accorder(e.id as string, 1002)).toMatchObject({ ok: false, code: "deja_accorde" });
    const d = (await q("select statut, accord_manager_par from demandes_absence where id=$1", [e.id]))[0];
    expect(d).toMatchObject({ statut: "en_attente", accord_manager_par: 1002 });
    expect((await q("select evenement from journal_absences where demande_id=$1 order by id", [e.id])).map((x) => x.evenement)).toEqual(["envoi", "accord_manager"]);
    const cp = await envoi(1009, "CP", "2030-06-03", "2030-06-03", { duree: 1 });
    expect(await accorder(cp.id as string, 1002)).toMatchObject({ ok: false, code: "action_inadaptee" });
    expect(await erreur("update demandes_absence set accord_manager_par = 1002, accord_manager_le = now() where id = $1", [cp.id])).toMatch(/check/);
  });
  it("le second accord (RH) passe par la validation habituelle : Validée, aucun solde touché", async () => {
    const avant = await solde(1009);
    const e = await envoi(1009, "TELETRAVAIL", "2030-07-01", "2030-07-02", { duree: 2 });
    await fn("select accorder_teletravail($1,1002,'Manager',null,null) as r", [e.id]);
    expect(await decider(e.id as string, 1091, "valider", 2)).toMatchObject({ ok: true, statut: "validee", solde_type: null });
    expect(await solde(1009)).toBe(avant);
  });
});

describe("RG-GTA-190 : congé annuel N+1 pris par anticipation", () => {
  it("la validation baisse le solde de l'année suivante sans toucher le solde CP ; l'annulation le restitue", async () => {
    const cp = await solde(1009);
    const e = await envoi(1009, "CONGE_N1", "2027-11-08", "2027-11-09", { duree: 2 });
    const id = String(e.id);
    const v = await decider(id, 1002, "valider", 2);
    expect(v.ok).toBe(true);
    expect(await solde(1009, "solde_cp_n1")).toBe(-2);
    expect(await solde(1009)).toBe(cp);
    const a = await annuler(id, 1009, "auteur");
    expect(a.ok).toBe(true);
    expect(await solde(1009, "solde_cp_n1")).toBe(0);
  });
});

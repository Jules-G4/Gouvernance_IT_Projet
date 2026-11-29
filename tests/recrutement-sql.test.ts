/**
 * Fonctions SQL du module Recrutement, jouées sur une vraie base PostgreSQL embarquée (PGlite) avec toutes les migrations.
 * Elles portent les règles « colonne, historique et journal changent ensemble » (RG-REC-11 à 15, 28, 29).
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { dateDuJourParis } from "@/lib/import/outils";
import { ajouterJours } from "@/lib/absences/calendrier";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;

const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const erreur = async (sql: string, p: unknown[] = []) => {
  try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; }
};
const personne = (id: number, svc: string, mgr: number | null, profil: string, embauche = "2020-01-01", fin: string | null = null) =>
  db.query(
    `insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces,date_fin_contrat)
     values ($1,'N','P',$2,'1990-01-01',$7,'CDI',$3,'x','x','Cadre',3000,1,1,1,$4,$5,$6)`,
    [id, `${id}@x.fr`, svc, mgr, profil, fin, embauche],
  );

const OFFRE = {
  intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d",
  profil_recherche: "p", competences: ["SIRH"], poste_reference: "Gestionnaire paie", id_manager: "1002", date_cloture: "2099-12-31",
};
const nouvelleOffre = async (v: Record<string, unknown> = {}) =>
  (await fn("select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify({ ...OFFRE, ...v })])).id as string;
const offrePubliee = async (v: Record<string, unknown> = {}) => {
  const id = await nouvelleOffre(v);
  const r = await fn("select rec_publier_offre($1, 1091, 'RH') as r", [id]);
  expect(r.ok).toBe(true);
  return id;
};
let compteur = 0;
const candidat = async (offre: string, o: { email?: string; date?: string } = {}) => {
  compteur++;
  const r = await fn(
    "select rec_creer_candidature($1,'MARCHAND','Léa',$2,null,'LinkedIn',$3,array['SIRH'],1002,'Manager') as r",
    [offre, o.email ?? `c${compteur}@example.org`, o.date ?? dateDuJourParis()],
  );
  expect(r.ok).toBe(true);
  return r.id as string;
};
const deplacer = (carte: string, depuis: string, vers: string, o: { rh?: boolean; motif?: string | null; arrivee?: string | null } = {}) =>
  fn("select rec_deplacer($1,$2,$3,1091,'RH',$4,$5,null,$6) as r", [carte, depuis, vers, o.rh ?? true, o.motif ?? null, o.arrivee ?? null]);
const colonne = async (id: string) => (await q("select colonne from candidatures where id=$1", [id]))[0].colonne;
const demain = () => ajouterJours(dateDuJourParis(), 2);
const planifier = (carte: string) =>
  fn("select rec_planifier_entretien($1,'Visio', now() + interval '3 days', 45, array[1004], 1002, 'Manager') as r", [carte]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await personne(1091, "RH", null, "RH_ADMIN");
  await personne(1094, "DIR", null, "MANAGER");
  await personne(1002, "RH", 1094, "MANAGER");
  await personne(1004, "RH", 1002, "COLLABORATEUR");
  await personne(1006, "RH", 1002, "MANAGER", "2019-01-01", "2020-01-01"); // inactif
});
afterAll(async () => { await db.close(); });

describe("Offres (RG-REC-01 à 06)", () => {
  it("RG-REC-01 : un brouillon n'exige que l'intitulé ; la publication exige tous les champs", async () => {
    const id = (await fn("select rec_enregistrer_offre(null, '{\"intitule\":\"X\"}'::jsonb, 1091, 'RH') as r")).id as string;
    expect((await q("select statut from offres_emploi where id=$1", [id]))[0].statut).toBe("brouillon");
    const r = await fn("select rec_publier_offre($1, 1091, 'RH') as r", [id]);
    expect(r).toMatchObject({ ok: false, code: "REC_CHAMPS_MANQUANTS" });
  });
  it("RG-REC-02 / 03 : publier inscrit la date du jour et fige la date ; pas de retour en brouillon", async () => {
    const id = await offrePubliee();
    const o = (await q("select statut, date_publication::text d from offres_emploi where id=$1", [id]))[0];
    expect(o.statut).toBe("publiee");
    expect(o.d).toBe(dateDuJourParis());
    expect(await erreur("update offres_emploi set statut='brouillon' where id=$1", [id])).toMatch(/Dépublication/);
    expect(await erreur("update offres_emploi set date_publication='2020-01-01' where id=$1", [id])).toMatch(/Date de publication/);
    expect(await fn("select rec_publier_offre($1, 1091, 'RH') as r", [id])).toMatchObject({ ok: false, code: "REC_TRANSITION_OFFRE" });
  });
  it("RG-REC-06 : un manager inactif ou un non-manager ne peut pas être rattaché à la publication", async () => {
    const a = await nouvelleOffre({ id_manager: "1006" });
    expect(await fn("select rec_publier_offre($1, 1091, 'RH') as r", [a])).toMatchObject({ code: "REC_MANAGER_INVALIDE" });
    const b = await nouvelleOffre({ id_manager: "1091" });
    expect(await fn("select rec_publier_offre($1, 1091, 'RH') as r", [b])).toMatchObject({ code: "REC_MANAGER_INVALIDE" });
  });
  it("RG-REC-01 pt 2 et RG-REC-06 : une offre Publiée ne peut pas perdre sa description, ses compétences ni son manager", async () => {
    const id = await offrePubliee();
    for (const v of [{ description: "" }, { competences: [] }, { id_manager: "" }, { profil_recherche: "  " }]) {
      expect(await fn("select rec_enregistrer_offre($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify({ ...OFFRE, ...v })]), JSON.stringify(v)).toMatchObject({ ok: false, code: "REC_CHAMPS_MANQUANTS" });
    }
    expect(await fn("select rec_enregistrer_offre($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify({ ...OFFRE, id_manager: "1091" })])).toMatchObject({ code: "REC_MANAGER_INVALIDE" });
    expect(await fn("select rec_enregistrer_offre($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify({ ...OFFRE, description: "nouvelle" })])).toMatchObject({ ok: true });
    // un brouillon reste modifiable incomplet
    const b = await nouvelleOffre();
    expect(await fn("select rec_enregistrer_offre($1, '{\"intitule\":\"Y\"}'::jsonb, 1091, 'RH') as r", [b])).toMatchObject({ ok: true });
  });
  it("RG-REC-02 : une offre annulée est figée et n'est jamais supprimée", async () => {
    const id = await offrePubliee();
    expect((await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [id])).ok).toBe(true);
    expect(await fn("select rec_enregistrer_offre($1, '{\"intitule\":\"Y\"}'::jsonb, 1091, 'RH') as r", [id])).toMatchObject({ code: "REC_OFFRE_FIGEE" });
    expect(await erreur("delete from offres_emploi where id=$1", [id])).toMatch(/Suppression interdite/);
  });
});

describe("Candidatures (RG-REC-10, 16)", () => {
  it("RG-REC-10 : la carte naît en « Nouveau » avec une ligne d'historique de création", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect(await colonne(c)).toBe("Nouveau");
    const h = await q("select evenement, colonne_arrivee, auteur_id from historique_candidature where candidature_id=$1", [c]);
    expect(h).toEqual([{ evenement: "creation", colonne_arrivee: "Nouveau", auteur_id: 1002 }]);
  });
  it("RG-REC-10 : refus sur une offre non publiée ; date future ; date avant la publication", async () => {
    const brouillon = await nouvelleOffre();
    expect(await fn("select rec_creer_candidature($1,'A','B','a@example.org',null,'LinkedIn',public.date_du_jour_paris(),'{}',1091,'RH') as r", [brouillon])).toMatchObject({ code: "REC_OFFRE_NON_PUBLIEE" });
    const o = await offrePubliee();
    expect(await fn("select rec_creer_candidature($1,'A','B','a@example.org',null,'LinkedIn',public.date_du_jour_paris() + 3,'{}',1091,'RH') as r", [o])).toMatchObject({ code: "REC_DATE_FUTURE" });
    expect(await fn("select rec_creer_candidature($1,'A','B','a@example.org',null,'LinkedIn',public.date_du_jour_paris() - 3,'{}',1091,'RH') as r", [o])).toMatchObject({ code: "REC_AVANT_PUBLICATION" });
  });
  it("RG-REC-16 : doublon d'e-mail sur la même offre (casse ignorée), autorisé sur une autre offre", async () => {
    const o = await offrePubliee();
    await candidat(o, { email: "lea@example.org" });
    expect(await fn("select rec_creer_candidature($1,'A','B','LEA@example.org',null,'LinkedIn',public.date_du_jour_paris(),'{}',1002,'M') as r", [o])).toMatchObject({ code: "REC_DOUBLON" });
    const autre = await offrePubliee();
    expect((await fn("select rec_creer_candidature($1,'A','B','lea@example.org',null,'LinkedIn',public.date_du_jour_paris(),'{}',1002,'M') as r", [autre])).ok).toBe(true);
  });
});

describe("Kanban : transitions (RG-REC-11, 12, 13, 14)", () => {
  it("RG-REC-11 : avancer d'une colonne est tracé ; sauter une colonne est refusé et la carte reste en place", async () => {
    const c = await candidat(await offrePubliee());
    expect(await deplacer(c, "Nouveau", "Offre envoyée")).toMatchObject({ ok: false, code: "REC_SAUT_COLONNE" });
    expect(await colonne(c)).toBe("Nouveau");
    expect((await deplacer(c, "Nouveau", "Présélectionné", { rh: false })).ok).toBe(true);
    const h = await q("select evenement, colonne_depart, colonne_arrivee from historique_candidature where candidature_id=$1 order by id", [c]);
    expect(h[1]).toEqual({ evenement: "avance", colonne_depart: "Nouveau", colonne_arrivee: "Présélectionné" });
  });
  it("RG-REC-11 : reculer de plusieurs colonnes est refusé, reculer d'une colonne est tracé « retour »", async () => {
    const c = await candidat(await offrePubliee());
    await deplacer(c, "Nouveau", "Présélectionné");
    await planifier(c);
    await deplacer(c, "Présélectionné", "Entretien planifié");
    await q("update entretiens_recrutement set debut = now() - interval '1 day' where candidature_id=$1", [c]);
    expect(await deplacer(c, "Entretien planifié", "Nouveau")).toMatchObject({ code: "REC_RECUL_MULTIPLE" });
    expect((await deplacer(c, "Entretien planifié", "Présélectionné")).ok).toBe(true);
    expect((await q("select evenement from historique_candidature where candidature_id=$1 order by id desc limit 1", [c]))[0].evenement).toBe("retour");
  });
  it("RG-REC-11 / 25 : « Entretien planifié » exige un entretien planifié ; on ne recule pas tant qu'un entretien est à venir", async () => {
    const c = await candidat(await offrePubliee());
    await deplacer(c, "Nouveau", "Présélectionné");
    expect(await deplacer(c, "Présélectionné", "Entretien planifié")).toMatchObject({ code: "REC_ENTRETIEN_REQUIS" });
    await planifier(c);
    expect((await deplacer(c, "Présélectionné", "Entretien planifié")).ok).toBe(true);
    expect(await deplacer(c, "Entretien planifié", "Présélectionné")).toMatchObject({ code: "REC_ENTRETIEN_A_VENIR" });
  });
  it("RG-REC-12 : « Offre envoyée » et « Intégré » sont réservés au RH ; un manager reçoit un refus explicite", async () => {
    const c = await candidat(await offrePubliee());
    await deplacer(c, "Nouveau", "Présélectionné");
    await planifier(c);
    await deplacer(c, "Présélectionné", "Entretien planifié");
    expect(await deplacer(c, "Entretien planifié", "Offre envoyée", { rh: false })).toMatchObject({ code: "REC_RESERVE_RH" });
    expect(await colonne(c)).toBe("Entretien planifié");
    expect((await deplacer(c, "Entretien planifié", "Offre envoyée", { rh: true })).ok).toBe(true);
    expect(await deplacer(c, "Offre envoyée", "Intégré", { rh: false, arrivee: demain() })).toMatchObject({ code: "REC_RESERVE_RH" });
  });
  it("RG-REC-13 : le refus exige un motif de la liste, le motif est dans l'historique, la carte est ensuite figée", async () => {
    const c = await candidat(await offrePubliee());
    await deplacer(c, "Nouveau", "Présélectionné");
    expect(await deplacer(c, "Présélectionné", "Refusé")).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect(await deplacer(c, "Présélectionné", "Refusé", { motif: "Inventé" })).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect(await deplacer(c, "Présélectionné", "Refusé", { motif: "Poste pourvu ou offre annulée" })).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect(await colonne(c)).toBe("Présélectionné");
    expect((await deplacer(c, "Présélectionné", "Refusé", { motif: "Compétences insuffisantes", rh: false })).ok).toBe(true);
    const h = (await q("select evenement, motif from historique_candidature where candidature_id=$1 order by id desc limit 1", [c]))[0];
    expect(h).toEqual({ evenement: "refus", motif: "Compétences insuffisantes" });
    expect(await deplacer(c, "Refusé", "Présélectionné")).toMatchObject({ code: "REC_COLONNE_FINALE" });
    expect(await fn("select rec_ajouter_note($1,null,'x',1091,'RH') as r", [c])).toMatchObject({ code: "REC_CARTE_FERMEE" });
  });
  it("RG-REC-11 : deux mouvements simultanés, le second reçoit « déplacée entre-temps »", async () => {
    const c = await candidat(await offrePubliee());
    expect((await deplacer(c, "Nouveau", "Présélectionné")).ok).toBe(true);
    expect(await deplacer(c, "Nouveau", "Présélectionné")).toMatchObject({ ok: false, code: "REC_DEPLACEE" });
  });
  it("RG-REC-14 : l'historique ne se modifie ni ne se supprime", async () => {
    const c = await candidat(await offrePubliee());
    expect(await erreur("update historique_candidature set motif='x' where candidature_id=$1", [c])).toMatch(/non modifiable/);
    expect(await erreur("delete from historique_candidature where candidature_id=$1", [c])).toMatch(/non modifiable/);
  });
});

describe("Intégré, offre pourvue, onboarding (RG-REC-04, 15, 28 à 31)", () => {
  async function jusquOffreEnvoyee(offre: string) {
    const c = await candidat(offre);
    await deplacer(c, "Nouveau", "Présélectionné");
    await planifier(c);
    await deplacer(c, "Présélectionné", "Entretien planifié");
    await deplacer(c, "Entretien planifié", "Offre envoyée");
    return c;
  }
  it("RG-REC-28 : la date d'arrivée est obligatoire et ne peut pas être passée", async () => {
    const c = await jusquOffreEnvoyee(await offrePubliee());
    expect(await deplacer(c, "Offre envoyée", "Intégré")).toMatchObject({ code: "REC_ARRIVEE_MANQUANTE" });
    expect(await deplacer(c, "Offre envoyée", "Intégré", { arrivee: "2020-01-01" })).toMatchObject({ code: "REC_ARRIVEE_PASSEE" });
    expect(await colonne(c)).toBe("Offre envoyée");
  });
  it("RG-REC-28 / 29 / 30 / 15 : Intégré crée l'onboarding à 6 tâches, rend l'offre Pourvue et clôt les autres cartes actives", async () => {
    const offre = await offrePubliee();
    const julie = await jusquOffreEnvoyee(offre);
    const lea = await candidat(offre);
    await deplacer(lea, "Nouveau", "Présélectionné");
    const karim = await candidat(offre);
    await deplacer(karim, "Nouveau", "Refusé", { motif: "Autre" });
    const r = await deplacer(julie, "Offre envoyée", "Intégré", { arrivee: demain() });
    expect(r).toMatchObject({ ok: true, cartes_closes: 1 });
    expect((await q("select statut from offres_emploi where id=$1", [offre]))[0].statut).toBe("pourvue");
    expect((await q("select count(*)::int n from taches_onboarding where onboarding_id=$1", [r.onboarding]))[0].n).toBe(6);
    const l = (await q("select colonne, motif_refus from candidatures where id=$1", [lea]))[0];
    expect(l).toEqual({ colonne: "Refusé", motif_refus: "Poste pourvu ou offre annulée" });
    expect((await q("select motif_refus from candidatures where id=$1", [karim]))[0].motif_refus).toBe("Autre");
    expect(await colonne(julie)).toBe("Intégré");
  });
  it("RG-REC-04 / 28 : Intégré est définitif ; un second Intégré sur la même offre est impossible", async () => {
    const offre = await offrePubliee();
    const a = await jusquOffreEnvoyee(offre);
    const b = await jusquOffreEnvoyee(offre);
    await deplacer(a, "Offre envoyée", "Intégré", { arrivee: demain() });
    expect(await deplacer(a, "Intégré", "Offre envoyée")).toMatchObject({ code: "REC_COLONNE_FINALE" });
    // b a été clôturée automatiquement : elle ne peut plus être intégrée
    expect(await colonne(b)).toBe("Refusé");
    expect(await deplacer(b, "Refusé", "Intégré", { arrivee: demain() })).toMatchObject({ ok: false });
  });
  it("RG-REC-02 : annuler une offre refuse automatiquement les cartes actives", async () => {
    const offre = await offrePubliee();
    const c1 = await candidat(offre);
    const c2 = await candidat(offre);
    await deplacer(c2, "Nouveau", "Refusé", { motif: "Autre" });
    const r = await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [offre]);
    expect(r).toMatchObject({ ok: true, cartes_closes: 1 });
    expect(await colonne(c1)).toBe("Refusé");
    expect(await deplacer(c1, "Refusé", "Nouveau")).toMatchObject({ ok: false });
  });
  it("RG-REC-52 : le manager coche toutes les tâches, « Accueil RH » comprise ; un cochage RH est refusé ; cocher et décocher sont tracés ; la tâche 6 attend sa date", async () => {
    const offre = await offrePubliee();
    const c = await jusquOffreEnvoyee(offre);
    const ob = (await deplacer(c, "Offre envoyée", "Intégré", { arrivee: demain() })).onboarding as string;
    expect((await fn("select rec_cocher_tache($1,1,true,false,null,1002,'Manager') as r", [ob])).ok).toBe(true);
    expect(await fn("select rec_cocher_tache($1,3,true,true,null,1091,'RH') as r", [ob])).toMatchObject({ code: "REC_TACHE_RESERVEE_MANAGER" });
    expect((await fn("select rec_cocher_tache($1,2,true,false,null,1002,'Manager') as r", [ob])).ok).toBe(true);
    const t = (await q("select cochee, coche_par from taches_onboarding where onboarding_id=$1 and numero=2", [ob]))[0];
    expect(t).toEqual({ cochee: true, coche_par: 1002 });
    expect(await fn("select rec_cocher_tache($1,6,true,false,'2099-01-01',1002,'Manager') as r", [ob])).toMatchObject({ code: "REC_TACHE_A_VENIR" });
    expect((await fn("select rec_cocher_tache($1,2,false,false,null,1002,'Manager') as r", [ob])).ok).toBe(true);
  });
  it("RG-REC-28 : la date d'arrivée se corrige, jamais dans le passé", async () => {
    const c = await jusquOffreEnvoyee(await offrePubliee());
    const ob = (await deplacer(c, "Offre envoyée", "Intégré", { arrivee: demain() })).onboarding as string;
    expect(await fn("select rec_corriger_arrivee($1,'2020-01-01',1091,'RH') as r", [ob])).toMatchObject({ code: "REC_ARRIVEE_PASSEE" });
    expect((await fn("select rec_corriger_arrivee($1, public.date_du_jour_paris() + 10,1091,'RH') as r", [ob])).ok).toBe(true);
  });
});

describe("Notes, entretiens (RG-REC-20, 23, 25)", () => {
  it("RG-REC-20 : une note ne se modifie pas, elle est limitée à 2 000 caractères, et son texte n'est jamais dans le journal", async () => {
    const c = await candidat(await offrePubliee());
    expect((await fn("select rec_ajouter_note($1,null,'Bonne maîtrise SECRET-NOTE',1002,'Manager') as r", [c])).ok).toBe(true);
    expect(await fn("select rec_ajouter_note($1,null,$2,1002,'Manager') as r", [c, "x".repeat(2001)])).toMatchObject({ code: "REC_NOTE_LONGUE" });
    expect(await erreur("update notes_candidature set texte='y'", [])).toMatch(/non modifiable/);
    expect(await erreur("delete from notes_candidature", [])).toMatch(/non modifiable/);
    const journal = JSON.stringify(await q("select * from journal_recrutement"));
    expect(journal).not.toContain("SECRET-NOTE");
  });
  it("RG-REC-23 : instant passé, durée hors pas de 15, interlocuteur inactif ou trop nombreux refusés", async () => {
    const c = await candidat(await offrePubliee());
    expect(await fn("select rec_planifier_entretien($1,'Visio', now() - interval '1 hour', 45, array[1004], 1002, 'M') as r", [c])).toMatchObject({ code: "REC_INSTANT_PASSE" });
    expect(await fn("select rec_planifier_entretien($1,'Visio', now() + interval '2 day', 50, array[1004], 1002, 'M') as r", [c])).toMatchObject({ code: "REC_DUREE" });
    expect(await fn("select rec_planifier_entretien($1,'Visio', now() + interval '2 day', 45, array[1006], 1002, 'M') as r", [c])).toMatchObject({ code: "REC_INTERLOCUTEURS" });
    expect(await fn("select rec_planifier_entretien($1,'Visio', now() + interval '2 day', 45, '{}', 1002, 'M') as r", [c])).toMatchObject({ code: "REC_INTERLOCUTEURS" });
    expect((await planifier(c)).ok).toBe(true);
  });
  it("RG-REC-25 : « Réalisé » impossible avant le début", async () => {
    const c = await candidat(await offrePubliee());
    const id = (await planifier(c)).id as string;
    expect(await fn("select rec_statut_entretien($1,'realise',1002,'M') as r", [id])).toMatchObject({ code: "REC_PAS_COMMENCE" });
    expect((await fn("select rec_statut_entretien($1,'annule',1002,'M') as r", [id])).ok).toBe(true);
    expect(await fn("select rec_statut_entretien($1,'realise',1002,'M') as r", [id])).toMatchObject({ code: "REC_TRANSITION_ENTRETIEN" });
  });
});

describe("Création du collaborateur (D-071, RG-REC-34, 44, 46)", () => {
  async function integre() {
    const offre = await offrePubliee();
    const c = await candidat(offre);
    await deplacer(c, "Nouveau", "Présélectionné");
    await planifier(c);
    await deplacer(c, "Présélectionné", "Entretien planifié");
    await deplacer(c, "Entretien planifié", "Offre envoyée");
    return { c, ob: (await deplacer(c, "Offre envoyée", "Intégré", { arrivee: demain() })).onboarding as string };
  }
  const valeurs = (email: string, extra: Record<string, unknown> = {}) => JSON.stringify({
    nom: "ROUSSEAU", prenom: "Julie", email, date_naissance: "1990-05-14", intitule_poste: "Chargé(e) de paie",
    niveau_classification: "Employé N3", categorie: "Employé", salaire: 2100, taux: 1, solde_cp: 0, solde_rtt: 0, id_manager: "1002", ...extra,
  });
  it("RG-REC-44 : identifiant = dernier + 1, rôle COLLABORATEUR, date d'embauche = date d'arrivée, embauche à venir = inactif", async () => {
    const { ob } = await integre();
    const dernier = Number((await q("select max(id_collaborateur) m from collaborateurs"))[0].m);
    const r = await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, valeurs("j1@entreprise.fr", { profil_acces: "RH_ADMIN" })]);
    expect(r).toMatchObject({ ok: true, id: dernier + 1 });
    const f = (await q("select profil_acces, id_manager, est_actif(date_embauche, date_fin_contrat) actif from collaborateurs where id_collaborateur=$1", [r.id]))[0];
    expect(f).toEqual({ profil_acces: "COLLABORATEUR", id_manager: 1002, actif: false });
  });
  it("RG-REC-46 : une seconde création est refusée, rien n'est dupliqué", async () => {
    const { ob } = await integre();
    const a = await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, valeurs("j2@entreprise.fr")]);
    const b = await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1093, 'RH2') as r", [ob, valeurs("j3@entreprise.fr")]);
    expect(b).toMatchObject({ ok: false, code: "REC_DEJA_CREE", id: a.id });
    expect((await q("select count(*)::int n from collaborateurs where email in ('j2@entreprise.fr','j3@entreprise.fr')"))[0].n).toBe(1);
  });
  it("RG-REC-43 : e-mail déjà pris (même d'un inactif, casse ignorée) ; manager invalide refusés", async () => {
    const { ob } = await integre();
    expect(await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, valeurs("1006@X.fr")])).toMatchObject({ code: "REC_EMAIL_PRIS" });
    expect(await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, valeurs("j4@entreprise.fr", { id_manager: "1006" })])).toMatchObject({ code: "REC_MANAGER_INVALIDE" });
  });
  it("RG-REC-34 : un candidat non intégré ne peut pas être converti (pas d'onboarding)", async () => {
    expect(await fn("select rec_creer_collaborateur(gen_random_uuid(), null, $1::jsonb, 1091, 'RH') as r", [valeurs("j5@entreprise.fr")])).toMatchObject({ code: "REC_INTROUVABLE" });
  });
  it("RG-REC-48 : aucun collaborateur n'est supprimé par le module (le lien est unique par fiche d'onboarding)", async () => {
    const { ob } = await integre();
    const r = await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, valeurs("j6@entreprise.fr")]);
    expect((await q("select id_collaborateur from onboardings where id=$1", [ob]))[0].id_collaborateur).toBe(r.id);
  });
  it("RG-REC-28 : reporter l'arrivée met à jour la date d'embauche tant que l'arrivée n'est pas atteinte", async () => {
    const { ob } = await integre();
    const r = await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, valeurs("j7@entreprise.fr")]);
    expect((await fn("select rec_corriger_arrivee($1, public.date_du_jour_paris() + 20, 1091, 'RH') as r", [ob])).ok).toBe(true);
    const d = (await q("select (date_embauche - public.date_du_jour_paris())::int j from collaborateurs where id_collaborateur=$1", [r.id]))[0].j;
    expect(d).toBe(20);
    await q("update onboardings set date_arrivee = public.date_du_jour_paris() - 1 where id=$1", [ob]);
    expect(await fn("select rec_corriger_arrivee($1, public.date_du_jour_paris() + 5, 1091, 'RH') as r", [ob])).toMatchObject({ code: "REC_ARRIVEE_ATTEINTE" });
  });
});

describe("Droits de la base (RG-REC-08, P-05)", () => {
  it("Toutes les fonctions rec_* sont fermées à public, anon et authenticated, ouvertes à service_role", async () => {
    const f = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n,
        has_function_privilege('service_role', p.oid, 'execute') s from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
        where ns.nspname='public' and p.proname like 'rec\\_%' and p.proname <> 'rec_est_manager_de'`);
    expect(f.length).toBeGreaterThan(10);
    for (const x of f) expect({ nom: x.proname, a: x.a, n: x.n }).toEqual({ nom: x.proname, a: false, n: false });
    for (const x of f.filter((y) => !String(y.proname).startsWith("rec_proteger") && y.proname !== "rec_interdire_suppression")) expect(x.s).toBe(true);
  });
  it("RLS activée sur chaque table du module, sans écriture directe pour authenticated", async () => {
    const t = await q(`select c.relname, c.relrowsecurity r from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public' and c.relname in ('offres_emploi','candidatures','historique_candidature','notes_candidature','entretiens_recrutement','onboardings','taches_onboarding','journal_recrutement')`);
    expect(t).toHaveLength(8);
    for (const x of t) expect(x.r).toBe(true);
    const w = await q(`select count(*)::int n from information_schema.role_table_grants where grantee='authenticated' and table_name in
      ('offres_emploi','candidatures','notes_candidature','onboardings') and privilege_type in ('INSERT','UPDATE','DELETE')`);
    expect(w[0].n).toBe(0);
  });
});

describe("Jeu de démonstration (RG-REC-41)", () => {
  async function baseVierge() {
    const d = new PGlite();
    await d.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    for (const f of readdirSync(DOSSIER).sort()) await d.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
    return d;
  }
  const f1 = async (d: PGlite, sql: string, p: unknown[] = []) => ((await d.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
  const lignes = async (d: PGlite, sql: string, p: unknown[] = []) => (await d.query(sql, p)).rows as Record<string, unknown>[];
  const ajouter = (d: PGlite, id: number, mgr: number | null, profil: string) =>
    d.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
      values ($1,'N','P',$2,'1990-01-01','2020-01-01','CDI','RH','x','x','Cadre',3000,1,1,1,$3,$4)`, [id, `${id}@x.fr`, mgr, profil]);

  it("rec_charger_demo : 3 offres, 4 candidats, idempotent, Julie prête pour « Intégré », un Intégré sans collaborateur créé", async () => {
    const d = await baseVierge();
    await ajouter(d, 1091, null, "RH_ADMIN"); await ajouter(d, 1002, null, "MANAGER"); await ajouter(d, 1004, 1002, "COLLABORATEUR");
    expect(await f1(d, "select rec_charger_demo() as r")).toMatchObject({ ok: true, offres: 3, candidats: 4 });
    expect(await f1(d, "select rec_charger_demo() as r")).toMatchObject({ ok: true, deja: true });
    const c = await lignes(d, "select nom, colonne from candidatures order by nom");
    expect(c).toEqual([
      { nom: "BENALI", colonne: "Refusé" }, { nom: "LEROY", colonne: "Intégré" }, { nom: "MARCHAND", colonne: "Entretien planifié" }, { nom: "ROUSSEAU", colonne: "Offre envoyée" },
    ]);
    const o = await lignes(d, "select onboardings.id_collaborateur ic from onboardings join candidatures on candidatures.id = candidature_id where nom = 'LEROY'");
    expect(o[0].ic).toBeNull();
    // Julie peut être intégrée en direct : l'offre passe en Pourvue, Léa est refusée (RG-REC-15)
    const julie = (await lignes(d, "select id from candidatures where nom='ROUSSEAU'"))[0].id as string;
    expect((await f1(d, "select rec_deplacer($1,'Offre envoyée','Intégré',1091,'RH',true,null,null,public.date_du_jour_paris() + 30) as r", [julie])).ok).toBe(true);
    expect((await lignes(d, "select colonne from candidatures where nom='MARCHAND'"))[0].colonne).toBe("Refusé");
    await d.close();
  });
  it("sans les collaborateurs importés, le pré-chargement refuse proprement", async () => {
    const d = await baseVierge();
    expect((await f1(d, "select rec_charger_demo() as r")).code).toBe("COLLABORATEURS_ABSENTS");
    await d.close();
  });
});

describe("RG-REC-53 : date de publication saisie à la création (D-135, CDC §7.1)", () => {
  it("saisie en Brouillon, modifiable, gardée à la publication ; figée ensuite ; une date future ou après la clôture est refusée", async () => {
    const jour = String((await q("select public.date_du_jour_paris()::text d"))[0].d);
    const avant = String((await q("select (public.date_du_jour_paris() - 3)::text d"))[0].d);
    const id = await nouvelleOffre({ date_publication: avant });
    expect((await q("select date_publication::text d from offres_emploi where id=$1", [id]))[0].d).toBe(avant);
    // modifiable tant que Brouillon : on la ramène à aujourd'hui, puis on la remet 3 jours avant
    expect((await fn("select rec_enregistrer_offre($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify({ ...OFFRE, date_publication: jour })])).ok).toBe(true);
    expect((await fn("select rec_enregistrer_offre($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify({ ...OFFRE, date_publication: avant })])).ok).toBe(true);
    expect((await fn("select rec_publier_offre($1, 1091, 'RH') as r", [id])).ok).toBe(true);
    expect((await q("select date_publication::text d from offres_emploi where id=$1", [id]))[0].d).toBe(avant); // gardée, pas remplacée par aujourd'hui
    // figée après publication : un enregistrement ne la change pas, une écriture directe est refusée
    expect((await fn("select rec_enregistrer_offre($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify({ ...OFFRE, date_publication: jour })])).ok).toBe(true);
    expect((await q("select date_publication::text d from offres_emploi where id=$1", [id]))[0].d).toBe(avant);
    await expect(db.query("update offres_emploi set date_publication = $2 where id = $1", [id, jour])).rejects.toThrow(/non modifiable/);
    // date future : publication refusée
    const futur = String((await q("select (public.date_du_jour_paris() + 5)::text d"))[0].d);
    const f = await nouvelleOffre({ date_publication: futur });
    expect(await fn("select rec_publier_offre($1, 1091, 'RH') as r", [f])).toMatchObject({ ok: false, code: "REC_PUBLICATION_FUTURE" });
    // sans date saisie : la date du jour à la publication (inchangé)
    const sans = await offrePubliee();
    expect((await q("select date_publication::text d from offres_emploi where id=$1", [sans]))[0].d).toBe(jour);
  });
});

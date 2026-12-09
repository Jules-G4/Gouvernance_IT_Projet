/**
 * Parcours bout en bout du module Recrutement joués sur PGlite avec toutes les migrations (audit UX du 09/12/2026).
 * Cas limites : annulations, retours, doublons, réouverture, copie, approbation, grille, suivi d'offre, onboarding.
 * RG-REC-01 à 06, 10 à 16, 25, 28 à 31, 55 ; D-246. Les frictions constatées sont dans docs/recette/frictions-recrutement-2026-12-09.md.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const perso = (id: number, mgr: number | null, profil: string) =>
  db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
    values ($1,'N','P',$2,'1990-01-01','2020-01-01','CDI','RH','x','x','Cadre',3000,1,1,1,$3,$4)`, [id, `${id}@x.fr`, mgr, profil]);
const V = { intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d", profil_recherche: "p", competences: ["SIRH"], poste_reference: "x", id_manager: "1002", date_cloture: "2099-12-31" };
const offre = async (v: Record<string, unknown> = {}, publier = true) => {
  const id = (await fn("select rec_enregistrer_offre(null,$1::jsonb,1091,'RH') as r", [JSON.stringify({ ...V, ...v })])).id as string;
  if (publier) expect((await fn("select rec_publier_offre($1,1091,'RH') as r", [id])).ok).toBe(true);
  return id;
};
let n = 0;
const cand = async (o: string, email?: string) => {
  n++;
  const r = await fn("select rec_creer_candidature($1,'DUPONT','Léa',$2,null,'LinkedIn',public.date_du_jour_paris(),array['SIRH'],1002,'Manager') as r", [o, email ?? `p${n}@ex.org`]);
  expect(r.ok).toBe(true);
  return r.id as string;
};
const dep = (c: string, de: string, vers: string, o: { rh?: boolean; motif?: string | null; arrivee?: string | null } = {}) =>
  fn("select rec_deplacer($1,$2,$3,1091,'RH',$4,$5,null,$6) as r", [c, de, vers, o.rh ?? true, o.motif ?? null, o.arrivee ?? null]);
const col = async (c: string) => (await q("select colonne from candidatures where id=$1", [c]))[0].colonne;
const entretien = async (c: string) => {
  const r = await fn("select rec_planifier_entretien($1,'Visio', now() + interval '3 days', 45, array[1004], 1002, 'Manager') as r", [c]);
  expect(r.ok).toBe(true);
  return r.id as string;
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await perso(1091, null, "RH_ADMIN"); await perso(1094, null, "MANAGER"); await perso(1002, 1094, "MANAGER"); await perso(1004, 1002, "COLLABORATEUR");
}, 120000);
afterAll(async () => { await db.close(); });

describe("Parcours nominal : offre → candidat → entretien → grille → offre → intégré", () => {
  it("chaque étape est tracée et l'offre devient pourvue", async () => {
    const o = await offre();
    const c = await cand(o);
    expect((await dep(c, "Nouveau", "Présélectionné")).ok).toBe(true);
    const e = await entretien(c);
    expect((await dep(c, "Présélectionné", "Entretien planifié")).ok).toBe(true);
    expect((await fn("select rec_enregistrer_grille($1,'[{\"libelle\":\"Technique\",\"appreciation\":\"satisfaisant\"}]'::jsonb,'q','s',false,1004,'Collab') as r", [e])).ok).toBe(true);
    expect((await fn("select rec_demander_approbation($1,42000,1091,'RH') as r", [c])).ok).toBe(true);
    expect((await fn("select rec_decider_approbation($1,true,null,1094,'N+2') as r", [c])).ok).toBe(true);
    expect((await dep(c, "Entretien planifié", "Offre envoyée")).ok).toBe(true);
    expect((await fn("select rec_suivre_offre($1,null,'acceptee',1091,'RH') as r", [c])).ok).toBe(true);
    const fin = await dep(c, "Offre envoyée", "Intégré", { arrivee: "2099-01-05" });
    expect(fin.ok).toBe(true);
    expect((await q("select statut from offres_emploi where id=$1", [o]))[0].statut).toBe("pourvue");
    expect((await q("select count(*)::int c from historique_candidature where candidature_id=$1", [c]))[0].c).toBeGreaterThanOrEqual(5);
  });
});

describe("Cas limites : offres", () => {
  it("dupliquer une offre annulée donne un brouillon sans clôture ; rouvrir exige pourvue/annulée", async () => {
    const o = await offre();
    expect(await fn("select rec_rouvrir_offre($1,1091,'RH') as r", [o])).toMatchObject({ code: "REC_TRANSITION_OFFRE" });
    await fn("select rec_annuler_offre($1,1091,'RH') as r", [o]);
    const copie = (await fn("select rec_dupliquer_offre($1,1091,'RH') as r", [o])).id as string;
    expect((await q("select statut, date_cloture from offres_emploi where id=$1", [copie]))[0]).toMatchObject({ statut: "brouillon", date_cloture: null });
    expect((await fn("select rec_rouvrir_offre($1,1091,'RH') as r", [o])).ok).toBe(true);
    // la copie ne peut pas être publiée tant qu'une date de clôture manque : friction F-01
    expect(await fn("select rec_publier_offre($1,1091,'RH') as r", [copie])).toMatchObject({ code: "REC_CHAMPS_MANQUANTS" });
  });
  it("annuler deux fois, publier une annulée, modifier une annulée : refusés proprement", async () => {
    const o = await offre();
    expect((await fn("select rec_annuler_offre($1,1091,'RH') as r", [o])).ok).toBe(true);
    expect(await fn("select rec_annuler_offre($1,1091,'RH') as r", [o])).toMatchObject({ code: "REC_TRANSITION_OFFRE" });
    expect(await fn("select rec_publier_offre($1,1091,'RH') as r", [o])).toMatchObject({ code: "REC_TRANSITION_OFFRE" });
    expect(await fn("select rec_enregistrer_offre($1,$2::jsonb,1091,'RH') as r", [o, JSON.stringify(V)])).toMatchObject({ code: "REC_OFFRE_FIGEE" });
    expect(await fn("select rec_annuler_offre($1,1091,'RH') as r", ["00000000-0000-0000-0000-000000000000"])).toMatchObject({ code: "REC_INTROUVABLE" });
  });
  it("clôture dans le passé à la publication refusée ; offre sans date refusée", async () => {
    const o = await offre({ date_cloture: "2000-01-01" }, false);
    expect(await fn("select rec_publier_offre($1,1091,'RH') as r", [o])).toMatchObject({ code: "REC_CLOTURE_AVANT_PUBLICATION" });
  });
});

describe("Cas limites : candidatures", () => {
  it("un refusé peut être repris (retrait du refus) ; un refus automatique ne peut pas l'être", async () => {
    const o = await offre();
    const c = await cand(o);
    expect((await dep(c, "Nouveau", "Refusé", { motif: "Autre candidat retenu" })).ok).toBe(true);
    expect(await fn("select rec_annuler_refus($1,'',1091,'RH') as r", [c])).toMatchObject({ code: "REC_MOTIF_RETRAIT" });
    expect((await fn("select rec_annuler_refus($1,'Erreur de saisie',1091,'RH') as r", [c])).ok).toBe(true);
    expect(await col(c)).toBe("Nouveau");
    expect(await fn("select rec_annuler_refus($1,'x',1091,'RH') as r", [c])).toMatchObject({ code: "REC_PAS_REFUSEE" });
    await fn("select rec_annuler_offre($1,1091,'RH') as r", [o]);
    expect(await col(c)).toBe("Refusé");
    expect(await fn("select rec_annuler_refus($1,'x',1091,'RH') as r", [c])).toMatchObject({ code: "REC_OFFRE_FERMEE" });
  });
  it("doublon d'e-mail après refus : toujours bloqué (friction F-02 : le message doit renvoyer vers la fiche existante)", async () => {
    const o = await offre();
    const c = await cand(o, "dup@ex.org");
    await dep(c, "Nouveau", "Refusé", { motif: "Autre candidat retenu" });
    expect(await fn("select rec_creer_candidature($1,'A','B','DUP@ex.org',null,'LinkedIn',public.date_du_jour_paris(),'{}',1091,'RH') as r", [o])).toMatchObject({ code: "REC_DOUBLON" });
  });
  it("déplacement avec mauvaise colonne d'origine : refusé sans effet", async () => {
    const o = await offre();
    const c = await cand(o);
    const r = await dep(c, "Présélectionné", "Entretien planifié");
    expect(r.ok).toBe(false);
    expect(await col(c)).toBe("Nouveau");
  });
  it("le manager ne peut pas envoyer l'offre ni intégrer ; refuser sans motif est impossible", async () => {
    const o = await offre();
    const c = await cand(o);
    expect((await dep(c, "Nouveau", "Refusé", { motif: null })).ok).toBe(false);
    expect((await dep(c, "Nouveau", "Présélectionné", { rh: false })).ok).toBe(true);
    await entretien(c);
    await dep(c, "Présélectionné", "Entretien planifié", { rh: false });
    expect((await dep(c, "Entretien planifié", "Offre envoyée", { rh: false })).ok).toBe(false);
    expect(await col(c)).toBe("Entretien planifié");
  });
});

describe("Cas limites : entretien, grille, approbation, suivi d'offre", () => {
  it("annuler l'entretien puis ouvrir la grille : refusé ; grille terminée figée", async () => {
    const o = await offre(); const c = await cand(o);
    await dep(c, "Nouveau", "Présélectionné");
    const e = (await fn("select rec_planifier_entretien($1,'Visio', now() - interval '1 hour', 45, array[1004], 1002, 'M') as r", [c])).id as string; // D-246 : passé permis
    const g = "select rec_enregistrer_grille($1,'[{\"libelle\":\"a\",\"appreciation\":\"satisfaisant\"}]'::jsonb,'','s',$2,1004,'Collab','oui') as r";
    expect(await fn("select rec_enregistrer_grille($1,'[]'::jsonb,'','s',true,1004,'C') as r", [e])).toMatchObject({ code: "REC_GRILLE_INCOMPLETE" });
    const t = await fn(g, [e, true]); expect(t, JSON.stringify(t)).toMatchObject({ ok: true });
    expect(await fn(g, [e, false])).toMatchObject({ code: "REC_GRILLE_TERMINEE" });
    const e2 = await entretien(c);
    expect((await fn("select rec_statut_entretien($1,'annule',1002,'M') as r", [e2])).ok).toBe(true);
    expect(await fn(g, [e2, false])).toMatchObject({ code: "REC_TRANSITION_ENTRETIEN" });
  });
  it("grille : 13 critères, appréciation inconnue, recommandation inconnue refusés", async () => {
    const o = await offre(); const c = await cand(o); await dep(c, "Nouveau", "Présélectionné");
    const e = await entretien(c);
    const crit = JSON.stringify(Array.from({ length: 13 }, (_, i) => ({ libelle: `c${i}` })));
    expect(await fn("select rec_enregistrer_grille($1,$2::jsonb,'','',false,1004,'C') as r", [e, crit])).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect(await fn("select rec_enregistrer_grille($1,'[{\"libelle\":\"a\",\"appreciation\":\"top\"}]'::jsonb,'','',false,1004,'C') as r", [e])).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect(await fn("select rec_enregistrer_grille($1,'[]'::jsonb,'','',false,1004,'C','peut-être') as r", [e])).toMatchObject({ code: "REC_GRILLE_VALEUR" });
  });
  it("approbation : mauvaise étape, salaire absurde, refus sans motif, double décision", async () => {
    const o = await offre(); const c = await cand(o);
    expect(await fn("select rec_demander_approbation($1,40000,1091,'RH') as r", [c])).toMatchObject({ code: "REC_APPROBATION_ETAPE" });
    await dep(c, "Nouveau", "Présélectionné");
    for (const s of ["0", "-5", "100001"]) expect(await fn("select rec_demander_approbation($1,$2::numeric,1091,'RH') as r", [c, s])).toMatchObject({ code: "REC_SALAIRE_VALEUR" });
    expect((await fn("select rec_demander_approbation($1,40000,1091,'RH') as r", [c])).ok).toBe(true);
    expect(await fn("select rec_decider_approbation($1,false,'  ',1094,'N+2') as r", [c])).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect((await fn("select rec_decider_approbation($1,false,'Budget',1094,'N+2') as r", [c])).ok).toBe(true);
    expect(await fn("select rec_decider_approbation($1,true,null,1094,'N+2') as r", [c])).toMatchObject({ code: "REC_APPROBATION_ABSENTE" });
    // redemander après refus remet en attente (nouveau montant)
    expect((await fn("select rec_demander_approbation($1,38000,1091,'RH') as r", [c])).ok).toBe(true);
  });
  it("suivi d'offre : seulement à « Offre envoyée », réponse valide, délai avant la candidature refusé", async () => {
    const o = await offre(); const c = await cand(o);
    expect(await fn("select rec_suivre_offre($1,null,'acceptee',1091,'RH') as r", [c])).toMatchObject({ code: "REC_OFFRE_NON_ENVOYEE" });
    await dep(c, "Nouveau", "Présélectionné"); await entretien(c); await dep(c, "Présélectionné", "Entretien planifié");
    await dep(c, "Entretien planifié", "Offre envoyée");
    expect(await fn("select rec_suivre_offre($1,null,'peut-être',1091,'RH') as r", [c])).toMatchObject({ code: "REC_OFFRE_VALEUR" });
    expect(await fn("select rec_suivre_offre($1,'2000-01-01',null,1091,'RH') as r", [c])).toMatchObject({ code: "REC_OFFRE_VALEUR" });
    expect((await fn("select rec_suivre_offre($1,null,'refusee',1091,'RH') as r", [c])).ok).toBe(true);
  });
});

describe("Cas limites : intégration", () => {
  it("date d'arrivée absente ou passée refusée ; deux candidats : un seul intégré, l'autre clos", async () => {
    const o = await offre(); const a = await cand(o); const b = await cand(o);
    for (const x of [a, b]) { await dep(x, "Nouveau", "Présélectionné"); await entretien(x); await dep(x, "Présélectionné", "Entretien planifié"); await dep(x, "Entretien planifié", "Offre envoyée"); }
    expect((await dep(a, "Offre envoyée", "Intégré")).ok).toBe(false);
    expect((await dep(a, "Offre envoyée", "Intégré", { arrivee: "2000-01-01" })).ok).toBe(false);
    expect((await dep(a, "Offre envoyée", "Intégré", { arrivee: "2099-01-05" })).ok).toBe(true);
    expect(await col(b)).toBe("Refusé");
    expect((await dep(b, "Refusé", "Offre envoyée")).ok).toBe(false);
  });
  it("on ne peut plus candidater sur une offre pourvue", async () => {
    const o = await offre(); const a = await cand(o);
    await dep(a, "Nouveau", "Présélectionné"); await entretien(a); await dep(a, "Présélectionné", "Entretien planifié"); await dep(a, "Entretien planifié", "Offre envoyée");
    await dep(a, "Offre envoyée", "Intégré", { arrivee: "2099-01-05" });
    expect(await fn("select rec_creer_candidature($1,'A','B','z@ex.org',null,'LinkedIn',public.date_du_jour_paris(),'{}',1091,'RH') as r", [o])).toMatchObject({ code: "REC_OFFRE_NON_PUBLIEE" });
  });
});

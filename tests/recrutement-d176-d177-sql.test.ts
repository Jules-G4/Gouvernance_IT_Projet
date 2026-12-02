/**
 * D-176 (dupliquer, rouvrir une offre) et D-177 (grille d'entretien) : fonctions SQL jouées sur PGlite avec toutes les migrations.
 * RG-REC-02 (offre figée), RG-REC-15, RG-REC-27 (aucun score), RG-REC-63 à 66.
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


const grilleOk = [{ libelle: "Motivation", appreciation: "satisfaisant", note: "Claire" }, { libelle: "Expérience", appreciation: "a_approfondir", note: "" }];

describe("D-176 : dupliquer et rouvrir une offre", () => {
  it("dupliquer une offre pourvue : brouillon « (copie) », mêmes champs, sans date de clôture ; l'originale ne change pas", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    for (const e of ["Présélectionné", "Entretien planifié"]) {
      if (e === "Entretien planifié") await planifier(c);
      const depuis = e === "Présélectionné" ? "Nouveau" : "Présélectionné";
      expect((await deplacer(c, depuis, e)).ok).toBe(true);
    }
    expect((await deplacer(c, "Entretien planifié", "Offre envoyée")).ok).toBe(true);
    expect((await deplacer(c, "Offre envoyée", "Intégré", { arrivee: demain() })).ok).toBe(true);
    expect((await q("select statut from offres_emploi where id=$1", [o]))[0].statut).toBe("pourvue");
    const r = await fn("select rec_dupliquer_offre($1, 1091, 'RH') as r", [o]);
    expect(r.ok).toBe(true);
    const copie = (await q("select intitule, statut, competences, date_cloture, id_manager from offres_emploi where id=$1", [r.id]))[0];
    expect(copie).toMatchObject({ intitule: "Chargé(e) de paie (copie)", statut: "brouillon", date_cloture: null, id_manager: 1002 });
    expect((await q("select count(*)::int n from candidatures where offre_id=$1", [r.id]))[0].n).toBe(0);
    expect((await q("select statut from offres_emploi where id=$1", [o]))[0].statut).toBe("pourvue");
    expect((await q("select count(*)::int n from journal_recrutement where evenement='offre_dupliquee' and offre_id=$1", [r.id]))[0].n).toBe(1);
    expect(await fn("select rec_dupliquer_offre('00000000-0000-4000-8000-0000000000aa', 1091, 'RH') as r")).toMatchObject({ ok: false, code: "REC_INTROUVABLE" });
  });
  it("rouvrir : annulée ou pourvue → publiée, clôture effacée, cartes refusées inchangées, tracé ; une offre publiée ou en brouillon ne se rouvre pas", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect((await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [o])).ok).toBe(true);
    expect(await colonne(c)).toBe("Refusé");
    expect((await fn("select rec_rouvrir_offre($1, 1091, 'RH') as r", [o])).ok).toBe(true);
    expect((await q("select statut, date_cloture from offres_emploi where id=$1", [o]))[0]).toEqual({ statut: "publiee", date_cloture: null });
    expect(await colonne(c)).toBe("Refusé");
    expect((await q("select count(*)::int n from journal_recrutement where evenement='offre_rouverte' and offre_id=$1", [o]))[0].n).toBe(1);
    expect(await fn("select rec_rouvrir_offre($1, 1091, 'RH') as r", [o])).toMatchObject({ ok: false, code: "REC_TRANSITION_OFFRE" });
    const b = await nouvelleOffre();
    expect(await fn("select rec_rouvrir_offre($1, 1091, 'RH') as r", [b])).toMatchObject({ ok: false, code: "REC_TRANSITION_OFFRE" });
  });
  it("RG-REC-02 : hors rec_rouvrir_offre, une offre annulée reste figée (le drapeau ne survit pas à la transaction)", async () => {
    const o = await offrePubliee();
    await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [o]);
    expect(await erreur("update offres_emploi set statut='publiee' where id=$1", [o])).toMatch(/figée/);
    await fn("select rec_rouvrir_offre($1, 1091, 'RH') as r", [o]);
    await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [o]);
    expect(await erreur("update offres_emploi set statut='publiee' where id=$1", [o])).toMatch(/figée/);
  });
});

describe("D-177 : grille d'entretien", () => {
  const entretienPasse = async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect((await deplacer(c, "Nouveau", "Présélectionné")).ok).toBe(true);
    const p = await planifier(c);
    expect(p.ok).toBe(true);
    await db.query("update entretiens_recrutement set debut = now() - interval '1 hour' where id=$1", [p.id]);
    return { c, e: p.id as string };
  };
  const enregistrer = (e: string, crit: unknown, terminer: boolean, q1 = "Q", s1 = "S") =>
    fn("select rec_enregistrer_grille($1,$2::jsonb,$3,$4,$5,1091,'RH') as r", [e, JSON.stringify(crit), q1, s1, terminer]);

  it("enregistrer sans terminer : l'entretien reste « planifié » ; reprise possible", async () => {
    const { e } = await entretienPasse();
    expect(await enregistrer(e, grilleOk, false)).toMatchObject({ ok: true, terminee: false });
    expect((await q("select statut from entretiens_recrutement where id=$1", [e]))[0].statut).toBe("planifie");
    expect(await enregistrer(e, grilleOk, false, "Q2")).toMatchObject({ ok: true });
    expect((await q("select questions from grilles_entretien where entretien_id=$1", [e]))[0].questions).toBe("Q2");
  });
  it("terminer : exige une appréciation par critère ; puis l'entretien passe seul en « réalisé » ; la grille est figée", async () => {
    const { e } = await entretienPasse();
    expect(await enregistrer(e, [{ libelle: "A", appreciation: "", note: "" }], true)).toMatchObject({ ok: false, code: "REC_GRILLE_INCOMPLETE" });
    expect(await enregistrer(e, [], true)).toMatchObject({ ok: false, code: "REC_GRILLE_INCOMPLETE" });
    expect((await q("select statut from entretiens_recrutement where id=$1", [e]))[0].statut).toBe("planifie");
    const ok = grilleOk.map((x) => ({ ...x, appreciation: "satisfaisant" }));
    expect(await enregistrer(e, ok, true)).toMatchObject({ ok: true, terminee: true });
    expect((await q("select statut from entretiens_recrutement where id=$1", [e]))[0].statut).toBe("realise");
    expect((await q("select evenement from journal_recrutement where evenement in ('grille_terminee','entretien_realise') and detail is not distinct from detail order by evenement")).map((r) => r.evenement)).toEqual(expect.arrayContaining(["grille_terminee", "entretien_realise"]));
    expect(await enregistrer(e, ok, false)).toMatchObject({ ok: false, code: "REC_GRILLE_TERMINEE" });
  });
  it("entretien à venir : la grille peut se préparer mais pas se terminer (REC_PAS_COMMENCE)", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    await deplacer(c, "Nouveau", "Présélectionné");
    const p = await planifier(c);
    const ok = grilleOk.map((x) => ({ ...x, appreciation: "satisfaisant" }));
    expect(await enregistrer(p.id as string, ok, false)).toMatchObject({ ok: true });
    expect(await enregistrer(p.id as string, ok, true)).toMatchObject({ ok: false, code: "REC_PAS_COMMENCE" });
  });
  it("valeurs refusées par la base : appréciation hors liste (aucun score), note trop longue, plus de 12 critères ; carte refusée et entretien annulé : refus", async () => {
    const { c, e } = await entretienPasse();
    expect(await enregistrer(e, [{ libelle: "A", appreciation: "9", note: "" }], false)).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect(await enregistrer(e, [{ libelle: "A", appreciation: "satisfaisant", note: "x".repeat(1001) }], false)).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect(await enregistrer(e, Array.from({ length: 13 }, () => ({ libelle: "A", appreciation: "", note: "" })), false)).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect(await enregistrer(e, grilleOk, false, "q".repeat(2001))).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect((await deplacer(c, "Présélectionné", "Refusé", { motif: "Profil ne correspondant pas au poste" })).ok).toBe(true);
    expect(await enregistrer(e, grilleOk, false)).toMatchObject({ ok: false, code: "REC_CARTE_FERMEE" });
  });
  it("RLS activée sur la table, aucun droit direct pour anon et authenticated", async () => {
    expect((await q("select relrowsecurity r from pg_class where relname='grilles_entretien'"))[0].r).toBe(true);
    const d = (await q("select has_table_privilege('anon','grilles_entretien','select') a, has_table_privilege('authenticated','grilles_entretien','select') u"))[0];
    expect(d).toEqual({ a: false, u: false });
  });
});

describe("D-190 : suppression d'un entretien avec sa grille (purge, effacement)", () => {
  it("supprimer l'entretien supprime sa grille (sinon car_supprimer échouerait)", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    await deplacer(c, "Nouveau", "Présélectionné");
    const p = await planifier(c);
    await fn("select rec_enregistrer_grille($1,$2::jsonb,'Q','S',false,1091,'RH') as r", [p.id, JSON.stringify(grilleOk)]);
    expect((await q("select count(*)::int n from grilles_entretien where entretien_id=$1", [p.id]))[0].n).toBe(1);
    await db.query("delete from entretiens_recrutement where candidature_id=$1", [c]);
    expect((await q("select count(*)::int n from grilles_entretien where entretien_id=$1", [p.id]))[0].n).toBe(0);
  });
});

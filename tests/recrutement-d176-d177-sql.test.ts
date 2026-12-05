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
  const enregistrer = (e: string, crit: unknown, terminer: boolean, q1 = "Q", s1 = "S", avis: string | null = "oui") =>
    fn("select rec_enregistrer_grille($1,$2::jsonb,$3,$4,$5,1091,'RH',$6) as r", [e, JSON.stringify(crit), q1, s1, terminer, avis]);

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
    // RG-REC-123 (D-289) : sans avis Oui / Non, la grille ne se termine pas ; un avis hors liste est refusé
    expect(await enregistrer(e, ok, true, "Q", "S", null)).toMatchObject({ ok: false, code: "REC_GRILLE_AVIS" });
    expect(await enregistrer(e, ok, false, "Q", "S", "peut-etre")).toMatchObject({ ok: false, code: "REC_GRILLE_VALEUR" });
    expect(await enregistrer(e, ok, true)).toMatchObject({ ok: true, terminee: true });
    expect((await q("select recommandation from grilles_entretien where entretien_id=$1", [e]))[0].recommandation).toBe("oui");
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

describe("D-200 : modèles de grille d'entretien", () => {
  const enregistrerModele = (id: string | null, nom: string, contrat: string | null, questions: unknown, favori = false) =>
    fn("select rec_enregistrer_modele($1,$2,$3,$4::jsonb,$5,1091) as r", [id, nom, contrat, JSON.stringify(questions), favori]);

  it("modèles de départ : un seul favori, un modèle par type de contrat, RLS active et aucun accès direct", async () => {
    const l = await q("select nom, type_contrat, favori from modeles_grille order by nom");
    expect(l.filter((x) => x.favori)).toHaveLength(1);
    expect(l.map((x) => x.type_contrat).filter(Boolean).sort()).toEqual(["Alternance", "CDD", "CDI", "Stage"]);
    expect((await q("select relrowsecurity r from pg_class where relname='modeles_grille'"))[0].r).toBe(true);
    const d = (await q("select has_table_privilege('anon','modeles_grille','select') a, has_table_privilege('authenticated','modeles_grille','insert') u"))[0];
    expect(d).toEqual({ a: false, u: false });
  });
  it("créer, modifier, refuser un doublon de nom ou de contrat, un favori à la fois", async () => {
    const r = await enregistrerModele(null, "Grille freelance", "Freelance", ["Votre TJM ?", "Vos références ?"]);
    expect(r.ok).toBe(true);
    expect(await enregistrerModele(null, "grille FREELANCE", null, ["Q"])).toMatchObject({ ok: false, code: "REC_MODELE_NOM" });
    // D-209 : attribuer un type de contrat déjà pris le retire à l'autre modèle (rien n'est bloqué)
    const prise = await enregistrerModele(null, "Autre freelance", "Freelance", ["Q"]);
    expect(prise).toMatchObject({ ok: true, reaffecte: "Grille freelance" });
    expect((await q("select type_contrat from modeles_grille where id=$1", [r.id]))[0].type_contrat).toBeNull();
    expect((await q("select type_contrat from modeles_grille where id=$1", [prise.id]))[0].type_contrat).toBe("Freelance");
    expect(await enregistrerModele(r.id as string, "Grille freelance", "Freelance", ["Votre TJM ?", "Vos références ?"])).toMatchObject({ ok: true, reaffecte: "Autre freelance" });
    expect(await enregistrerModele(r.id as string, "Grille freelance", "Freelance", ["Votre TJM ?", "Vos références ?", "Votre disponibilité ?"])).toMatchObject({ ok: true });
    expect((await q("select jsonb_array_length(questions)::int n from modeles_grille where id=$1", [r.id]))[0].n).toBe(3);
    expect(await enregistrerModele(r.id as string, "Grille freelance", "Freelance", ["Q"], true)).toMatchObject({ ok: true });
    expect((await q("select count(*)::int n from modeles_grille where favori"))[0].n).toBe(1);
    expect((await q("select favori from modeles_grille where id=$1", [r.id]))[0].favori).toBe(true);
  });
  it("valeurs refusées : nom vide, 0 ou 9 questions, question trop longue, contrat inconnu, modèle introuvable", async () => {
    const base = ["Q"];
    expect(await enregistrerModele(null, " ", null, base)).toMatchObject({ code: "REC_MODELE_VALEUR" });
    expect(await enregistrerModele(null, "Vide", null, [])).toMatchObject({ code: "REC_MODELE_VALEUR" });
    expect(await enregistrerModele(null, "Trop", null, Array.from({ length: 9 }, (_, i) => `Q${i}`))).toMatchObject({ code: "REC_MODELE_VALEUR" });
    expect(await enregistrerModele(null, "Long", null, ["x".repeat(101)])).toMatchObject({ code: "REC_MODELE_VALEUR" });
    expect(await enregistrerModele(null, "Contrat", "Bénévolat", base)).toMatchObject({ code: "REC_MODELE_VALEUR" });
    expect(await enregistrerModele("00000000-0000-4000-8000-0000000000bb", "Fantôme", null, base)).toMatchObject({ code: "REC_INTROUVABLE" });
  });
  it("le favori ne se supprime pas ; un autre modèle se supprime", async () => {
    const fav = (await q("select id from modeles_grille where favori"))[0].id as string;
    expect(await fn("select rec_supprimer_modele($1) as r", [fav])).toMatchObject({ ok: false, code: "REC_MODELE_FAVORI" });
    const r = await enregistrerModele(null, "À jeter", null, ["Q"]);
    expect(await fn("select rec_supprimer_modele($1) as r", [r.id])).toMatchObject({ ok: true });
  });
  it("grille : les questions n'exigent pas d'appréciation pour terminer, les compétences oui ; une ancienne grille sans type garde la règle", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect((await deplacer(c, "Nouveau", "Présélectionné")).ok).toBe(true);
    const p = await planifier(c);
    await db.query("update entretiens_recrutement set debut = now() - interval '1 hour' where id=$1", [p.id]);
    const e = p.id as string;
    const enr = (crit: unknown, terminer: boolean) => fn("select rec_enregistrer_grille($1,$2::jsonb,'','S',$3,1091,'RH','non') as r", [e, JSON.stringify(crit), terminer]);
    const question = { libelle: "Votre parcours ?", type: "question", appreciation: "", note: "Longue réponse" };
    expect(await enr([question, { libelle: "Compétence : SIRH", type: "competence", appreciation: "", note: "" }], true)).toMatchObject({ code: "REC_GRILLE_INCOMPLETE" });
    expect(await enr([{ ...question, type: "autre" }], false)).toMatchObject({ code: "REC_GRILLE_VALEUR" });
    expect(await enr([question, { libelle: "Compétence : SIRH", type: "competence", appreciation: "satisfaisant", note: "" }], true)).toMatchObject({ ok: true, terminee: true });
    expect((await q("select statut from entretiens_recrutement where id=$1", [e]))[0].statut).toBe("realise");
  });
});

describe("D-202 : retirer un refus", () => {
  const retirer = (c: string, motif = "Refus par erreur") => fn("select rec_annuler_refus($1,$2,1091,'RH') as r", [c, motif]);
  it("une candidature refusée revient à « Nouveau » : motif et date effacés, historique et journal tracés", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect((await deplacer(c, "Nouveau", "Refusé", { motif: "Compétences insuffisantes" })).ok).toBe(true);
    expect(await retirer(c)).toMatchObject({ ok: true });
    expect((await q("select colonne, motif_refus, refuse_le from candidatures where id=$1", [c]))[0]).toEqual({ colonne: "Nouveau", motif_refus: null, refuse_le: null });
    expect((await q("select motif from historique_candidature where candidature_id=$1 and evenement='refus_retire'", [c]))[0].motif).toBe("Refus par erreur");
    expect((await q("select count(*)::int n from journal_recrutement where evenement='refus_retire' and candidature_id=$1", [c]))[0].n).toBeGreaterThan(0);
    expect((await deplacer(c, "Nouveau", "Présélectionné")).ok).toBe(true); // elle repart dans le circuit
  });
  it("refusé : motif obligatoire, carte non refusée, offre pourvue ou annulée (refus automatique)", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect(await retirer(c)).toMatchObject({ ok: false, code: "REC_PAS_REFUSEE" });
    expect((await deplacer(c, "Nouveau", "Refusé", { motif: "Autre" })).ok).toBe(true);
    expect(await retirer(c, "  ")).toMatchObject({ ok: false, code: "REC_MOTIF_RETRAIT" });
    expect(await retirer(c, "x".repeat(256))).toMatchObject({ ok: false, code: "REC_MOTIF_RETRAIT" });
    const o2 = await offrePubliee();
    const c2 = await candidat(o2);
    expect((await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [o2])).ok).toBe(true);
    expect(await colonne(c2)).toBe("Refusé");
    expect(await retirer(c2)).toMatchObject({ ok: false, code: "REC_OFFRE_FERMEE" });
    expect(await fn("select rec_annuler_refus('00000000-0000-4000-8000-0000000000cc','x',1091,'RH') as r")).toMatchObject({ code: "REC_INTROUVABLE" });
  });
  it("aucun accès direct à la fonction", async () => {
    const d = (await q("select has_function_privilege('anon','rec_annuler_refus(uuid,text,integer,text)','execute') a, has_function_privilege('authenticated','rec_annuler_refus(uuid,text,integer,text)','execute') u"))[0];
    expect(d).toEqual({ a: false, u: false });
  });
});

describe("D-203 : événements personnels du calendrier", () => {
  const enr = (id: string | null, auteur: number, titre = "Point recrutement", duree = 60, note: string | null = null) =>
    fn("select rec_enregistrer_evenement($1,$2,$3, now() + interval '2 days', $4, $5) as r", [id, auteur, titre, duree, note]);
  it("créer, modifier, supprimer : seul l'auteur y touche", async () => {
    const r = await enr(null, 1091);
    expect(r.ok).toBe(true);
    expect(await enr(r.id as string, 1002, "Détourné")).toMatchObject({ ok: false, code: "REC_INTROUVABLE" });
    expect(await enr(r.id as string, 1091, "Point renommé", 30, "Salle B")).toMatchObject({ ok: true });
    expect((await q("select titre, duree_minutes, note from evenements_calendrier where id=$1", [r.id]))[0]).toEqual({ titre: "Point renommé", duree_minutes: 30, note: "Salle B" });
    expect(await fn("select rec_supprimer_evenement($1, 1002) as r", [r.id])).toMatchObject({ ok: false, code: "REC_INTROUVABLE" });
    expect(await fn("select rec_supprimer_evenement($1, 1091) as r", [r.id])).toMatchObject({ ok: true });
  });
  it("valeurs refusées : titre vide ou trop long, durée hors bornes, note trop longue ; RLS active, aucun accès direct", async () => {
    expect(await enr(null, 1091, " ")).toMatchObject({ code: "REC_EVT_VALEUR" });
    expect(await enr(null, 1091, "x".repeat(101))).toMatchObject({ code: "REC_EVT_VALEUR" });
    expect(await enr(null, 1091, "ok", 3)).toMatchObject({ code: "REC_EVT_VALEUR" });
    expect(await enr(null, 1091, "ok", 1441)).toMatchObject({ code: "REC_EVT_VALEUR" });
    expect(await enr(null, 1091, "ok", 60, "n".repeat(256))).toMatchObject({ code: "REC_EVT_VALEUR" });
    expect((await q("select relrowsecurity r from pg_class where relname='evenements_calendrier'"))[0].r).toBe(true);
    const d = (await q("select has_table_privilege('anon','evenements_calendrier','select') a, has_table_privilege('authenticated','evenements_calendrier','insert') u"))[0];
    expect(d).toEqual({ a: false, u: false });
  });
});

describe("D-204 : questions personnalisées et réponses", () => {
  const questions = [
    { libelle: "Êtes-vous mobile ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true },
    { libelle: "Pourquoi ce poste ?", genre: "texte", options: [], obligatoire: false },
  ];
  const definir = (o: string, q: unknown) => fn("select rec_definir_questions($1,$2::jsonb,1091,'RH') as r", [o, JSON.stringify(q)]);
  const repondre = (c: string, r: Record<string, string>) => fn("select rec_enregistrer_reponses($1,$2::jsonb) as r", [c, JSON.stringify(r)]);

  it("définir, relire dans l'ordre, remplacer, retirer ; limites (5 questions, 2 à 6 réponses)", async () => {
    const o = await offrePubliee();
    expect(await definir(o, questions)).toMatchObject({ ok: true });
    expect((await q("select rang, libelle, genre, obligatoire from offre_questions where offre_id=$1 order by rang", [o])).map((x) => [x.rang, x.genre, x.obligatoire])).toEqual([[1, "choix", true], [2, "texte", false]]);
    expect(await definir(o, [questions[1]])).toMatchObject({ ok: true });
    expect((await q("select count(*)::int n from offre_questions where offre_id=$1", [o]))[0].n).toBe(1);
    expect(await definir(o, [])).toMatchObject({ ok: true });
    expect((await q("select count(*)::int n from offre_questions where offre_id=$1", [o]))[0].n).toBe(0);
    expect(await definir(o, Array.from({ length: 6 }, (_, i) => ({ libelle: `Q${i}`, genre: "texte", options: [], obligatoire: false })))).toMatchObject({ code: "REC_QUESTION_VALEUR" });
    expect(await definir(o, [{ libelle: "Choix", genre: "choix", options: ["Seule"], obligatoire: false }])).toMatchObject({ code: "REC_QUESTION_VALEUR" });
    expect(await definir(o, [{ libelle: "x".repeat(201), genre: "texte", options: [], obligatoire: false }])).toMatchObject({ code: "REC_QUESTION_VALEUR" });
    expect(await definir(o, [{ libelle: "Genre", genre: "autre", options: [], obligatoire: false }])).toMatchObject({ code: "REC_QUESTION_VALEUR" });
  });
  it("réponses : obligatoire exigée, choix dans la liste, libellé recopié, remplacement ; offre fermée refuse de redéfinir", async () => {
    const o = await offrePubliee();
    await definir(o, questions);
    const c = await candidat(o);
    expect(await repondre(c, {})).toMatchObject({ ok: false, code: "REC_REPONSE_MANQUANTE", rang: 1 });
    expect(await repondre(c, { "1": "Peut-être" })).toMatchObject({ ok: false, code: "REC_REPONSE_VALEUR", rang: 1 });
    expect(await repondre(c, { "1": "Oui", "2": "x".repeat(1001) })).toMatchObject({ ok: false, code: "REC_REPONSE_VALEUR", rang: 2 });
    expect(await repondre(c, { "1": "Oui", "2": "Pour le métier" })).toMatchObject({ ok: true });
    expect((await q("select rang, question, reponse from reponses_candidature where candidature_id=$1 order by rang", [c])).map((x) => [x.rang, x.question, x.reponse])).toEqual([[1, "Êtes-vous mobile ?", "Oui"], [2, "Pourquoi ce poste ?", "Pour le métier"]]);
    expect(await repondre(c, { "1": "Non" })).toMatchObject({ ok: true });
    expect((await q("select count(*)::int n from reponses_candidature where candidature_id=$1", [c]))[0].n).toBe(1);
    expect((await fn("select rec_annuler_offre($1, 1091, 'RH') as r", [o])).ok).toBe(true);
    expect(await definir(o, [])).toMatchObject({ ok: false, code: "REC_OFFRE_FERMEE" });
    expect(await repondre("00000000-0000-4000-8000-0000000000dd", {})).toMatchObject({ code: "REC_INTROUVABLE" });
  });
  it("une offre dupliquée garde ses questions ; les réponses disparaissent avec la candidature (effacement)", async () => {
    const o = await offrePubliee();
    await definir(o, questions);
    const copie = await fn("select rec_dupliquer_offre($1, 1091, 'RH') as r", [o]);
    expect((await q("select count(*)::int n from offre_questions where offre_id=$1", [copie.id]))[0].n).toBe(2);
    // les réponses suivent la candidature : clé étrangère « on delete cascade » (purge, effacement, retrait du dépôt)
    expect((await q("select confdeltype::text t from pg_constraint where conrelid = 'reponses_candidature'::regclass and contype = 'f'"))[0].t).toBe("c");
  });
  it("RLS active, aucun accès direct", async () => {
    for (const t of ["offre_questions", "reponses_candidature"]) {
      expect((await q("select relrowsecurity r from pg_class where relname=$1", [t]))[0].r).toBe(true);
      expect((await q(`select has_table_privilege('anon','${t}','select') a, has_table_privilege('authenticated','${t}','insert') u`))[0]).toEqual({ a: false, u: false });
    }
  });
});

describe("D-208 : documents complémentaires", () => {
  const definir = (c: string, genre: string, chemin = "carriere/a.pdf", nom = "lettre.pdf") => fn("select rec_definir_document($1,$2,$3,$4) as r", [c, genre, chemin, nom]);
  it("rattache une lettre de motivation et une de recommandation ; un nouveau dépôt du même genre remplace l'ancien et rend son chemin (le serveur supprime l'ancien fichier)", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect(await definir(c, "lettre_motivation", "o/1.pdf")).toMatchObject({ ok: true, ancien_chemin: null });
    expect(await definir(c, "lettre_recommandation", "o/2.pdf")).toMatchObject({ ok: true });
    expect(await definir(c, "lettre_motivation", "o/3.pdf")).toMatchObject({ ok: true, ancien_chemin: "o/1.pdf" });
    expect((await q("select genre, chemin from documents_candidature where candidature_id=$1 order by genre", [c])).map((x) => [x.genre, x.chemin])).toEqual([["lettre_motivation", "o/3.pdf"], ["lettre_recommandation", "o/2.pdf"]]);
  });
  it("valeurs refusées : genre inconnu, chemin vide, nom vide, candidature introuvable ; RLS active, aucun accès direct ; suppression en cascade avec la candidature", async () => {
    const o = await offrePubliee();
    const c = await candidat(o);
    expect(await definir(c, "cv_bis")).toMatchObject({ code: "REC_DOC_VALEUR" });
    expect(await definir(c, "lettre_motivation", "")).toMatchObject({ code: "REC_DOC_VALEUR" });
    expect(await definir(c, "lettre_motivation", "o/x.pdf", " ")).toMatchObject({ code: "REC_DOC_VALEUR" });
    expect(await definir("00000000-0000-4000-8000-0000000000ee", "lettre_motivation")).toMatchObject({ code: "REC_INTROUVABLE" });
    expect((await q("select relrowsecurity r from pg_class where relname='documents_candidature'"))[0].r).toBe(true);
    expect((await q("select has_table_privilege('anon','documents_candidature','select') a, has_table_privilege('authenticated','documents_candidature','insert') u"))[0]).toEqual({ a: false, u: false });
    expect((await q("select confdeltype::text t from pg_constraint where conrelid = 'documents_candidature'::regclass and contype = 'f'"))[0].t).toBe("c");
  });
});

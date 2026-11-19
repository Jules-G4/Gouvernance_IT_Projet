/**
 * Module C, base de données (PGlite, vraies migrations, vrai fichier de collaborateurs fictifs) :
 * RG-ENT-01 à 20, revue de droits C1 à C5 (CT-ENT-xx). Les fonctions ent_* portent les règles « données, historique et journal ensemble ».
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs, uid } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const erreur = async (sql: string, p: unknown[] = []) => { try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; } };
const NOM = (id: number) => `P${id}`;

let ev: Record<string, number>;
const creer = (nom: string, o: Record<string, unknown> = {}, auteur = 1091) =>
  fn("select ent_creer_campagne($1::jsonb, $2, 'RH') as r", [JSON.stringify({ nom, type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "VENTES", ...o }), auteur]);
const lancer = (id: string, auteur = 1091) => fn("select ent_lancer_campagne($1, $2::jsonb, $3, 'RH') as r", [id, JSON.stringify(ev), auteur]);
const campagne = async (nom: string, o: Record<string, unknown> = {}) => {
  const c = await creer(nom, o);
  expect(c.ok).toBe(true);
  const l = await lancer(c.id as string);
  expect(l.ok).toBe(true);
  return c.id as string;
};
const entretien = async (camp: string, evalue: number) => (await q("select id from entretiens where campagne_id=$1 and id_evalue=$2", [camp, evalue]))[0]?.id as string;
const enregistrer = (id: string, auteur: number, v: Record<string, unknown>) => fn("select ent_enregistrer($1, $2, $3, $4::jsonb) as r", [id, auteur, NOM(auteur), JSON.stringify(v)]);
const soumettre = (id: string, auteur: number) => fn("select ent_soumettre($1, $2, $3) as r", [id, auteur, NOM(auteur)]);
const vu = (id: string, auteur: number) => fn("select ent_prendre_connaissance($1, $2, $3) as r", [id, auteur, NOM(auteur)]);
const finaliser = (id: string, auteur: number) => fn("select ent_finaliser($1, $2, $3) as r", [id, auteur, NOM(auteur)]);
const OBJ = (poids: number[]) => poids.map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));

/** Remplit complètement l'entretien (3 compétences notées, 3 objectifs 40/30/30, évaluation globale). */
async function remplir(id: string, evaluateur: number, globale = 3) {
  const comps = (await q("select rang from entretien_competences where entretien_id=$1 order by rang", [id])).map((c) => ({ rang: c.rang, note: 4, commentaire: "ok" }));
  const r = await enregistrer(id, evaluateur, { bilan_evaluateur: "Bilan", competences: comps, objectifs: OBJ([40, 30, 30]), evaluation_globale: globale });
  expect(r.ok).toBe(true);
}
async function signer(id: string, evalue: number, evaluateur: number, globale = 3) {
  await remplir(id, evaluateur, globale);
  expect((await soumettre(id, evaluateur)).ok).toBe(true);
  expect((await vu(id, evalue)).ok).toBe(true);
  expect((await finaliser(id, evaluateur)).ok).toBe(true);
}

let c2027: string;
beforeAll(async () => {
  db = await baseEntretiens(true);
  ev = await evaluateurs(db);
  c2027 = await campagne("Entretien annuel 2027");
}, 60000);
afterAll(async () => { await db.close(); });

describe("Campagnes (RG-ENT-01 à 04)", () => {
  it("RG-ENT-01 : la campagne est créée sans entretien tant qu'elle n'est pas lancée ; clôture avant début, nom vide ou doublon refusés", async () => {
    const c = await creer("Campagne vide");
    expect(c.ok).toBe(true);
    expect(Number((await q("select count(*) n from entretiens where campagne_id=$1", [c.id]))[0].n)).toBe(0);
    expect(await creer("Autre", { date_cloture: "2026-12-31" })).toMatchObject({ ok: false, code: "ENT_CLOTURE_AVANT_DEBUT" });
    expect(await creer("   ")).toMatchObject({ ok: false, code: "ENT_NOM_VIDE" });
    expect(await creer("entretien ANNUEL 2027")).toMatchObject({ ok: false, code: "ENT_NOM_PRIS" });
    expect(await creer("Service inconnu", { population_valeur: "XXX" })).toMatchObject({ ok: false, code: "ENT_POPULATION" });
    expect(await creer("Date folle", { date_debut: "2015-13-01" })).toMatchObject({ ok: false, code: "ENT_DATES" });
  });
  it("RG-ENT-01 / CT-ENT-15 : un MANAGER ou un collaborateur ne crée ni ne lance de campagne (base inchangée)", async () => {
    expect(await creer("Manager", {}, 1043)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await creer("Collab", {}, 1042)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    const c = (await creer("Pour lancement refusé")).id as string;
    expect(await lancer(c, 1043)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect((await q("select statut from campagnes_entretien where id=$1", [c]))[0].statut).toBe("creee");
  });
  it("RG-ENT-02 : 13 entretiens pour VENTES ; ni freelances (1049, 1051), ni inactifs (1050, 1053, 1054, 1059)", async () => {
    const ids = (await q("select id_evalue from entretiens where campagne_id=$1 order by 1", [c2027])).map((r) => r.id_evalue);
    expect(ids).toEqual([1042, 1043, 1044, 1045, 1046, 1047, 1048, 1052, 1055, 1056, 1057, 1058, 1060]);
  });
  it("RG-ENT-03 / CT-ENT-21 : relancer la même campagne est refusé, le total reste 13", async () => {
    expect(await lancer(c2027)).toMatchObject({ ok: false, code: "ENT_DEJA_LANCEE" });
    expect(Number((await q("select count(*) n from entretiens where campagne_id=$1", [c2027]))[0].n)).toBe(13);
  });
  it("RG-ENT-04 : évaluateurs de VENTES (1046, 1043, 1044 et 1094 pour les trois managers)", async () => {
    const e = async (x: number) => (await q("select id_evaluateur from entretiens where campagne_id=$1 and id_evalue=$2", [c2027, x]))[0].id_evaluateur;
    for (const x of [1042, 1045, 1047]) expect(await e(x)).toBe(1046);
    for (const x of [1048, 1052, 1055, 1057, 1060]) expect(await e(x)).toBe(1043);
    for (const x of [1056, 1058]) expect(await e(x)).toBe(1044);
    for (const x of [1043, 1044, 1046]) expect(await e(x)).toBe(1094);
  });
  it("RG-ENT-04 : campagne « tous » : 1001 évalué par 1094, 1091 par 1014, 1014 par 1093 ; jamais soi-même ; freelance remplacé (1099 par 1095, pas 1096)", async () => {
    const c = await campagne("Tous 2027", { population_type: "tous", population_valeur: null });
    const e = async (x: number) => (await q("select id_evaluateur from entretiens where campagne_id=$1 and id_evalue=$2", [c, x]))[0].id_evaluateur;
    expect(await e(1001)).toBe(1094);
    expect(await e(1091)).toBe(1014);
    expect(await e(1014)).toBe(1093);
    expect(await e(1099)).toBe(1095);
    expect(Number((await q("select count(*) n from entretiens where id_evalue = id_evaluateur"))[0].n)).toBe(0);
    expect(Number((await q("select count(*) n from entretiens e join collaborateurs c on c.id_collaborateur=e.id_evaluateur where c.type_contrat='Freelance'"))[0].n)).toBe(0);
  });
  it("RG-ENT-02 : population sans actif refusée (freelances seulement)", async () => {
    const c = (await creer("Freelances", { population_type: "contrat", population_valeur: "Freelance" })).id as string;
    expect(await lancer(c)).toMatchObject({ ok: false, code: "ENT_AUCUNE_PERSONNE" });
  });
  it("RG-ENT-11 : une campagne parcours professionnel n'a ni compétence à noter ni objectif", async () => {
    const c = await campagne("Parcours 2027", { type_campagne: "parcours", population_valeur: "LOG" });
    const id = await entretien(c, 1069);
    expect(Number((await q("select count(*) n from entretien_competences where entretien_id=$1", [id]))[0].n)).toBe(0);
    expect(await enregistrer(id, ev["1069"], { evaluation_globale: 3 })).toMatchObject({ ok: false, code: "ENT_SECTION_ABSENTE" });
    expect(await enregistrer(id, ev["1069"], { bilan_evaluateur: "Parcours", actions_formation: "Stage" })).toMatchObject({ ok: true, statut: "en_cours" });
    expect(await soumettre(id, ev["1069"])).toMatchObject({ ok: true });   // aucun contrôle de poids
  });
  it("RG-ENT-06 : les compétences du CSV sont proposées (1042 : Négociation, Salesforce, Excel)", async () => {
    const id = await entretien(c2027, 1042);
    expect((await q("select competence from entretien_competences where entretien_id=$1 order by rang", [id])).map((r) => r.competence)).toEqual(["Négociation", "Salesforce", "Excel"]);
  });
});

describe("Formulaire, notation, poids, double validation (RG-ENT-05 à 10)", () => {
  let id: string;
  it("RG-ENT-05 : la première saisie fait passer Brouillon en En cours ; soumettre sans rien saisir est refusé", async () => {
    id = await entretien(c2027, 1042);
    expect((await q("select statut from entretiens where id=$1", [id]))[0].statut).toBe("brouillon");
    expect(await soumettre(id, 1046)).toMatchObject({ ok: false, code: "ENT_RIEN_SAISI" });
    expect(await enregistrer(id, 1046, { bilan_evaluateur: "Très bonne année" })).toMatchObject({ ok: true, statut: "en_cours" });
  });
  it("RG-ENT-07 : une note de 6, 0 ou 3,5 est refusée et rien n'est enregistré", async () => {
    for (const note of [6, 0, 3.5]) {
      const r = await enregistrer(id, 1046, { competences: [{ rang: 3, note, commentaire: "x" }] });
      expect(r).toMatchObject({ ok: false, code: "ENT_NOTE_HORS_BORNES" });
    }
    expect((await q("select note from entretien_competences where entretien_id=$1 and rang=3", [id]))[0].note).toBeNull();
    expect(await enregistrer(id, 1046, { evaluation_globale: 6 })).toMatchObject({ ok: false, code: "ENT_NOTE_HORS_BORNES" });
  });
  it("RG-ENT-08 : 33/33/33 refusé avec la somme (99), 2 ou 6 objectifs refusés, poids 0 refusé, le statut reste En cours", async () => {
    await enregistrer(id, 1046, { competences: [1, 2, 3].map((rang) => ({ rang, note: 4 })), evaluation_globale: 3, objectifs: OBJ([33, 33, 33]) });
    expect(await soumettre(id, 1046)).toMatchObject({ ok: false, code: "ENT_SOMME_POIDS", somme: 99 });
    await enregistrer(id, 1046, { objectifs: OBJ([50, 50]) });
    expect(await soumettre(id, 1046)).toMatchObject({ ok: false, code: "ENT_NB_OBJECTIFS", nombre: 2 });
    await enregistrer(id, 1046, { objectifs: OBJ([20, 20, 20, 20, 10, 10]) });
    expect(await soumettre(id, 1046)).toMatchObject({ ok: false, code: "ENT_NB_OBJECTIFS", nombre: 6 });
    await enregistrer(id, 1046, { objectifs: OBJ([50, 50, 0]) });
    expect(await soumettre(id, 1046)).toMatchObject({ ok: false, code: "ENT_POIDS_NUL" });
    expect((await q("select statut from entretiens where id=$1", [id]))[0].statut).toBe("en_cours");
  });
  it("RG-ENT-08 : toutes les compétences notées et l'évaluation globale sont exigées", async () => {
    const autre = await entretien(c2027, 1047);
    await enregistrer(autre, 1046, { objectifs: OBJ([40, 30, 30]) });
    expect(await soumettre(autre, 1046)).toMatchObject({ ok: false, code: "ENT_COMPETENCES_NON_NOTEES" });
    await enregistrer(autre, 1046, { competences: [1, 2, 3].map((rang) => ({ rang, note: 3 })) });
    expect(await soumettre(autre, 1046)).toMatchObject({ ok: false, code: "ENT_EVALUATION_MANQUANTE" });
  });
  it("RG-ENT-06 / CT-ENT-06 : la personne évaluée ne touche ni aux notes, ni à l'évaluation globale ; elle ne commente qu'après Soumis", async () => {
    expect(await enregistrer(id, 1042, { evaluation_globale: 5 })).toMatchObject({ ok: false, code: "ENT_HORS_SECTION" });
    expect(await enregistrer(id, 1042, { competences: [{ rang: 1, note: 5 }] })).toMatchObject({ ok: false, code: "ENT_HORS_SECTION" });
    expect(await enregistrer(id, 1042, { objectifs: [] })).toMatchObject({ ok: false, code: "ENT_HORS_SECTION" });
    expect(await enregistrer(id, 1042, { bilan_evalue: "Mon bilan", souhait_mobilite: "Oui" })).toMatchObject({ ok: true });
    expect(await enregistrer(id, 1042, { commentaire_evalue: "trop tôt" })).toMatchObject({ ok: false, code: "ENT_COMMENTAIRE_TROP_TOT" });
    expect(await enregistrer(id, 1046, { bilan_evalue: "pas le mien" })).toMatchObject({ ok: false, code: "ENT_HORS_SECTION" });
    expect(await enregistrer(id, 1094, { bilan_evaluateur: "tiers" })).toMatchObject({ ok: false, code: "ENT_INTERDIT" });
  });
  it("RG-ENT-08/09 : 40/30/30 soumis ; CT-ENT-09 : 1094 (non évaluateur) ne peut ni soumettre ni finaliser", async () => {
    await enregistrer(id, 1046, { objectifs: OBJ([40, 30, 30]) });
    expect(await soumettre(id, 1094)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await soumettre(id, 1042)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
    expect(await soumettre(id, 1046)).toMatchObject({ ok: true });
    expect((await q("select statut from entretiens where id=$1", [id]))[0].statut).toBe("soumis");
    expect(await finaliser(id, 1094)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUATEUR" });
  });
  it("RG-ENT-05 / CT-ENT-16 : pas de retour en arrière ; l'évaluateur ne modifie plus ses évaluations après Soumis ; l'évalué non plus", async () => {
    expect(await enregistrer(id, 1046, { evaluation_globale: 5 })).toMatchObject({ ok: false, code: "ENT_FIGE" });
    expect(await enregistrer(id, 1042, { evaluation_globale: 5 })).toMatchObject({ ok: false });
    expect(await erreur("update entretiens set statut='en_cours' where id=$1", [id])).toMatch(/Transition/);
    expect(await erreur("update entretiens set evaluation_globale=5 where id=$1", [id])).toMatch(/figées/);
  });
  it("RG-ENT-09 / CT-ENT-16 : « Finalisé » avant « Vu et pris connaissance » refusé ; seule la personne évaluée prend connaissance", async () => {
    expect(await finaliser(id, 1046)).toMatchObject({ ok: false, code: "ENT_PRISE_CONNAISSANCE_REQUISE" });
    expect(await vu(id, 1046)).toMatchObject({ ok: false, code: "ENT_PAS_EVALUE" });
    expect(await enregistrer(id, 1042, { commentaire_evalue: "Merci pour cet échange", accord_evalue: "accord" })).toMatchObject({ ok: true });
    expect(await vu(id, 1042)).toMatchObject({ ok: true });
    expect(await vu(id, 1042)).toMatchObject({ ok: false, code: "ENT_DEJA_VU" });
    expect(await enregistrer(id, 1042, { commentaire_evalue: "après" })).toMatchObject({ ok: false, code: "ENT_FIGE" });
  });
  it("RG-ENT-09/10 : après les deux validations l'entretien est Signé avec les deux dates ; CT-ENT-07/08/18 : plus rien ne se modifie, même en direct", async () => {
    expect(await finaliser(id, 1046)).toMatchObject({ ok: true });
    const e = (await q("select statut, vu_le is not null vu, finalise_le is not null fin, finalise_le >= vu_le ok from entretiens where id=$1", [id]))[0];
    expect(e).toMatchObject({ statut: "signe", vu: true, fin: true, ok: true });
    for (const auteur of [1046, 1042, 1091, 1094]) {
      expect((await enregistrer(id, auteur, { bilan_evaluateur: "x" })).ok).toBe(false);
    }
    expect(await erreur("update entretien_objectifs set poids=10 where entretien_id=$1 and rang=1", [id])).toMatch(/figé/);
    expect(await erreur("update entretien_objectifs set intitule='autre' where entretien_id=$1 and rang=1", [id])).toMatch(/figé/);
    expect(await erreur("update entretien_competences set note=1 where entretien_id=$1 and rang=1", [id])).toMatch(/figé/);
    expect(await erreur("delete from entretien_objectifs where entretien_id=$1", [id])).toMatch(/figé/);
    expect(await erreur("update entretiens set bilan_evalue='x' where id=$1", [id])).toMatch(/figé/);
    expect(await erreur("delete from entretiens where id=$1", [id])).toMatch(/Suppression interdite/);
  });
  it("CHECK base : un entretien ne peut pas être Signé sans les deux validations, ni évalué par lui-même", async () => {
    const autre = await entretien(c2027, 1055);
    expect(await erreur("update entretiens set statut='signe', soumis_le=now(), finalise_le=now() where id=$1", [autre])).not.toBeNull();
    expect(await erreur("update entretiens set id_evaluateur = id_evalue where id=$1", [autre])).not.toBeNull();
    expect(await erreur("update entretiens set statut='soumis', soumis_le=now() where id=$1", [autre])).not.toBeNull(); // brouillon -> soumis
  });
  it("RG-ENT-08 : le trigger refuse aussi une soumission en direct dont la somme des poids n'est pas 100 %", async () => {
    const x = await entretien(c2027, 1057);
    await enregistrer(x, 1043, { objectifs: OBJ([33, 33, 33]), evaluation_globale: 3, competences: [1, 2, 3].map((rang) => ({ rang, note: 3 })) });
    expect(await erreur("update entretiens set statut='soumis', soumis_le=now() where id=$1", [x])).toMatch(/ENT_SOMME_POIDS/);
  });
  it("RG-ENT-10 : on ne passe pas de Soumis à Signé sans « Vu » (contrainte)", async () => {
    const x = await entretien(c2027, 1060);
    await remplir(x, 1043);
    await soumettre(x, 1043);
    expect(await erreur("update entretiens set statut='signe', finalise_le=now() where id=$1", [x])).not.toBeNull();
  });
});

describe("Objectifs en cours d'année (RG-ENT-15, C1)", () => {
  let id: string;
  let obj: string;
  beforeAll(async () => {
    id = await entretien(c2027, 1042);
    obj = (await q("select id from entretien_objectifs where entretien_id=$1 and rang=1", [id]))[0].id as string;
  });
  const maj = (auteur: number, statut = "en_cours", commentaire: string | null = "Démarré") =>
    fn("select ent_maj_objectif($1,$2,$3,$4,$5) as r", [obj, statut, commentaire, auteur, NOM(auteur)]);
  it("RG-ENT-15 : par défaut Non démarré ; la personne évaluée passe l'objectif En cours, la mise à jour est historisée", async () => {
    expect((await q("select statut_suivi from entretien_objectifs where id=$1", [obj]))[0].statut_suivi).toBe("non_demarre");
    expect(await maj(1042)).toMatchObject({ ok: true });
    const h = (await q("select auteur_id, ancien_statut, nouveau_statut from historique_objectifs where objectif_id=$1", [obj]))[0];
    expect(h).toMatchObject({ auteur_id: 1042, ancien_statut: "non_demarre", nouveau_statut: "en_cours" });
    expect((await q("select maj_le is not null m from entretien_objectifs where id=$1", [obj]))[0].m).toBe(true);
  });
  it("C1 / CT-ENT-17 : un autre manager de la ligne (1094, 1043) ou le RH (1091) ne change pas l'objectif ; l'évaluateur (1046) oui", async () => {
    for (const a of [1094, 1043, 1091, 1047]) expect(await maj(a, "atteint")).toMatchObject({ ok: false, code: "ENT_INTERDIT" });
    expect(await maj(1046, "atteint", null)).toMatchObject({ ok: true });
    expect(Number((await q("select count(*) n from historique_objectifs where objectif_id=$1", [obj]))[0].n)).toBe(2);
  });
  it("RG-ENT-15 : statut inconnu refusé ; l'historique est non modifiable", async () => {
    expect(await maj(1042, "terminé")).toMatchObject({ ok: false, code: "ENT_STATUT_OBJECTIF" });
    expect(await erreur("update historique_objectifs set nouveau_statut='x'")).not.toBeNull();
    expect(await erreur("delete from historique_objectifs")).not.toBeNull();
  });
  it("RG-ENT-15 : l'intitulé, l'échéance et le poids restent figés ; un nouvel entretien annuel Signé clôt les anciens objectifs", async () => {
    expect(await erreur("update entretien_objectifs set poids=5 where id=$1", [obj])).toMatch(/figé/);
    const c = await campagne("Annuel 2028", { date_debut: "2028-01-03", date_cloture: "2028-03-31" });
    const n = await entretien(c, 1042);
    await signer(n, 1042, 1046, 4);
    expect(await maj(1042, "atteint")).toMatchObject({ ok: false, code: "ENT_OBJECTIF_CLOS" });
  });
  it("RG-ENT-16 : l'entretien de mi-année signé n'a aucun effet sur les objectifs suivis", async () => {
    const c = await campagne("Mi-année 2028", { type_campagne: "mi_annee", date_debut: "2028-06-01", date_cloture: "2028-07-31", population_valeur: "VENTES" });
    const n = await entretien(c, 1045);
    await signer(n, 1045, 1046, 5);
    const o2 = (await q("select id from entretien_objectifs where entretien_id=$1 and rang=1", [n]))[0].id as string;
    expect(await fn("select ent_maj_objectif($1,'en_cours',null,1045,'x') as r", [o2])).toMatchObject({ ok: false, code: "ENT_OBJECTIF_CLOS" });
  });
});

describe("Potentiel (RG-ENT-18, C2, C4)", () => {
  const pot = (collab: number, v: number, auteur = 1095) => fn("select ent_saisir_potentiel($1,$2,$3,$4) as r", [collab, v, auteur, NOM(auteur)]);
  it("RG-ENT-18 : le RH saisit 1 à 3 ; 0 et 4 refusés ; la valeur est tracée (ancienne, nouvelle) sans autre texte", async () => {
    expect(await pot(1052, 3)).toMatchObject({ ok: true });
    expect(await pot(1052, 2)).toMatchObject({ ok: true });
    expect(await pot(1052, 0)).toMatchObject({ ok: false, code: "ENT_POTENTIEL_BORNES" });
    expect(await pot(1052, 4)).toMatchObject({ ok: false, code: "ENT_POTENTIEL_BORNES" });
    const j = await q("select ancienne_valeur a, nouvelle_valeur n, auteur_id from journal_entretiens where evenement='potentiel_saisi' order by id");
    expect(j).toEqual([{ a: null, n: "3", auteur_id: 1095 }, { a: "3", n: "2", auteur_id: 1095 }]);
    expect((await q("select valeur from potentiels where id_collaborateur=1052"))[0].valeur).toBe(2);
  });
  it("CT-ENT-11/12 / C2 : un manager ne saisit pas le potentiel ; un RH ne saisit pas le sien", async () => {
    expect(await pot(1042, 3, 1046)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await pot(1042, 3, 1042)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await pot(1095, 3, 1095)).toMatchObject({ ok: false, code: "ENT_PROPRE_POTENTIEL" });
  });
});

describe("Évaluateur recalculé, départ, journal (RG-ENT-14, C4)", () => {
  it("RG-ENT-14 : un changement de manager recalcule l'évaluateur des entretiens non signés seulement", async () => {
    const c = await campagne("Sync 2029", { date_debut: "2029-01-02", date_cloture: "2029-03-31" });
    const signe = await entretien(c2027, 1042);
    const nonSigne = await entretien(c, 1047);
    await db.query("update collaborateurs set id_manager = 1044 where id_collaborateur in (1047, 1042)");
    const nv = await evaluateurs(db);
    const r = await fn("select ent_synchroniser($1::jsonb, 1091, 'RH') as r", [JSON.stringify(nv)]);
    expect(r.ok).toBe(true);
    expect((await q("select id_evaluateur from entretiens where id=$1", [nonSigne]))[0].id_evaluateur).toBe(1044);
    expect((await q("select id_evaluateur from entretiens where id=$1", [signe]))[0].id_evaluateur).toBe(1046);
    expect((await q("select ancien, nouveau from changements_evaluateur where entretien_id=$1", [nonSigne]))[0]).toMatchObject({ ancien: 1046, nouveau: 1044 });
    expect(Number((await q("select count(*) n from journal_entretiens where evenement='evaluateur_recalcule'"))[0].n)).toBeGreaterThan(0);
  });
  it("RG-ENT-14 : l'évalué devenu inactif passe en « Non réalisé — départ » et sort du pourcentage ; il n'est plus modifiable", async () => {
    const c = await campagne("Départ 2030", { date_debut: "2030-01-02", date_cloture: "2030-03-31" });
    const id = await entretien(c, 1055);
    await enregistrer(id, 1043, { bilan_evaluateur: "En cours" });
    await db.query("update collaborateurs set date_fin_contrat = '2024-01-31' where id_collaborateur = 1055");
    await fn("select ent_synchroniser($1::jsonb, 1091, 'RH') as r", [JSON.stringify(await evaluateurs(db))]);
    expect((await q("select statut from entretiens where id=$1", [id]))[0].statut).toBe("non_realise_depart");
    expect(await enregistrer(id, 1043, { bilan_evaluateur: "x" })).toMatchObject({ ok: false, code: "ENT_NON_REALISE" });
  });
  it("CT-ENT-20 / C4 : le journal trace lancement, soumission, vu, finalisation sans aucun texte libre ni note détaillée", async () => {
    const ev = (await q("select evenement from journal_entretiens")).map((r) => r.evenement);
    for (const e of ["campagne_creee", "campagne_lancee", "soumis", "vu", "finalise", "objectif_maj", "potentiel_saisi", "entretien_enregistre"]) expect(ev).toContain(e);
    const tout = JSON.stringify(await q("select * from journal_entretiens"));
    for (const secret of ["Très bonne année", "Mon bilan", "Merci pour cet échange", "Démarré", "Bilan"]) expect(tout).not.toContain(secret);
    expect(await erreur("update journal_entretiens set detail='x'")).not.toBeNull();
    expect(await erreur("delete from journal_entretiens")).not.toBeNull();
    const s = (await q("select auteur_id, entretien_id is not null e, cree_le is not null d from journal_entretiens where evenement='finalise'"))[0];
    expect(s).toMatchObject({ auteur_id: 1046, e: true, d: true });
  });
});

describe("Règles d'accès en base (RLS) : défense en profondeur", () => {
  const en = async (id: number | null, sql: string) => {
    await db.exec(id === null ? "set role anon" : `set role authenticated; select set_config('test.uid', '${uid(id)}', false)`);
    try { return (await db.query(sql)).rows as Record<string, unknown>[]; } catch (e) { return (e as Error).message; } finally { await db.exec("reset role"); }
  };
  const nb = async (id: number | null, t: string) => { const r = await en(id, `select count(*)::int n from public.${t}`); return typeof r === "string" ? -1 : Number(r[0].n); };
  it("le RH lit tout ; l'évaluateur ne lit que ses entretiens ; la personne évaluée et un tiers ne lisent rien en direct ; anon rien", async () => {
    expect(await nb(1091, "entretiens")).toBeGreaterThan(13);
    expect(await nb(1046, "entretiens")).toBe(Number((await q("select count(*) n from entretiens where id_evaluateur=1046"))[0].n));
    expect(await nb(1042, "entretiens")).toBe(0);
    expect(await nb(1042, "entretien_objectifs")).toBe(0);
    expect(await nb(1043, "journal_entretiens")).toBe(0);
    expect(await nb(null, "entretiens")).toBe(-1);
  });
  it("potentiel : lisible du RH seulement et jamais son propre (C2) ; aucune écriture directe ; aucune fonction appelable", async () => {
    await fn("select ent_saisir_potentiel(1091, 2, 1095, 'x') as r");
    expect(await nb(1046, "potentiels")).toBe(0);
    expect(await nb(1042, "potentiels")).toBe(0);
    const autresQue1095 = Number((await q("select count(*) n from public.potentiels where id_collaborateur <> 1095"))[0].n);
    expect(autresQue1095).toBeGreaterThan(0);
    expect(await nb(1095, "potentiels")).toBe(autresQue1095);      // C2 : 1095 lit tout sauf sa propre ligne
    const vus = (await en(1091, "select id_collaborateur from public.potentiels")) as { id_collaborateur: number }[];
    expect(vus.map((v) => v.id_collaborateur)).not.toContain(1091);
    expect(vus.map((v) => v.id_collaborateur)).toContain(1052);
    expect(typeof (await en(1091, "insert into public.potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle) values (1042, 3, 1091, 'x')"))).toBe("string");
    expect(typeof (await en(1046, "select public.ent_saisir_potentiel(1042, 3, 1046, 'x')"))).toBe("string");
    expect(typeof (await en(1091, "select public.ent_lancer_campagne(null, '{}'::jsonb, 1091, 'x')"))).toBe("string");
  });
});

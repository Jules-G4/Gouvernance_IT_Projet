/**
 * Module C, base de données (PGlite, vraies migrations) : modifier, supprimer, annuler une campagne, potentiel en lot, relance en masse.
 * RG-ENT-21 à 24, corrections de l'avis RGPD (CT-ENT-26 à 38, 41), décisions D-097 et D-098.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const erreur = async (sql: string, p: unknown[] = []) => { try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; } };
let ev: Record<string, number>;
const J = "2027-02-10";

const creer = (nom: string, o: Record<string, unknown> = {}, auteur = 1091) =>
  fn("select ent_creer_campagne($1::jsonb, $2, 'RH') as r", [JSON.stringify({ nom, type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "VENTES", ...o }), auteur]);
const lancer = (id: string) => fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [id, JSON.stringify(ev)]);
const campagneLancee = async (nom: string, o: Record<string, unknown> = {}) => { const c = await creer(nom, o); await lancer(c.id as string); return c.id as string; };
const modifier = (id: string, v: Record<string, unknown>, auteur = 1091, jour = J) => fn("select ent_modifier_campagne($1, $2::jsonb, $3::date, $4, 'RH') as r", [id, JSON.stringify(v), jour, auteur]);
const compter = async (id: string) => (await fn("select ent_compter_campagne($1) as r", [id])) as { total: number; commences: number; signes: number };
const supprimer = async (id: string, conf?: Record<string, unknown>, auteur = 1091) => fn("select ent_supprimer_campagne($1, $2::jsonb, $3, 'RH') as r", [id, JSON.stringify(conf ?? (await compter(id))), auteur]);
const annuler = async (id: string, motif = "reorganisation", compl: string | null = null, conf?: Record<string, unknown>, auteur = 1091) =>
  fn("select ent_annuler_campagne($1, $2, $3, $4::jsonb, $5, 'RH') as r", [id, motif, compl, JSON.stringify(conf ?? (await compter(id))), auteur]);
const entretien = async (camp: string, evalue: number) => (await q("select id from entretiens where campagne_id=$1 and id_evalue=$2", [camp, evalue]))[0]?.id as string;
const commencer = (id: string, evaluateur: number) => fn("select ent_enregistrer($1, $2, 'E', $3::jsonb) as r", [id, evaluateur, JSON.stringify({ bilan_evaluateur: "Bilan" })]);
const OBJ = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));
async function signer(id: string, evalue: number, evaluateur: number) {
  const comps = (await q("select rang from entretien_competences where entretien_id=$1 order by rang", [id])).map((c) => ({ rang: c.rang, note: 4, commentaire: "ok" }));
  await fn("select ent_enregistrer($1, $2, 'E', $3::jsonb) as r", [id, evaluateur, JSON.stringify({ bilan_evaluateur: "B", competences: comps, objectifs: OBJ, evaluation_globale: 4 })]);
  await fn("select ent_soumettre($1, $2, 'E') as r", [id, evaluateur]);
  await fn("select ent_prendre_connaissance($1, $2, 'E') as r", [id, evalue]);
  expect((await fn("select ent_finaliser($1, $2, 'E') as r", [id, evaluateur])).ok).toBe(true);
}

beforeAll(async () => { db = await baseEntretiens(true); ev = await evaluateurs(db); }, 60000);
afterAll(async () => { await db.close(); });

describe("Modifier une campagne (RG-ENT-21, CT-ENT-26, 29)", () => {
  it("Brouillon : tout se modifie ; chaque changement est tracé avec ancienne et nouvelle valeur", async () => {
    const id = (await creer("Brouillon A")).id as string;
    const r = await modifier(id, { nom: "Brouillon B", type_campagne: "parcours", date_debut: "2027-02-01", date_cloture: "2027-04-30", population_type: "tous", population_valeur: null });
    expect(r).toMatchObject({ ok: true, modifications: 5 });
    const c = (await q("select nom, type_campagne, date_cloture::text d, population_type from campagnes_entretien where id=$1", [id]))[0];
    expect(c).toMatchObject({ nom: "Brouillon B", type_campagne: "parcours", d: "2027-04-30", population_type: "tous" });
    const j = await q("select ancienne_valeur a, nouvelle_valeur n, detail from journal_entretiens where evenement='campagne_modifiee' and campagne_id=$1 order by id", [id]);
    expect(j).toContainEqual({ a: "Brouillon A", n: "Brouillon B", detail: "nom" });
  });
  it("Lancée : la clôture se repousse (15 entretiens inchangés, RG-ENT-27), le nom change ; début, type et population sont refusés", async () => {
    const id = await campagneLancee("Annuel modif");
    const avant = await q("select id, statut from entretiens where campagne_id=$1 order by id", [id]);
    expect(avant).toHaveLength(15);
    expect(await modifier(id, { date_cloture: "2027-04-30", nom: "Annuel modifié" })).toMatchObject({ ok: true, modifications: 2 });
    expect(await q("select id, statut from entretiens where campagne_id=$1 order by id", [id])).toEqual(avant);
    expect(await modifier(id, { population_type: "tous", population_valeur: null })).toMatchObject({ ok: false, code: "ENT_MODIF_INTERDITE" });
    expect(await modifier(id, { type_campagne: "mi_annee" })).toMatchObject({ ok: false, code: "ENT_MODIF_INTERDITE" });
    expect(await modifier(id, { date_debut: "2027-01-05" })).toMatchObject({ ok: false, code: "ENT_MODIF_INTERDITE" });
    expect((await q("select type_campagne, population_type, date_debut::text d from campagnes_entretien where id=$1", [id]))[0]).toMatchObject({ type_campagne: "annuel", population_type: "service", d: "2027-01-04" });
  });
  it("Contrôles de la création : nom pris, clôture avant début, clôture ramenée avant le jour d'une campagne lancée", async () => {
    const id = await campagneLancee("Annuel contrôles");
    expect(await modifier(id, { nom: "annuel modifié" })).toMatchObject({ ok: false, code: "ENT_NOM_PRIS" });
    expect(await modifier(id, { date_cloture: "2027-01-03" })).toMatchObject({ ok: false, code: "ENT_CLOTURE_AVANT_DEBUT" });
    expect(await modifier(id, { date_cloture: "2027-02-01" })).toMatchObject({ ok: false, code: "ENT_CLOTURE_PASSEE" });
    expect(await modifier(id, { nom: "  " })).toMatchObject({ ok: false, code: "ENT_NOM_VIDE" });
  });
  it("Repousser la clôture d'une campagne clôturée à une date future la rouvre", async () => {
    const id = await campagneLancee("Annuel clos", { date_cloture: "2027-01-31" });
    expect(await modifier(id, { date_cloture: "2027-06-30" })).toMatchObject({ ok: true, rouverte: true });
  });
  it("CT-ENT-26 : un MANAGER ou un collaborateur ne modifie rien (base inchangée)", async () => {
    const id = await campagneLancee("Annuel droits");
    for (const a of [1043, 1042]) expect(await modifier(id, { nom: "Piraté", date_cloture: "2027-12-31" }, a)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect((await q("select nom from campagnes_entretien where id=$1", [id]))[0].nom).toBe("Annuel droits");
  });
});

describe("Supprimer une campagne (RG-ENT-22, CT-ENT-26, 30)", () => {
  it("Aucun entretien commencé : la campagne et ses 15 entretiens disparaissent ; la suppression est tracée", async () => {
    const id = await campagneLancee("À supprimer");
    expect(await compter(id)).toEqual({ total: 15, commences: 0, signes: 0 });
    expect(await supprimer(id)).toMatchObject({ ok: true, entretiens: 15 });
    expect(await q("select id from campagnes_entretien where id=$1", [id])).toHaveLength(0);
    expect(await q("select id from entretiens where campagne_id=$1", [id])).toHaveLength(0);
    expect((await q("select nouvelle_valeur n from journal_entretiens where evenement='campagne_supprimee' and campagne_id=$1", [id]))[0].n).toBe("15");
  });
  it("Une campagne en brouillon (aucun entretien) se supprime", async () => {
    const id = (await creer("Brouillon à supprimer")).id as string;
    expect(await supprimer(id)).toMatchObject({ ok: true, entretiens: 0 });
  });
  it("Un entretien commencé : suppression refusée, rien ne disparaît", async () => {
    const id = await campagneLancee("Commencée");
    await commencer(await entretien(id, 1042), ev["1042"]);
    expect(await supprimer(id)).toMatchObject({ ok: false, code: "ENT_COMMENCE" });
    expect(Number((await q("select count(*) n from entretiens where campagne_id=$1", [id]))[0].n)).toBe(15);
  });
  it("Sans confirmation ou avec un nombre falsifié : refus ; le serveur recalcule", async () => {
    const id = await campagneLancee("Confirmation");
    expect(await supprimer(id, { total: 1, commences: 0, signes: 0 })).toMatchObject({ ok: false, code: "ENT_CONFIRMATION" });
    expect(await supprimer(id, {})).toMatchObject({ ok: false, code: "ENT_CONFIRMATION" });
    expect(await supprimer(id, { total: "abc", commences: 0, signes: 0 })).toMatchObject({ ok: false, code: "ENT_CONFIRMATION" });
    expect((await fn("select ent_supprimer_campagne($1, null, 1091, 'RH') as r", [id]))).toMatchObject({ ok: false, code: "ENT_CONFIRMATION" });
    expect(await q("select id from campagnes_entretien where id=$1", [id])).toHaveLength(1);
  });
  it("CT-ENT-26 : manager et collaborateur refusés ; la suppression directe en base reste interdite", async () => {
    const id = await campagneLancee("Droits suppression");
    for (const a of [1043, 1042]) expect(await supprimer(id, undefined, a)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await erreur("delete from entretiens where campagne_id=$1", [id])).toContain("Suppression interdite");
    expect(await erreur("delete from campagnes_entretien where id=$1", [id])).toContain("Suppression interdite");
  });
});

describe("Annuler une campagne (RG-ENT-22, CT-ENT-30 à 33)", () => {
  let id: string;
  let e1048: string;
  let e1042: string;
  let e1047: string;
  beforeAll(async () => {
    id = await campagneLancee("À annuler");
    e1048 = await entretien(id, 1048); e1042 = await entretien(id, 1042); e1047 = await entretien(id, 1047);
    await signer(e1048, 1048, ev["1048"]);
    await commencer(e1042, ev["1042"]);
  });
  it("Motif hors liste, complément de plus de 200 caractères, confirmation falsifiée : refus, rien ne change", async () => {
    expect(await annuler(id, "parce que")).toMatchObject({ ok: false, code: "ENT_MOTIF" });
    expect(await annuler(id, "autre", "x".repeat(201))).toMatchObject({ ok: false, code: "ENT_COMPLEMENT_LONG" });
    expect(await annuler(id, "autre", null, { total: 15, commences: 0, signes: 0 })).toMatchObject({ ok: false, code: "ENT_CONFIRMATION" });
    expect((await q("select statut from campagnes_entretien where id=$1", [id]))[0].statut).toBe("lancee");
  });
  it("CT-ENT-26 : manager et collaborateur refusés", async () => {
    for (const a of [1043, 1042]) expect(await annuler(id, "autre", null, undefined, a)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
  });
  it("Annulation : le Signé reste intact, le commencé et les brouillons passent « Annulé », la campagne est annulée", async () => {
    const avant = (await q("select statut, finalise_le::text f, evaluation_globale g from entretiens where id=$1", [e1048]))[0];
    expect(await annuler(id, "changement_calendrier", "Report du calendrier")).toMatchObject({ ok: true, annules: 14, signes: 1 });
    expect((await q("select statut, finalise_le::text f, evaluation_globale g from entretiens where id=$1", [e1048]))[0]).toEqual(avant);
    expect((await q("select statut, statut_avant_annulation a, bilan_evaluateur b from entretiens where id=$1", [e1042]))[0]).toEqual({ statut: "annule", a: "en_cours", b: "Bilan" });
    expect((await q("select statut, statut_avant_annulation a from entretiens where id=$1", [e1047]))[0]).toEqual({ statut: "annule", a: "brouillon" });
    expect((await q("select statut, motif_annulation m, complement_annulation c from campagnes_entretien where id=$1", [id]))[0]).toEqual({ statut: "annulee", m: "changement_calendrier", c: "Report du calendrier" });
  });
  it("Irréversible : plus de modification, de suppression, de nouvelle annulation, de lancement ; les entretiens annulés ne s'écrivent plus", async () => {
    expect(await modifier(id, { nom: "Autre" })).toMatchObject({ ok: false, code: "ENT_ANNULEE" });
    expect(await supprimer(id)).toMatchObject({ ok: false, code: "ENT_ANNULEE" });
    expect(await annuler(id)).toMatchObject({ ok: false, code: "ENT_ANNULEE" });
    expect(await lancer(id)).toMatchObject({ ok: false, code: "ENT_ANNULEE" });
    expect(await erreur("update campagnes_entretien set statut='lancee' where id=$1", [id])).toContain("annulée");
    expect(await erreur("update entretiens set statut='en_cours' where id=$1", [e1042])).toContain("figé");
    expect(await commencer(e1047, ev["1047"]).catch((e: Error) => ({ ok: false, erreur: e.message }))).toMatchObject({ ok: false });
    expect((await q("select statut from entretiens where id=$1", [e1047]))[0].statut).toBe("annule");
  });
  it("CT-ENT-33 : le journal garde le CODE du motif, jamais le complément en texte libre", async () => {
    const j = await q("select detail, nouvelle_valeur n, ancienne_valeur a from journal_entretiens where evenement='campagne_annulee' and campagne_id=$1", [id]);
    expect(j).toEqual([{ detail: "changement_calendrier", n: "14", a: null }]);
    expect(JSON.stringify(await q("select * from journal_entretiens"))).not.toContain("Report du calendrier");
  });
  it("Une campagne en brouillon ne s'annule pas (on la supprime)", async () => {
    const b = (await creer("Brouillon annulation")).id as string;
    expect(await annuler(b, "autre", null, { total: 0, commences: 0, signes: 0 })).toMatchObject({ ok: false, code: "ENT_NON_LANCEE" });
  });
  it("Un entretien annulé ne peut plus être synchronisé comme un départ", async () => {
    await fn("select ent_synchroniser($1::jsonb, 1091, 'Système') as r", [JSON.stringify(ev)]);
    expect((await q("select statut from entretiens where id=$1", [e1042]))[0].statut).toBe("annule");
  });
});

describe("Potentiel en lot (RG-ENT-23, D-098, CT-ENT-34 à 38)", () => {
  const empreinte = (s: string) => s.padEnd(64, "a").slice(0, 64);
  const jeton = async (nb: number, emp = empreinte("e"), auteur = 1091) => fn("select ent_preparer_lot($1, $2, $3) as r", [emp, nb, auteur]);
  const lot = (j: unknown, emp: string, lignes: unknown, auteur = 1091) => fn("select ent_saisir_potentiel_lot($1, $2, $3::jsonb, $4, 'RH') as r", [j, emp, JSON.stringify(lignes), auteur]);
  it("RG-ENT-23, RG-ENT-27 : 1048 (2), 1052 (3) et le freelance 1049 (2) enregistrés ; 1095 (soi), 1099 (valeur 4) et un inactif sont refusés avec leur motif", async () => {
    const inactif = (await q("select id_collaborateur i from collaborateurs where date_fin_contrat < date '2026-11-01' limit 1"))[0]?.i as number | undefined;
    const lignes: { id: number; valeur: number }[] = [{ id: 1048, valeur: 2 }, { id: 1052, valeur: 3 }, { id: 1095, valeur: 3 }, { id: 1099, valeur: 4 }, { id: 1049, valeur: 2 }];
    if (inactif) lignes.push({ id: inactif, valeur: 1 });
    const e = empreinte("lot1");
    const j = (await jeton(lignes.length, e, 1095)).jeton;
    expect(await lot(j, e, lignes, 1091)).toMatchObject({ ok: false, code: "ENT_LOT_JETON" });   // jeton d'un autre auteur
    const r2 = await lot(j, e, lignes, 1095);
    expect(r2).toMatchObject({ ok: true, enregistres: 3, inchanges: 0 });
    const refuses = Object.fromEntries((r2.refuses as { id: number; code: string }[]).map((x) => [x.id, x.code]));
    expect(refuses).toMatchObject({ 1095: "ENT_PROPRE_POTENTIEL", 1099: "ENT_POTENTIEL_BORNES" });
    expect(refuses[1049]).toBeUndefined();
    if (inactif) expect(refuses[inactif]).toBe("ENT_INACTIF");
    expect((await q("select id_collaborateur i, valeur v from potentiels order by 1")).filter((x) => [1048, 1052, 1095, 1099, 1049].includes(x.i as number))).toEqual([{ i: 1048, v: 2 }, { i: 1049, v: 2 }, { i: 1052, v: 3 }]);
  });
  it("CT-ENT-38 : la trace compte une ligne par personne (auteur, date, lot, nature) et AUCUNE valeur de potentiel", async () => {
    const e = empreinte("lot2");
    const j = (await jeton(2, e)).jeton as string;
    await lot(j, e, [{ id: 1048, valeur: 2 }, { id: 1052, valeur: 1 }]);              // 1048 inchangé, 1052 modifié
    const t = await q("select auteur_id a, detail, nouvelle_valeur n, ancienne_valeur av from journal_entretiens where evenement='potentiel_lot' and lot_id=$1 order by detail", [j]);
    expect(t).toEqual([{ a: 1091, detail: "collaborateur 1048", n: "inchange", av: null }, { a: 1091, detail: "collaborateur 1052", n: "modifie", av: null }]);
  });
  it("CT-ENT-37 : le même lot rejoué (double clic) ne crée pas de seconde série de saisies", async () => {
    const e = empreinte("lot3");
    const j = (await jeton(1, e)).jeton as string;
    expect(await lot(j, e, [{ id: 1055, valeur: 2 }])).toMatchObject({ ok: true, enregistres: 1 });
    expect(await lot(j, e, [{ id: 1055, valeur: 3 }])).toMatchObject({ ok: false, code: "ENT_LOT_REJOUE" });
    expect((await q("select valeur v from potentiels where id_collaborateur=1055"))[0].v).toBe(2);
    expect(Number((await q("select count(*) n from journal_entretiens where evenement='potentiel_lot' and lot_id=$1", [j]))[0].n)).toBe(1);
  });
  it("CT-ENT-36 : un lot qui diffère du récapitulatif confirmé (empreinte) est refusé et le jeton reste utilisable", async () => {
    const j = (await jeton(1, empreinte("lot4"))).jeton as string;
    expect(await lot(j, empreinte("autre"), [{ id: 1057, valeur: 3 }])).toMatchObject({ ok: false, code: "ENT_LOT_JETON" });
    expect(await lot(j, empreinte("lot4"), [{ id: 1057, valeur: 3 }])).toMatchObject({ ok: true, enregistres: 1 });
  });
  it("CT-ENT-34 : 51 lignes, lot vide, jeton inconnu : refusés en entier, aucune valeur ne change ; 1043 et 1042 refusés", async () => {
    const avant = await q("select count(*) n from potentiels");
    expect(await jeton(51)).toMatchObject({ ok: false, code: "ENT_LOT_TAILLE" });
    const j = (await jeton(1, empreinte("lot5"))).jeton as string;
    const trop = Array.from({ length: 51 }, (_, i) => ({ id: 1040 + i, valeur: 2 }));
    expect(await lot(j, empreinte("lot5"), trop)).toMatchObject({ ok: false, code: "ENT_LOT_TAILLE" });
    expect(await lot(j, empreinte("lot5"), [])).toMatchObject({ ok: false, code: "ENT_LOT_TAILLE" });
    expect(await lot("00000000-0000-4000-8000-000000000000", empreinte("lot5"), [{ id: 1055, valeur: 1 }])).toMatchObject({ ok: false, code: "ENT_LOT_JETON" });
    for (const a of [1043, 1042]) {
      expect(await jeton(1, empreinte("x"), a)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
      expect(await lot(j, empreinte("lot5"), [{ id: 1055, valeur: 1 }], a)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    }
    expect(await q("select count(*) n from potentiels")).toEqual(avant);
  });
  it("Un jeton expiré est refusé ; une personne en double dans le lot est refusée à la seconde occurrence", async () => {
    const e = empreinte("lot6");
    const j = (await jeton(2, e)).jeton as string;
    await db.query("update lots_potentiel set expire_le = now() - interval '1 minute' where jeton=$1", [j]);
    expect(await lot(j, e, [{ id: 1056, valeur: 2 }])).toMatchObject({ ok: false, code: "ENT_LOT_EXPIRE" });
    const e2 = empreinte("lot7");
    const j2 = (await jeton(2, e2)).jeton;
    const r = await lot(j2, e2, [{ id: 1056, valeur: 2 }, { id: 1056, valeur: 3 }]);
    expect(r).toMatchObject({ ok: true, enregistres: 1, refuses: [{ id: 1056, code: "ENT_LOT_DOUBLON" }] });
  });
  it("Le journal du lot d'un RH n'est pas lisible par lui sur lui-même (C2) ; aucune lecture directe de la table des jetons", async () => {
    const pol = (await q("select qual from pg_policies where tablename='journal_entretiens' and policyname='journal_entretiens_lecture_rh'"))[0].qual as string;
    expect(pol).toContain("potentiel_lot");
    expect(await q("select policyname from pg_policies where tablename='lots_potentiel'")).toHaveLength(0);
  });
});

describe("Relance en masse des évaluateurs (RG-ENT-24, CT-ENT-41)", () => {
  const relancer = (id: string, jour: string, auteur = 1091) => fn("select ent_relancer_evaluateurs($1, $2::date, $3, 'RH') as r", [id, jour, auteur]);
  it("Une relance par évaluateur en retard (avec son nombre), jamais une seconde le même jour ; le lendemain, une nouvelle", async () => {
    const id = await campagneLancee("Annuel relance", { date_cloture: "2027-03-31" });
    expect(await relancer(id, "2027-03-31")).toMatchObject({ ok: false, code: "ENT_PAS_EN_RETARD" });
    const r = await relancer(id, "2027-04-01");
    expect(r).toMatchObject({ ok: true, deja: 0 });
    const lignes = await q("select id_evaluateur e, nombre n from relances_evaluateurs where campagne_id=$1 and jour=date '2027-04-01' order by 1", [id]);
    const attendu = await q("select id_evaluateur e, count(*)::int n from entretiens where campagne_id=$1 group by 1 order by 1", [id]);
    expect(lignes).toEqual(attendu);
    expect(r.envoyees).toBe(attendu.length);
    expect(await relancer(id, "2027-04-01")).toMatchObject({ ok: true, envoyees: 0, deja: attendu.length });
    expect(await relancer(id, "2027-04-02")).toMatchObject({ ok: true, envoyees: attendu.length });
  });
  it("Les entretiens Signés ou annulés ne comptent pas ; une campagne annulée ne se relance pas", async () => {
    const id = await campagneLancee("Annuel relance 2");
    const e = await entretien(id, 1042);
    await signer(e, 1042, ev["1042"]);
    const r = await relancer(id, "2027-04-01");
    const n = Number((await q("select nombre n from relances_evaluateurs where campagne_id=$1 and id_evaluateur=$2", [id, ev["1042"]]))[0].n);
    expect(r.ok).toBe(true);
    expect(n).toBe(Number((await q("select count(*) n from entretiens where campagne_id=$1 and id_evaluateur=$2 and statut<>'signe'", [id, ev["1042"]]))[0].n));
    await annuler(id);
    expect(await relancer(id, "2027-04-05")).toMatchObject({ ok: false, code: "ENT_RELANCE_IMPOSSIBLE" });
  });
  it("CT-ENT-41 : un manager ou un collaborateur ne relance pas", async () => {
    const id = await campagneLancee("Annuel relance 3");
    for (const a of [1043, 1042]) expect(await relancer(id, "2027-04-01", a)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await q("select id from relances_evaluateurs where campagne_id=$1", [id])).toHaveLength(0);
  });
  it("La suppression d'une campagne sans entretien commencé emporte ses relances éventuelles", async () => {
    const id = await campagneLancee("Annuel relance 4");
    await relancer(id, "2027-04-01");
    expect(await supprimer(id)).toMatchObject({ ok: true });
    expect(await q("select id from relances_evaluateurs where campagne_id=$1", [id])).toHaveLength(0);
  });
});

describe("Droits de lecture directe (RLS) des nouvelles tables", () => {
  it("Les fonctions sont réservées à la clé de service ; la table des jetons n'a aucune politique de lecture", async () => {
    const f = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n, has_function_privilege('service_role', p.oid, 'execute') s
      from pg_proc p where p.proname in ('ent_modifier_campagne','ent_supprimer_campagne','ent_annuler_campagne','ent_preparer_lot','ent_saisir_potentiel_lot','ent_relancer_evaluateurs','ent_compter_campagne')`);
    expect(f).toHaveLength(7);
    for (const x of f) expect(x).toMatchObject({ a: false, n: false, s: true });
    const rls = await q("select relname, relrowsecurity r from pg_class where relname in ('lots_potentiel','relances_evaluateurs')");
    expect(rls.every((x) => x.r === true)).toBe(true);
  });
});

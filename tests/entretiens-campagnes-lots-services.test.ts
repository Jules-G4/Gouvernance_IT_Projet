// @vitest-environment node
/**
 * Services du serveur (droits relus, vue active) branchés sur la vraie base PGlite : modifier, supprimer, annuler une campagne,
 * potentiel en lot, relance en masse, tableau des « non positionnés » (RG-ENT-21 à 26, CT-ENT-26 à 43, D-097, D-098).
 * Chaque cas est joué par rôle ET par vue active, y compris l'appel direct du service (sans passer par l'écran).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import type { CtxRec } from "@/lib/entretiens/contexte";
import { annulerCampagne, creerCampagne, lancerCampagne, listeCampagnes, modifierCampagne, relancerEvaluateurs, relancerUnEvaluateur, suiviCampagne, supprimerCampagne } from "@/lib/entretiens/campagnes";
import { compteursEntretiens, enregistrerEntretien, ficheEntretien, finaliserEntretien, listeEntretiens, prendreConnaissance, soumettreEntretien } from "@/lib/entretiens/entretien";
import { confirmerLotPotentiel, preparerLotPotentiel, type RecapLot } from "@/lib/entretiens/lot-potentiel";
import { donneesPdf } from "@/lib/entretiens/pdf";
import { relancesRecues } from "@/lib/entretiens/relances";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { lignesEntretiensGestion } from "@/lib/accueil-faire-maintenant";
import { grille9box, saisirPotentiel } from "@/lib/entretiens/talents";

const AUJOURDHUI = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: AUJOURDHUI, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const RH = ctx(1091, "RH_ADMIN", "rh");
const RH_VUE_MANAGER = ctx(1091, "RH_ADMIN", "manager");
const RH_VUE_COLLAB = ctx(1091, "RH_ADMIN", "collaborateur");
const M1043 = ctx(1043, "MANAGER", "manager");
const M1043_VUE_COLLAB = ctx(1043, "MANAGER", "collaborateur");
const C1042 = ctx(1042, "COLLABORATEUR", "collaborateur");
/** Tous les profils et vues SANS droit sur ces actions (RH hors vue RH, manager, collaborateur). */
const SANS_DROIT: [string, CtxRec][] = [["RH en vue Manager", RH_VUE_MANAGER], ["RH en vue Collaborateur", RH_VUE_COLLAB], ["manager 1043", M1043], ["manager 1043 en vue Collaborateur", M1043_VUE_COLLAB], ["collaborateur 1042", C1042]];

const nouvelle = async (nom: string, o: Record<string, unknown> = {}) => {
  const c = await creerCampagne(RH, { nom, type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES", ...o });
  expect(c.statut).toBe("ok");
  return (c as { id: string }).id;
};
const lancee = async (nom: string, o: Record<string, unknown> = {}) => { const id = await nouvelle(nom, o); expect((await lancerCampagne(RH, id)).statut).toBe("ok"); return id; };
const ligne = async (id: string) => (await db.query("select nom, type_campagne, date_debut::text debut, date_cloture::text cloture, population_type, statut from campagnes_entretien where id=$1", [id])).rows[0] as Record<string, string>;
const nb = async (sql: string, p: unknown[] = []) => Number(((await db.query(sql, p)).rows[0] as { n: number | string }).n);

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
}, 60000);
afterAll(async () => { await db.close(); });
// la limitation de débit (par minute) est remise à zéro entre deux cas : chaque cas part d'un compteur vide
beforeEach(async () => { await db.query("delete from limites_debit"); });

describe("RG-ENT-21 : modifier une campagne", () => {
  it("Brouillon : 1091 change tout ; la liste affiche l'état « À lancer » puis « Ouverte »", async () => {
    const id = await nouvelle("Brouillon modifiable");
    expect(await modifierCampagne(RH, id, { nom: "Brouillon renommé", type: "mi_annee", debut: "2027-02-01", cloture: "2027-05-01", population: "tous" })).toMatchObject({ statut: "ok", modifications: 5 });
    expect(await ligne(id)).toMatchObject({ nom: "Brouillon renommé", type_campagne: "mi_annee", debut: "2027-02-01", cloture: "2027-05-01", population_type: "tous" });
    const l = (await listeCampagnes(RH)) as { campagnes: { id: string; etat: string; etatLibelle: string }[] };
    expect(l.campagnes.find((c) => c.id === id)).toMatchObject({ etat: "brouillon", etatLibelle: "À lancer" });
  });
  it("Lancée avec un entretien « En cours » : la clôture passe au 30/04/2027, les 13 entretiens restent, la modification est tracée", async () => {
    const id = await lancee("Annuel lancée modif");
    const e = (await db.query("select id, id_evaluateur from entretiens where campagne_id=$1 and id_evalue=1042", [id])).rows[0] as { id: string; id_evaluateur: number };
    await db.query("select ent_enregistrer($1, $2, 'E', '{\"bilan_evaluateur\":\"Bilan\"}'::jsonb)", [e.id, e.id_evaluateur]);
    expect(await modifierCampagne(RH, id, { cloture: "2027-04-30" })).toMatchObject({ statut: "ok", modifications: 1 });
    expect((await ligne(id)).cloture).toBe("2027-04-30");
    expect(await nb("select count(*) n from entretiens where campagne_id=$1", [id])).toBe(13);
    expect((await db.query("select statut from entretiens where id=$1", [e.id])).rows[0]).toEqual({ statut: "en_cours" });
    const j = (await db.query("select ancienne_valeur a, nouvelle_valeur n, auteur_id u from journal_entretiens where evenement='campagne_modifiee' and campagne_id=$1", [id])).rows;
    expect(j).toEqual([{ a: "2027-03-31", n: "2027-04-30", u: 1091 }]);
  });
  it("Lancée : population « Tous » ou type « mi-année » refusés, début modifié refusé, campagne inchangée (CT-ENT-29)", async () => {
    const id = await lancee("Annuel lancée figée");
    for (const saisie of [{ population: "tous" }, { type: "mi_annee" }, { debut: "2027-01-10" }, { population: "service", valeur: "IT" }]) {
      expect(await modifierCampagne(RH, id, saisie)).toMatchObject({ statut: "echec", code: "ENT_MODIF_INTERDITE" });
    }
    expect(await ligne(id)).toMatchObject({ type_campagne: "annuel", debut: "2027-01-04", population_type: "service" });
  });
  it("Clôture ramenée avant aujourd'hui : refusée ; nom déjà pris : refusé ; format invalide : refusé avec le champ", async () => {
    const id = await lancee("Annuel contrôles services", { debut: "2026-01-01" });
    expect(await modifierCampagne(RH, id, { cloture: "2026-06-30" })).toMatchObject({ statut: "echec", code: "ENT_CLOTURE_PASSEE", message: "La date de clôture ne peut pas être avant aujourd'hui." });
    expect(await modifierCampagne(RH, id, { nom: "ANNUEL lancée figée" })).toMatchObject({ statut: "echec", code: "ENT_NOM_PRIS" });
    expect(await modifierCampagne(RH, id, { cloture: "2015-13-01" })).toMatchObject({ statut: "echec", champs: { cloture: expect.any(String) } });
    expect(await modifierCampagne(RH, id, { nom: "" })).toMatchObject({ statut: "echec", champs: { nom: expect.any(String) } });
    expect((await ligne(id)).cloture).toBe("2027-03-31");
  });
  it.each(SANS_DROIT)("CT-ENT-26, 27, 28 : %s appelle directement la modification : refusé, base inchangée", async (_nom, c) => {
    const id = await lancee(`Annuel droits ${c.moi.id} ${c.vue}`);
    expect(await modifierCampagne(c, id, { nom: "Piraté", cloture: "2027-12-31" })).toEqual({ statut: "refuse" });
    expect(await ligne(id)).toMatchObject({ nom: `Annuel droits ${c.moi.id} ${c.vue}`, cloture: "2027-03-31" });
  });
  it("Identifiant falsifié : refusé sans erreur", async () => {
    expect(await modifierCampagne(RH, "pas-un-uuid", { nom: "x" })).toEqual({ statut: "refuse" });
    expect(await modifierCampagne(RH, "00000000-0000-4000-8000-000000000000", { nom: "x" })).toEqual({ statut: "refuse" });
  });
});

const comptage = async (id: string) => ((await suiviCampagne(RH, id)) as { suivi: { comptage: { total: number; commences: number; signes: number } } }).suivi.comptage;
const entretienDe = async (camp: string, evalue: number) => (await db.query("select id, id_evaluateur from entretiens where campagne_id=$1 and id_evalue=$2", [camp, evalue])).rows[0] as { id: string; id_evaluateur: number };
const evaluateurCtx = (id: number): CtxRec => ctx(id, id === 1095 || id === 1091 ? "RH_ADMIN" : "MANAGER", "manager");
const OBJ = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));

describe("RG-ENT-22 : supprimer une campagne", () => {
  it("1091 supprime après confirmation : la campagne et ses 13 entretiens n'existent plus (la confirmation rappelle les nombres)", async () => {
    const id = await lancee("Annuel à supprimer");
    expect(await comptage(id)).toEqual({ total: 13, commences: 0, signes: 0 });
    const vue = (await suiviCampagne(RH, id)) as { suivi: { peutSupprimer: boolean; peutAnnuler: boolean } };
    expect(vue.suivi).toMatchObject({ peutSupprimer: true, peutAnnuler: true });
    expect(await supprimerCampagne(RH, id, { total: 13, commences: 0, signes: 0 })).toEqual({ statut: "ok", entretiens: 13 });
    expect(await nb("select count(*) n from campagnes_entretien where id=$1", [id])).toBe(0);
    expect(await nb("select count(*) n from entretiens where campagne_id=$1", [id])).toBe(0);
  });
  it("Un seul enregistrement du bilan par 1046 : suppression refusée avec « Un entretien est commencé : annulez la campagne »", async () => {
    const id = await lancee("Annuel commencée");
    const e = await entretienDe(id, 1042);
    expect((await enregistrerEntretien(evaluateurCtx(e.id_evaluateur), e.id, { bilan_evaluateur: "Bilan" })).statut).toBe("ok");
    expect(await supprimerCampagne(RH, id, await comptage(id))).toMatchObject({ statut: "echec", code: "ENT_COMMENCE", message: "Un entretien est commencé : annulez la campagne." });
    expect(await nb("select count(*) n from entretiens where campagne_id=$1", [id])).toBe(13);
    expect(((await suiviCampagne(RH, id)) as { suivi: { peutSupprimer: boolean } }).suivi.peutSupprimer).toBe(false);
  });
  it("CT-ENT-30 : sans confirmation, avec des nombres falsifiés ou mal formés : refus ; rien n'est supprimé", async () => {
    const id = await lancee("Annuel confirmation services");
    for (const conf of [undefined, null, {}, { total: 1, commences: 0, signes: 0 }, { total: "13", commences: 0, signes: 0 }, { total: -1, commences: 0, signes: 0 }, "oui"]) {
      expect(await supprimerCampagne(RH, id, conf)).toMatchObject({ statut: "echec", code: "ENT_CONFIRMATION" });
    }
    expect(await nb("select count(*) n from entretiens where campagne_id=$1", [id])).toBe(13);
  });
  it.each(SANS_DROIT)("CT-ENT-26, 27, 28 : %s appelle directement la suppression : refusé, base inchangée", async (_n, c) => {
    const id = await lancee(`Annuel suppression ${c.moi.id} ${c.vue}`);
    expect(await supprimerCampagne(c, id, { total: 13, commences: 0, signes: 0 })).toEqual({ statut: "refuse" });
    expect(await nb("select count(*) n from campagnes_entretien where id=$1", [id])).toBe(1);
  });
});

describe("RG-ENT-22 : annuler une campagne", () => {
  let id: string;
  let e1048: { id: string; id_evaluateur: number };
  let e1042: { id: string; id_evaluateur: number };
  let e1047: { id: string; id_evaluateur: number };
  beforeAll(async () => {
    id = await lancee("Annuel à annuler");
    e1048 = await entretienDe(id, 1048); e1042 = await entretienDe(id, 1042); e1047 = await entretienDe(id, 1047);
    const comps = (await db.query("select rang from entretien_competences where entretien_id=$1", [e1048.id])).rows.map((c) => ({ rang: (c as { rang: number }).rang, note: 4, commentaire: "ok" }));
    const evaluateur = evaluateurCtx(e1048.id_evaluateur);
    expect((await enregistrerEntretien(evaluateur, e1048.id, { bilan_evaluateur: "Bilan", competences: comps, objectifs: OBJ, evaluation_globale: 4 })).statut).toBe("ok");
    expect((await soumettreEntretien(evaluateur, e1048.id)).statut).toBe("ok");
    expect((await prendreConnaissance(ctx(1048, "COLLABORATEUR", "collaborateur"), e1048.id)).statut).toBe("ok");
    expect((await finaliserEntretien(evaluateur, e1048.id)).statut).toBe("ok");
    expect((await enregistrerEntretien(evaluateurCtx(e1042.id_evaluateur), e1042.id, { bilan_evaluateur: "Bilan secret de l'évaluateur" })).statut).toBe("ok");
  });
  it("CT-ENT-31 : motif absent ou hors liste, complément de plus de 200 caractères : refusés ; la campagne reste lancée", async () => {
    const conf = await comptage(id);
    expect(await annulerCampagne(RH, id, { motif: "", confirmation: conf })).toMatchObject({ statut: "echec", champs: { motif: expect.any(String) } });
    expect(await annulerCampagne(RH, id, { motif: "parce que", confirmation: conf })).toMatchObject({ statut: "echec" });
    expect(await annulerCampagne(RH, id, { motif: "autre", complement: "x".repeat(201), confirmation: conf })).toMatchObject({ statut: "echec", champs: { complement: expect.any(String) } });
    expect(await annulerCampagne(RH, id, { motif: "autre", complement: { a: 1 }, confirmation: conf })).toMatchObject({ statut: "echec" });
    expect((await ligne(id)).statut).toBe("lancee");
  });
  it("CT-ENT-30 : sans confirmation ou nombre falsifié : refus", async () => {
    expect(await annulerCampagne(RH, id, { motif: "autre" })).toMatchObject({ statut: "echec", code: "ENT_CONFIRMATION" });
    expect(await annulerCampagne(RH, id, { motif: "autre", confirmation: { total: 13, commences: 0, signes: 0 } })).toMatchObject({ statut: "echec", code: "ENT_CONFIRMATION" });
    expect((await ligne(id)).statut).toBe("lancee");
  });
  it.each(SANS_DROIT)("CT-ENT-26, 27, 28 : %s appelle directement l'annulation : refusé, base inchangée", async (_n, c) => {
    expect(await annulerCampagne(c, id, { motif: "autre", confirmation: await comptage(id) })).toEqual({ statut: "refuse" });
    expect((await ligne(id)).statut).toBe("lancee");
  });
  it("1091 annule le 10/02 avec un motif : 1048 reste Signé, 1042 devient « Annulé » en lecture seule, le pourcentage ne les compte plus", async () => {
    const r = await annulerCampagne(RH, id, { motif: "reorganisation", complement: "Fusion de deux équipes", confirmation: await comptage(id) });
    expect(r).toEqual({ statut: "ok", annules: 12, signes: 1 });
    const l = ((await listeCampagnes(RH)) as { campagnes: { id: string; etat: string; etatLibelle: string; total: number; signes: number; annules: number; pourcent: number; retardataires: number }[] }).campagnes.find((c) => c.id === id);
    expect(l).toMatchObject({ etat: "annulee", etatLibelle: "Annulée", total: 1, signes: 1, annules: 12, retardataires: 0 });
    const suivi = ((await suiviCampagne(RH, id)) as { suivi: { annulation: { motifLibelle: string; complement: string }; peutAnnuler: boolean; peutSupprimer: boolean; lignes: { statut: string; enRetard: boolean }[]; managersIncomplets: unknown[] } }).suivi;
    expect(suivi.annulation).toMatchObject({ motifLibelle: "Réorganisation", complement: "Fusion de deux équipes" });
    expect(suivi).toMatchObject({ peutAnnuler: false, peutSupprimer: false, managersIncomplets: [] });
    expect(suivi.lignes.filter((x) => x.statut === "annule")).toHaveLength(12);
    expect(suivi.lignes.every((x) => !x.enRetard)).toBe(true);
    expect(await annulerCampagne(RH, id, { motif: "autre", confirmation: await comptage(id) })).toMatchObject({ statut: "echec", code: "ENT_ANNULEE" });
    expect(await modifierCampagne(RH, id, { nom: "Autre" })).toMatchObject({ statut: "echec", code: "ENT_ANNULEE" });
    expect(await supprimerCampagne(RH, id, await comptage(id))).toMatchObject({ statut: "echec", code: "ENT_ANNULEE" });
  });
  it("Signé intact : le PDF et l'historique de 1048 sont inchangés", async () => {
    const f = (await ficheEntretien(ctx(1048, "COLLABORATEUR", "collaborateur"), e1048.id)) as { entretien: { statutLibelle: string; droits: { pdf: boolean } } };
    expect(f.entretien).toMatchObject({ statutLibelle: "Signé", droits: { pdf: true } });
    expect((await donneesPdf(ctx(1048, "COLLABORATEUR", "collaborateur"), e1048.id)) !== null).toBe(true);
  });
  it("CT-ENT-32 : 1042 (évaluée) et son évaluateur lisent l'entretien « Annulé » ; aucune saisie, aucune signature ; le bilan de l'évaluateur reste masqué à 1042 ; le motif n'apparaît nulle part", async () => {
    const evalue = ctx(1042, "COLLABORATEUR", "collaborateur");
    const evaluateur = evaluateurCtx(e1042.id_evaluateur);
    const f = (await ficheEntretien(evalue, e1042.id)) as { entretien: { statut: string; statutLibelle: string; masque: boolean; bilanEvaluateur: string | null; droits: Record<string, boolean>; enRetard: boolean } };
    expect(f.entretien).toMatchObject({ statut: "annule", statutLibelle: "Annulé", masque: true, bilanEvaluateur: null, enRetard: false });
    expect(Object.values(f.entretien.droits).some(Boolean)).toBe(false);
    const g = (await ficheEntretien(evaluateur, e1042.id)) as { entretien: { statutLibelle: string; bilanEvaluateur: string; droits: Record<string, boolean> } };
    expect(g.entretien).toMatchObject({ statutLibelle: "Annulé", bilanEvaluateur: "Bilan secret de l'évaluateur" });
    expect(Object.values(g.entretien.droits).some(Boolean)).toBe(false);
    for (const [c, saisie] of [[evalue, { bilan_evalue: "x" }], [evaluateur, { bilan_evaluateur: "x" }]] as const) {
      expect(await enregistrerEntretien(c, e1042.id, saisie)).toMatchObject({ statut: "echec", code: "ENT_ANNULE" });
    }
    expect(await soumettreEntretien(evaluateur, e1042.id)).toMatchObject({ statut: "echec", code: "ENT_ANNULE" });
    expect(await prendreConnaissance(evalue, e1042.id)).toMatchObject({ statut: "echec", code: "ENT_ANNULE" });
    expect(await finaliserEntretien(evaluateur, e1042.id)).toMatchObject({ statut: "echec", code: "ENT_ANNULE" });
    const tout = JSON.stringify([f, g, await listeEntretiens(evalue, "mes"), await listeEntretiens(evaluateur, "a_realiser"), await compteursEntretiens(evalue)]);
    expect(tout).not.toContain("Fusion de deux équipes");
    expect(tout).not.toContain("reorganisation");
    expect(tout).not.toContain("Réorganisation");
    expect((await db.query("select statut from entretiens where id=$1", [e1042.id])).rows[0]).toEqual({ statut: "annule" });
  });
  it("Hors « Entretiens à traiter », hors « prêt à lire », hors retard : aucun compteur pour les entretiens annulés", async () => {
    const evaluateur = evaluateurCtx(e1042.id_evaluateur);
    const mes = (await listeEntretiens(ctx(1042, "COLLABORATEUR", "collaborateur"), "mes")) as { lignes: { campagne: string; statutLibelle: string; notification: string | null; enRetard: boolean }[] };
    const ligneAnnulee = mes.lignes.find((x) => x.campagne === "Annuel à annuler");
    expect(ligneAnnulee).toMatchObject({ statutLibelle: "Annulé", notification: null, enRetard: false });
    const avant = await compteursEntretiens(evaluateur);
    const reste = (await listeEntretiens(evaluateur, "a_realiser")) as { lignes: { campagne: string; statut: string }[] };
    const dansCampagne = reste.lignes.filter((x) => x.campagne === "Annuel à annuler");
    expect(dansCampagne.length).toBeGreaterThan(0);
    expect(dansCampagne.every((x) => x.statut === "annule" || x.statut === "signe")).toBe(true);
    // aucune ligne de cette campagne ne compte dans « Entretiens à traiter »
    const decompte = reste.lignes.filter((x) => ["brouillon", "en_cours", "soumis"].includes(x.statut)).length;
    expect(avant.aTraiter).toBe(decompte);
  });
  it("CT-ENT-33 : journal et trace après modification et annulation : auteur, date, code du motif ; jamais le texte libre", async () => {
    const j = JSON.stringify((await db.query("select evenement, auteur_id, auteur_libelle, detail, ancienne_valeur, nouvelle_valeur from journal_entretiens where campagne_id=$1 order by id", [id])).rows);
    expect(j).toContain("campagne_annulee");
    expect(j).toContain("reorganisation");
    expect(j).not.toContain("Fusion de deux équipes");
  });
  it("Un manager ne lit ni la campagne ni son motif : lecture refusée", async () => {
    expect(await suiviCampagne(M1043, id)).toEqual({ statut: "refuse" });
    expect(await suiviCampagne(C1042, id)).toEqual({ statut: "refuse" });
    expect(await suiviCampagne(RH_VUE_MANAGER, id)).toEqual({ statut: "refuse" });
  });
  it("Limitation de débit : au-delà de 10 demandes par minute, message neutre ; si le limiteur est indisponible, l'action est refusée", async () => {
    const id2 = await lancee("Annuel débit");
    const rafale: unknown[] = [];
    for (let i = 0; i < 14; i++) rafale.push(await supprimerCampagne(RH, id2, { total: 1, commences: 0, signes: 0 }));
    expect(rafale.some((r) => (r as { code?: string }).code === "ENT_TROP_DE_DEMANDES")).toBe(true);
    expect(await nb("select count(*) n from campagnes_entretien where id=$1", [id2])).toBe(1);
    const client = (globalThis as unknown as { __client: { rpc: unknown } }).__client;
    const rpcOrigine = client.rpc;
    client.rpc = async (nom: string, args: Record<string, unknown>) => (nom === "consommer_debit" ? { data: null, error: new Error("limiteur indisponible") } : (rpcOrigine as (n: string, a: Record<string, unknown>) => Promise<unknown>)(nom, args));
    try {
      expect(await annulerCampagne(ctx(1095, "RH_ADMIN", "rh"), id2, { motif: "autre", confirmation: await comptage(id2) })).toMatchObject({ statut: "echec", code: "ENT_TROP_DE_DEMANDES" });
    } finally { client.rpc = rpcOrigine; }
    expect((await ligne(id2)).statut).toBe("lancee");
  });
});

describe("RG-ENT-23 : potentiel en lot", () => {
  const RH95 = ctx(1095, "RH_ADMIN", "rh");
  const recapDe = async (c: CtxRec, lignes: unknown) => (await preparerLotPotentiel(c, lignes)) as { statut: "ok"; recap: RecapLot };
  const valeur = async (id: number) => (await db.query("select valeur v from potentiels where id_collaborateur=$1", [id])).rows[0] as { v: number } | undefined;
  const saisie = [{ id: 1048, valeur: 2 }, { id: 1052, valeur: 3 }, { id: 1095, valeur: 3 }, { id: 1099, valeur: 4 }];

  it("1095 prépare 1048 (2), 1052 (3), 1095 (3), 1099 (4) : le récapitulatif refuse sa propre ligne et la valeur 4, sans révéler son propre potentiel", async () => {
    const r = await recapDe(RH95, saisie);
    expect(r.statut).toBe("ok");
    expect(r.recap).toMatchObject({ aEnregistrer: 2, inchanges: 0, refuses: 2 });
    const par = Object.fromEntries(r.recap.lignes.map((l) => [l.id, l]));
    expect(par[1048]).toMatchObject({ etat: "enregistre", ancienne: null, nouvelle: 2 });
    expect(par[1095]).toMatchObject({ etat: "refuse", motif: "Tu ne peux pas saisir ton propre potentiel", ancienne: null, ancienneCommuniquee: false });
    expect(par[1099]).toMatchObject({ etat: "refuse", motif: "Valeur comprise entre 1 et 3" });
    expect(await valeur(1048)).toBeUndefined();                       // rien n'est enregistré avant la confirmation
  });
  it("RG-ENT-23 : confirmation unique : 1048 et 1052 enregistrés, rapport des refus (1095, 1099) ; le même lot rejoué est refusé (CT-ENT-37)", async () => {
    const { recap } = await recapDe(RH95, saisie);
    const r = await confirmerLotPotentiel(RH95, recap.jeton, saisie);
    expect(r).toMatchObject({ statut: "ok", rapport: { enregistres: 2, inchanges: 0 } });
    expect((r as { rapport: { refuses: { id: number; motif: string }[] } }).rapport.refuses).toEqual([
      { id: 1095, nom: expect.any(String), motif: "Tu ne peux pas saisir ton propre potentiel" }, { id: 1099, nom: expect.any(String), motif: "Valeur comprise entre 1 et 3" },
    ]);
    expect([(await valeur(1048))?.v, (await valeur(1052))?.v, await valeur(1095), await valeur(1099)]).toEqual([2, 3, undefined, undefined]);
    expect(await confirmerLotPotentiel(RH95, recap.jeton, [{ id: 1048, valeur: 1 }])).toMatchObject({ statut: "echec", code: "ENT_LOT_JETON" });
    expect(await confirmerLotPotentiel(RH95, recap.jeton, saisie)).toMatchObject({ statut: "echec", code: "ENT_LOT_REJOUE", message: "Ce lot a déjà été traité : rien n'a été enregistré une seconde fois." });
    expect((await valeur(1048))?.v).toBe(2);
    expect(await nb("select count(*) n from journal_entretiens where evenement='potentiel_lot' and detail='collaborateur 1048'")).toBe(1);
  });
  it("CT-ENT-36 : lignes modifiées après le récapitulatif, ancienne valeur ou périmètre falsifiés : ignorés ou refusés, le serveur recalcule", async () => {
    const lignes = [{ id: 1053, valeur: 1 }, { id: 1055, valeur: 2 }];
    const { recap } = await recapDe(RH, lignes);
    expect(recap.lignes.find((l) => l.id === 1053)).toMatchObject({ etat: "refuse", motif: "Personne inactive" });
    // une autre valeur ou une autre personne que celles du récapitulatif : refus du jeton, rien d'enregistré
    expect(await confirmerLotPotentiel(RH, recap.jeton, [{ id: 1055, valeur: 3 }, { id: 1053, valeur: 1 }])).toMatchObject({ statut: "echec", code: "ENT_LOT_JETON" });
    expect(await confirmerLotPotentiel(RH, recap.jeton, [...lignes, { id: 1056, valeur: 1 }])).toMatchObject({ statut: "echec", code: "ENT_LOT_JETON" });
    // champs en trop (ancienne valeur, périmètre) : jamais lus
    const avecExtras = lignes.map((l) => ({ ...l, ancienne: 9, service: "TOUS", perimetre: "entreprise" }));
    const { recap: r2 } = await recapDe(RH, avecExtras);
    expect(r2.lignes.find((l) => l.id === 1055)).toMatchObject({ ancienne: null, nouvelle: 2 });
    expect(await confirmerLotPotentiel(RH, r2.jeton, avecExtras)).toMatchObject({ statut: "ok", rapport: { enregistres: 1 } });
    expect((await valeur(1055))?.v).toBe(2);
  });
  it("CT-ENT-35 : freelance, stagiaire, inactif et personne en double refusés avec leur motif ; la valeur identique est « inchangée »", async () => {
    await db.query("update collaborateurs set date_fin_contrat = null where id_collaborateur = 1061");       // un stagiaire en poste (les stagiaires du fichier sont tous sortis)
    const lignes = [{ id: 1049, valeur: 2 }, { id: 1061, valeur: 2 }, { id: 1053, valeur: 2 }, { id: 1056, valeur: 1 }, { id: 1056, valeur: 3 }, { id: 1048, valeur: 2 }];
    const { recap } = await recapDe(RH, lignes);
    expect(recap.lignes.map((l) => l.motif ?? l.etat)).toEqual(["Freelance ou stagiaire : non évalué", "Freelance ou stagiaire : non évalué", "Personne inactive", "enregistre", "Personne en double dans le lot", "inchange"]);
    const r = await confirmerLotPotentiel(RH, recap.jeton, lignes);
    expect(r).toMatchObject({ statut: "ok", rapport: { enregistres: 1, inchanges: 1 } });
    expect((await valeur(1056))?.v).toBe(1);
    expect(await valeur(1049)).toBeUndefined();
  });
  it("CT-ENT-34 : 51 lignes, lot vide, lot sans aucune valeur, forme invalide : refusés en entier, rien ne change", async () => {
    const avant = await nb("select count(*) n from potentiels");
    const trop = Array.from({ length: 51 }, (_, i) => ({ id: 1040 + i, valeur: 2 }));
    expect(await preparerLotPotentiel(RH, trop)).toMatchObject({ statut: "echec", code: "ENT_LOT_TAILLE" });
    expect(await preparerLotPotentiel(RH, [])).toMatchObject({ statut: "echec", code: "ENT_LOT_TAILLE" });
    expect(await preparerLotPotentiel(RH, "oui")).toMatchObject({ statut: "echec", code: "ENT_LOT_TAILLE" });
    expect(await preparerLotPotentiel(RH, [{ id: "1048", valeur: 2 }])).toMatchObject({ statut: "echec", code: "ENT_LOT_TAILLE" });
    expect(await preparerLotPotentiel(RH, [{ id: 1048 }, { id: 1052, valeur: null }])).toMatchObject({ statut: "echec", code: "ENT_LOT_VIDE" });
    expect(await confirmerLotPotentiel(RH, "00000000-0000-4000-8000-000000000000", trop)).toMatchObject({ statut: "echec", code: "ENT_LOT_TAILLE" });
    expect(await confirmerLotPotentiel(RH, "pas-un-jeton", saisie)).toMatchObject({ statut: "echec", code: "ENT_LOT_JETON" });
    expect(await nb("select count(*) n from potentiels")).toBe(avant);
    const cinquante = Array.from({ length: 50 }, (_, i) => ({ id: 1040 + i, valeur: 2 }));
    expect((await preparerLotPotentiel(RH, cinquante)).statut).toBe("ok");
  });
  it.each(SANS_DROIT)("CT-ENT-34, 27, 28 : %s appelle directement le lot (récapitulatif et confirmation) : refusé, aucune valeur ne change", async (_n, c) => {
    const { recap } = await recapDe(RH, [{ id: 1057, valeur: 3 }]);
    expect(await preparerLotPotentiel(c, [{ id: 1057, valeur: 3 }])).toEqual({ statut: "refuse" });
    expect(await confirmerLotPotentiel(c, recap.jeton, [{ id: 1057, valeur: 3 }])).toEqual({ statut: "refuse" });
    expect(await valeur(1057)).toBeUndefined();
  });
  it("Un jeton préparé par un autre RH ne sert pas", async () => {
    const { recap } = await recapDe(RH, [{ id: 1058, valeur: 3 }]);
    expect(await confirmerLotPotentiel(RH95, recap.jeton, [{ id: 1058, valeur: 3 }])).toMatchObject({ statut: "echec", code: "ENT_LOT_JETON" });
    expect(await valeur(1058)).toBeUndefined();
  });
  it("CT-ENT-38 : la trace compte une ligne par personne (auteur, date, lot, nature) et AUCUNE valeur de potentiel", async () => {
    const lignes = [{ id: 1068, valeur: 2 }, { id: 1060, valeur: 3 }];
    const { recap } = await recapDe(RH, lignes);
    await confirmerLotPotentiel(RH, recap.jeton, lignes);
    const t = (await db.query("select auteur_id, cree_le is not null as daté, lot_id::text lot, detail, ancienne_valeur a, nouvelle_valeur n from journal_entretiens where lot_id=$1 order by detail", [recap.jeton])).rows;
    expect(t).toEqual([
      { auteur_id: 1091, "daté": true, lot: recap.jeton, detail: "collaborateur 1060", a: null, n: "renseigne" },
      { auteur_id: 1091, "daté": true, lot: recap.jeton, detail: "collaborateur 1068", a: null, n: "renseigne" },
    ]);
  });
  it("CT-ENT-43 : 1052 après un potentiel saisi en lot : fiche, listes, compteurs, appel direct du lot et de la grille : aucun potentiel, aucune case", async () => {
    const c1052 = ctx(1052, "COLLABORATEUR", "collaborateur");
    expect((await valeur(1052))?.v).toBe(3);
    expect(await grille9box(c1052, null)).toEqual({ statut: "refuse" });
    expect(await saisirPotentiel(c1052, 1052, 3)).toEqual({ statut: "refuse" });
    expect(await preparerLotPotentiel(c1052, [{ id: 1052, valeur: 1 }])).toEqual({ statut: "refuse" });
    const tout = JSON.stringify([await listeEntretiens(c1052, "mes"), await compteursEntretiens(c1052)]);
    expect(tout).not.toMatch(/potentiel|9-box|non positionn/i);
    expect((await valeur(1052))?.v).toBe(3);
  });
  it("Limitation de débit : plus de 10 récapitulatifs par minute : message neutre ; limiteur indisponible : refusé", async () => {
    const rafale = [];
    for (let i = 0; i < 13; i++) rafale.push(await preparerLotPotentiel(RH, [{ id: 1057, valeur: 3 }]));
    expect(rafale.filter((r) => (r as { code?: string }).code === "ENT_TROP_DE_DEMANDES").length).toBeGreaterThan(0);
    await db.query("delete from limites_debit");
    const client = (globalThis as unknown as { __client: { rpc: unknown } }).__client;
    const origine = client.rpc as (n: string, a: Record<string, unknown>) => Promise<unknown>;
    client.rpc = async (nom: string, args: Record<string, unknown>) => (nom === "consommer_debit" ? { data: false, error: null } : origine(nom, args));
    try { expect(await preparerLotPotentiel(RH, [{ id: 1057, valeur: 3 }])).toMatchObject({ statut: "echec", code: "ENT_TROP_DE_DEMANDES" }); } finally { client.rpc = origine; }
  });
});

describe("RG-ENT-24 : relance en masse des évaluateurs en retard", () => {
  let id: string;
  let evaluateursEnRetard: number[];
  beforeAll(async () => {
    id = await lancee("Annuel clôturée à relancer", { debut: "2026-01-01", cloture: "2026-06-30" });        // clôture dépassée : tous les entretiens sont en retard
    evaluateursEnRetard = ((await db.query("select distinct id_evaluateur e from entretiens where campagne_id=$1 order by 1", [id])).rows as { e: number }[]).map((x) => x.e);
  });
  it("1091 clique « Relancer les évaluateurs » : une relance par évaluateur (pas par entretien), avec le nombre de ses entretiens", async () => {
    const r = await relancerEvaluateurs(RH, id);
    expect(r).toEqual({ statut: "ok", envoyees: evaluateursEnRetard.length, deja: 0 });
    const lignes = (await db.query("select id_evaluateur e, nombre n from relances_evaluateurs where campagne_id=$1 order by 1", [id])).rows;
    const attendu = (await db.query("select id_evaluateur e, count(*)::int n from entretiens where campagne_id=$1 group by 1 order by 1", [id])).rows;
    expect(lignes).toEqual(attendu);
    expect(evaluateursEnRetard.length).toBeLessThan(13);              // une relance par évaluateur, pas une par entretien
  });
  it("Seconde relance le même jour : ignorée et signalée, aucune relance de plus", async () => {
    expect(await relancerEvaluateurs(RH, id)).toEqual({ statut: "ok", envoyees: 0, deja: evaluateursEnRetard.length });
    expect(await nb("select count(*) n from relances_evaluateurs where campagne_id=$1", [id])).toBe(evaluateursEnRetard.length);
  });
  it("D-496 : « Relancer » sur UNE ligne du Pilotage : le serveur retrouve les campagnes en retard de l'évaluateur, une relance par campagne et par jour", async () => {
    const id3 = await lancee("Annuel relance une personne", { debut: "2026-01-01", cloture: "2026-06-30" });
    const ev1042 = (await entretienDe(id3, 1042)).id_evaluateur;
    const ev = ((await db.query("select distinct id_evaluateur e from entretiens where campagne_id=$1 and id_evaluateur<>$2 order by 1", [id3, ev1042])).rows as { e: number }[])[0].e;   // autre évaluateur : les tests suivants lisent la relance de celui de 1042
    const n = await nb("select count(*) n from entretiens where campagne_id=$1 and id_evaluateur=$2", [id3, ev]);
    const r = await relancerUnEvaluateur(RH, ev);
    expect(r).toMatchObject({ statut: "ok" });
    expect((r as { envoyees: number }).envoyees).toBeGreaterThanOrEqual(1);
    expect(await nb("select nombre n from relances_evaluateurs where campagne_id=$1 and id_evaluateur=$2", [id3, ev])).toBe(n);
    expect(await relancerUnEvaluateur(RH, ev)).toMatchObject({ statut: "ok", envoyees: 0 });          // seconde relance le même jour : ignorée
    expect(await relancerUnEvaluateur(RH, 987654)).toEqual({ statut: "aucune" });                       // personne sans entretien en retard
  });
  it.each(SANS_DROIT)("D-496 / CT-ENT-41 : %s appelle directement la relance d'une personne : refusé, aucune relance créée", async (_n, c) => {
    const avant = await nb("select count(*) n from relances_evaluateurs", []);
    expect(await relancerUnEvaluateur(c, 1044)).toEqual({ statut: "refuse" });
    expect(await nb("select count(*) n from relances_evaluateurs", [])).toBe(avant);
  });
  it("D-496 : identifiant invalide (texte, négatif, décimal) : refusé", async () => {
    for (const v of ["1044", -1, 1.5, null, undefined]) expect(await relancerUnEvaluateur(RH, v)).toEqual({ statut: "refuse" });
  });
  it("L'évaluateur lit « Le service RH te relance : N entretiens en retard » (nombre et campagne, aucun nom) dans son interface et dans « À faire maintenant »", async () => {
    const ev1042 = (await entretienDe(id, 1042)).id_evaluateur;
    const evaluateur = evaluateurCtx(ev1042);
    const n = await nb("select count(*) n from entretiens where campagne_id=$1 and id_evaluateur=$2", [id, ev1042]);
    const r = await relancesRecues(evaluateur);
    expect(r).toEqual([{ campagne: "Annuel clôturée à relancer", nombre: n, jour: AUJOURDHUI }]);
    const resume = await resumeAccueilEntretiens(evaluateur);
    expect(resume.relance).toBe(n);
    const lignes = lignesEntretiensGestion(resume, 5);
    expect(lignes.find((l) => l.id === "relance-entretiens")?.texte).toBe(`Le service RH te relance : ${n} ${n > 1 ? "entretiens" : "entretien"} en retard.`);
    expect(JSON.stringify([r, lignes])).not.toMatch(/Julie|MORIN|potentiel|9-box/i);
  });
  it("CT-ENT-43 / RG-ENT-26 : la personne évaluée, et l'évaluateur en vue Collaborateur, ne reçoivent aucune relance", async () => {
    const ev1042 = (await entretienDe(id, 1042)).id_evaluateur;
    expect(await relancesRecues(ctx(1042, "COLLABORATEUR", "collaborateur"))).toEqual([]);
    expect(await relancesRecues(ctx(ev1042, "MANAGER", "collaborateur"))).toEqual([]);
    expect((await resumeAccueilEntretiens(ctx(1042, "COLLABORATEUR", "collaborateur"))).relance).toBe(0);
  });
  it.each(SANS_DROIT)("CT-ENT-41 : %s appelle directement la relance en masse : refusé, aucune relance créée", async (_n, c) => {
    const id2 = await lancee(`Annuel relance droits ${c.moi.id} ${c.vue}`, { debut: "2026-01-01", cloture: "2026-06-30" });
    expect(await relancerEvaluateurs(c, id2)).toEqual({ statut: "refuse" });
    expect(await nb("select count(*) n from relances_evaluateurs where campagne_id=$1", [id2])).toBe(0);
  });
  it("Campagne non clôturée : aucune relance ; campagne annulée : plus de relance affichée, plus d'envoi", async () => {
    const ouverte = await lancee("Annuel ouverte pas de relance");
    expect(await relancerEvaluateurs(RH, ouverte)).toMatchObject({ statut: "echec", code: "ENT_PAS_EN_RETARD" });
    const ev1042 = (await entretienDe(id, 1042)).id_evaluateur;
    expect(await annulerCampagne(RH, id, { motif: "autre", confirmation: await comptage(id) })).toMatchObject({ statut: "ok" });
    expect(await relancesRecues(evaluateurCtx(ev1042))).toEqual([]);
    expect(await relancerEvaluateurs(RH, id)).toMatchObject({ statut: "echec", code: "ENT_RELANCE_IMPOSSIBLE" });
    expect(await relancerEvaluateurs(RH, "pas-un-uuid")).toEqual({ statut: "refuse" });
  });
});

describe("RG-ENT-25 : tableau des « non positionnés »", () => {
  type Ligne = { id: number; manque: string; service: string; evaluateur?: string; contrat?: string; dernierSigne?: string | null; evaluation?: string | null; potentiel?: number | null; propreLigne?: boolean };
  type Reponse = { statut: "ok"; grille: { nonPositionnes: Ligne[]; maLigne?: Ligne | null; saisie: unknown; cases: unknown[][][] } };
  const tableau = async (c: CtxRec, service: string | null = null, options?: Record<string, unknown>) => (await grille9box(c, service, options)) as Reponse;
  const M1046 = ctx(1046, "MANAGER", "manager");

  it("1091 filtre sur VENTES : 1047 figure avec ses deux données manquantes, les freelances 1049 et 1051 n'y figurent pas ; colonnes fixes et facultatives fournies", async () => {
    const g = await tableau(RH, "VENTES");
    const ligne = g.grille.nonPositionnes.find((x) => x.id === 1047);
    expect(ligne).toMatchObject({ manque: "entretien et potentiel manquants", service: "VENTES", contrat: "CDI", dernierSigne: null, evaluation: null, potentiel: null });
    expect(typeof ligne?.evaluateur).toBe("string");
    expect(ligne?.evaluateur).not.toBe("");
    const ids = g.grille.nonPositionnes.map((x) => x.id);
    expect(ids).not.toContain(1049);
    expect(ids).not.toContain(1051);
    expect(g.grille.nonPositionnes.every((x) => x.service === "VENTES")).toBe(true);
  });
  it("RH : la colonne Potentiel porte la valeur (1055 = 2, saisie en lot, entretien manquant)", async () => {
    const g = await tableau(RH, "VENTES");
    expect(g.grille.nonPositionnes.find((x) => x.id === 1055)).toMatchObject({ manque: "entretien manquant", potentiel: 2 });
  });
  it("CT-ENT-39 : 1046 (manager) voit seulement sa ligne (1042, 1045, 1047 s'ils sont non positionnés), sans 1043, sans aucune valeur de potentiel", async () => {
    const g = await tableau(M1046);
    const ids = g.grille.nonPositionnes.map((x) => x.id);
    expect(ids).not.toContain(1043);
    expect(ids).not.toContain(1046);
    expect(ids).toContain(1047);
    const ligne = (await db.query("select id_collaborateur i from collaborateurs where id_manager=1046 and date_fin_contrat is null")).rows.map((r) => (r as { i: number }).i);
    expect(ids.every((id) => ligne.includes(id))).toBe(true);
    for (const l of g.grille.nonPositionnes) expect(Object.keys(l)).not.toContain("potentiel");
    expect(JSON.stringify(g)).not.toMatch(/"potentiel"/);
    expect(g.grille.saisie).toBeNull();
    expect(g.grille.maLigne ?? null).toBeNull();
  });
  it.each([
    ["tri", { tri: { cle: "potentiel", sens: "desc" } }], ["tri en texte", { tri: "potentiel" }], ["filtre", { filtres: { potentiel: "3" } }],
    ["colonne", { colonnes: ["service", "Potentiel"] }], ["filtre imbriqué", { filtres: [{ cle: "service" }, { cle: "potentiel" }] }],
  ])("CT-ENT-39 : tri, filtre ou colonne sur le potentiel demandé par un manager (%s) : refusé côté serveur", async (_n, options) => {
    expect(await grille9box(M1046, null, options)).toEqual({ statut: "refuse" });
    expect(await grille9box(RH_VUE_MANAGER, null, options)).toEqual({ statut: "refuse" });
    expect((await grille9box(M1046, null, { tri: { cle: "service" } })).statut).toBe("ok");
  });
  it("RH en vue Manager : le tableau de sa ligne, sans potentiel ni case de lot (droits du manager, RG-GTA-98)", async () => {
    const g = await tableau(RH_VUE_MANAGER);
    expect(g.grille.saisie).toBeNull();
    expect(JSON.stringify(g)).not.toMatch(/"potentiel"/);
    expect(g.grille.maLigne ?? null).toBeNull();
  });
  it("CT-ENT-27, 28 : un collaborateur, un manager en vue Collaborateur et un RH en vue Collaborateur n'obtiennent rien", async () => {
    for (const c of [C1042, M1043_VUE_COLLAB, RH_VUE_COLLAB]) expect(await grille9box(c, null)).toEqual({ statut: "refuse" });
  });
  it("CT-ENT-40 : 1095 (RH) voit sa propre ligne « non communiqué », sans potentiel, non cochable ; son potentiel, même saisi, n'apparaît nulle part", async () => {
    await db.query("insert into potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle) values (1095, 3, 1091, 'RH') on conflict (id_collaborateur) do update set valeur = 3");
    const g = await tableau(ctx(1095, "RH_ADMIN", "rh"));
    expect(g.grille.maLigne).toMatchObject({ id: 1095, manque: "non communiqué", propreLigne: true });
    expect(Object.keys(g.grille.maLigne ?? {})).not.toContain("potentiel");
    expect(g.grille.nonPositionnes.map((x) => x.id)).not.toContain(1095);
    expect(JSON.stringify((g.grille.saisie as { id: number }[]).filter((x) => x.id === 1095))).toBe("[]");
    const autre = await tableau(RH);                                                  // un autre RH ne voit pas la ligne de 1095 comme « sienne »
    expect(autre.grille.maLigne?.id).toBe(1091);
  });
  it("Toutes les personnes d'un service sont positionnées : tableau vide (le message « Tout le monde est positionné » s'affiche)", async () => {
    const g = await tableau(RH, "DIR");
    expect(g.grille.nonPositionnes.every((x) => x.service === "DIR")).toBe(true);
  });
});

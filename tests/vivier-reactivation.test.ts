// @vitest-environment node
/**
 * Réactivation d'une fiche du vivier vers une offre Publiée (RG-VIV-08, RG-VIV-13 ; CT-VIV-16, 17, 26 ; V-01, V-02 ; Q-VIV-01).
 * Nouvelle candidature « Nouveau », source « Vivier », copie propre du CV, case « intérêt confirmé » ; la carte d'origine et l'expiration ne bougent pas.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, carteRefusee, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { kanbanDe } from "@/lib/recrutement/candidats";
import { listeOffres } from "@/lib/recrutement/offres";
import { ajouterAuVivier, ficheVivier, listeVivier, offresPubliees, purgerVivier, reactiverVersOffre, retirerDuVivier } from "@/lib/recrutement/vivier";

let db: PGlite;
let stock: ReturnType<typeof brancherClient>;
let offreOrigine: string;
let offreCible: string;
const JOUR = dateDuJourParis();
const RH = ctxRec(1091, "RH_ADMIN", "rh", JOUR);
const SAISIE = { accord: true, mode: "email", etiquettes: ["RH", "EMPLOYE"] };
const OK = (o: string) => ({ offreId: o, interetConfirme: true });

beforeAll(async () => {
  db = await baseEntretiens();
  stock = brancherClient(db);
  offreOrigine = await offrePubliee(db);
  offreCible = await offrePubliee(db, { intitule: "Gestionnaire paie" });
}, 60000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });
const entrer = async (email: string, cv = true) => {
  const carte = await carteRefusee(db, stock, offreOrigine, { cv, email });
  const r = await ajouterAuVivier(RH, carte, SAISIE);
  expect(r.statut).toBe("ok");
  return { carte, id: (r as { id: string }).id };
};

describe("RG-VIV-08 : proposer une offre", () => {
  it("nouvelle carte « Nouveau », source « Vivier », date du jour, copie propre du CV ; carte d'origine et expiration inchangées ; fiche « En cours »", async () => {
    const { carte, id } = await entrer("reactive@example.org");
    const origine = await q(db, "select colonne, motif_refus, commentaire_refus, source, cv_chemin from candidatures where id=$1", [carte]);
    const expire = (await q(db, "select expire_le::text e from vivier_fiches where id=$1", [id]))[0].e;
    const r = await reactiverVersOffre(RH, id, OK(offreCible));
    expect(r).toMatchObject({ statut: "ok", offreId: offreCible });
    const n = (await q(db, "select *, date_candidature::text as jour from candidatures where id=$1", [(r as { carteId: string }).carteId]))[0];
    expect(n).toMatchObject({ colonne: "Nouveau", source: "Vivier", offre_id: offreCible, nom: "BENALI", prenom: "Karim", email: "reactive@example.org", telephone: "06 00 00 00 00", competences: ["SIRH", "Recrutement"] });
    expect(n.jour).toBe(JOUR);
    // V-01 : le CV de la nouvelle carte est SA copie, distincte du fichier de la carte d'origine et de celui du vivier
    const cheminFiche = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin;
    expect(n.cv_chemin).not.toBe(origine[0].cv_chemin);
    expect(n.cv_chemin).not.toBe(cheminFiche);
    expect(String(n.cv_chemin).startsWith(`${offreCible}/`)).toBe(true);
    expect(stock.de("cv-candidats").has(String(n.cv_chemin))).toBe(true);
    // carte d'origine intacte, expiration inchangée (une réactivation ne renouvelle pas le consentement)
    expect(await q(db, "select colonne, motif_refus, commentaire_refus, source, cv_chemin from candidatures where id=$1", [carte])).toEqual(origine);
    expect((await q(db, "select expire_le::text e from vivier_fiches where id=$1", [id]))[0].e).toBe(expire);
    const h = await q(db, "select evenement, colonne_arrivee, auteur_id from historique_candidature where candidature_id=$1", [n.id]);
    expect(h).toEqual([{ evenement: "creation_vivier", colonne_arrivee: "Nouveau", auteur_id: 1091 }]);
    const fiche = await ficheVivier(RH, id);
    expect(fiche.statut === "ok" && fiche.fiche.etat).toEqual({ genre: "en_cours", offre: "Gestionnaire paie" });
    expect(await nb(db, "select count(*) n from journal_vivier where evenement='reactivation' and fiche_ref=$1", [id])).toBe(1);
  });
  it("V-02 : sans la case « intérêt confirmé », rien n'est créé", async () => {
    const { id } = await entrer("interet@example.org", false);
    const avant = await nb(db, "select count(*) n from candidatures");
    expect(await reactiverVersOffre(RH, id, { offreId: offreCible, interetConfirme: false })).toMatchObject({ statut: "echec", code: "VIV_INTERET" });
    expect(await reactiverVersOffre(RH, id, { offreId: offreCible })).toMatchObject({ code: "VIV_INTERET" });
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
  });
  it("CT-VIV-16 : doublon sur la même offre, offre Brouillon, Pourvue ou Annulée, fiche expirée : refus, aucune carte créée", async () => {
    const { id } = await entrer("refus@example.org", false);
    expect((await reactiverVersOffre(RH, id, OK(offreCible))).statut).toBe("ok");
    expect(await reactiverVersOffre(RH, id, OK(offreCible))).toMatchObject({ statut: "echec", code: "REC_DOUBLON", message: "Karim BENALI a déjà candidaté à cette offre. Choisis une autre offre." });
    const brouillon = ((await q(db, "select rec_enregistrer_offre(null, '{\"intitule\":\"Brouillon\"}'::jsonb, 1091, 'RH') as r"))[0].r as { id: string }).id;
    const annulee = await offrePubliee(db, { intitule: "Annulée" });
    await db.query("select rec_annuler_offre($1, 1091, 'RH')", [annulee]);
    const avant = await nb(db, "select count(*) n from candidatures");
    for (const o of [brouillon, annulee]) expect(await reactiverVersOffre(RH, id, OK(o))).toMatchObject({ statut: "echec", code: "REC_OFFRE_NON_PUBLIEE", message: "Cette offre n'est plus publiée. Choisis-en une autre." });
    expect(await reactiverVersOffre(RH, id, OK("pas-un-identifiant"))).toMatchObject({ code: "VIV_OFFRE" });
    expect(await reactiverVersOffre(ctxRec(1091, "RH_ADMIN", "rh", "2099-01-01"), id, OK(offreOrigine))).toMatchObject({ statut: "echec", code: "VIV_EXPIREE" });
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
    // aucune carte orpheline dans le stockage des candidatures pour les tentatives refusées
    expect(stock.de("cv-candidats").size).toBe(await nb(db, "select count(*) n from candidatures where cv_chemin is not null"));
  });
  it("une personne « En cours » peut être proposée sur une autre offre ; seules les offres Publiées sont proposées, par ordre alphabétique", async () => {
    const autre = await offrePubliee(db, { intitule: "Assistant(e) RH" });
    const { id } = await entrer("deux@example.org", false);
    expect((await reactiverVersOffre(RH, id, OK(offreCible))).statut).toBe("ok");
    expect((await reactiverVersOffre(RH, id, OK(autre))).statut).toBe("ok");
    const o = await offresPubliees(RH);
    expect(o.statut === "ok" && o.offres.map((x) => x.intitule)).toEqual([...(o.statut === "ok" ? o.offres.map((x) => x.intitule) : [])].sort((a, b) => a.localeCompare(b, "fr")));
    expect(o.statut === "ok" && o.offres.every((x) => ["Assistant(e) RH", "Chargé(e) de paie", "Gestionnaire paie"].includes(x.intitule))).toBe(true);
  });
  it("RG-VIV-08 point 6 : nouvelle candidature Refusée : la fiche redevient « Disponible », expiration inchangée", async () => {
    const { id } = await entrer("refusee@example.org", false);
    const expire = (await q(db, "select expire_le::text e from vivier_fiches where id=$1", [id]))[0].e;
    const carte = ((await reactiverVersOffre(RH, id, OK(offreCible))) as { carteId: string }).carteId;
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre candidat retenu',null,null)", [carte]);
    const fiche = await ficheVivier(RH, id);
    expect(fiche.statut === "ok" && fiche.fiche.etat).toEqual({ genre: "disponible" });
    expect((await q(db, "select expire_le::text e from vivier_fiches where id=$1", [id]))[0].e).toBe(expire);
  });
  it("RG-VIV-08 point 6 et RG-VIV-11 point 3 : nouvelle candidature « Intégré » : la fiche n'est plus visible et la purge supprime fiche et CV", async () => {
    const { id } = await entrer("integre@example.org");
    const chemin = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin as string;
    const carte = ((await reactiverVersOffre(RH, id, OK(await offrePubliee(db, { intitule: "Poste intégré" })))) as { carteId: string }).carteId;
    await db.query("update candidatures set colonne='Intégré', integre_le=now(), date_arrivee=public.date_du_jour_paris() where id=$1", [carte]);
    expect(await ficheVivier(RH, id)).toEqual({ statut: "refuse" });
    expect(await purgerVivier(JOUR)).toMatchObject({ purgees: 1, echecs: 0 });
    expect(await nb(db, "select count(*) n from vivier_fiches where id=$1", [id])).toBe(0);
    expect(stock.de("cv-vivier").has(chemin)).toBe(false);
    expect((await q(db, "select detail, fichier_supprime from journal_vivier where evenement='purge' and fiche_ref=$1", [id]))[0]).toEqual({ detail: "integration", fichier_supprime: "oui" });
    // la carte intégrée et son CV propre restent
    expect(stock.de("cv-candidats").has(String((await q(db, "select cv_chemin from candidatures where id=$1", [carte]))[0].cv_chemin))).toBe(true);
  });
  it("CT-VIV-26 : réactivation puis retrait de la fiche : la nouvelle carte garde son CV, la fiche disparaît, la candidature en cours continue", async () => {
    const { id } = await entrer("continue@example.org");
    const carte = ((await reactiverVersOffre(RH, id, OK(await offrePubliee(db, { intitule: "Poste continu" })))) as { carteId: string }).carteId;
    expect(await retirerDuVivier(RH, id)).toEqual({ statut: "ok" });
    const c = (await q(db, "select colonne, cv_chemin from candidatures where id=$1", [carte]))[0];
    expect(c.colonne).toBe("Nouveau");
    expect(stock.de("cv-candidats").has(String(c.cv_chemin))).toBe(true);
    expect(await nb(db, "select count(*) n from vivier_reactivations where carte_id=$1", [carte])).toBe(0);
  });
});

describe("Droits de la réactivation (rôle × vue) et visibilité pour le manager de l'offre", () => {
  it("1091 en vue manager ou collaborateur, 1002, 1094, 1004 : refus identiques, aucune carte créée", async () => {
    const { id } = await entrer("droitsreact@example.org", false);
    const avant = await nb(db, "select count(*) n from candidatures");
    for (const c of [ctxRec(1091, "RH_ADMIN", "manager", JOUR), ctxRec(1091, "RH_ADMIN", "collaborateur", JOUR), ctxRec(1002, "MANAGER", "manager", JOUR), ctxRec(1094, "MANAGER", "manager", JOUR), ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR)]) {
      expect(await reactiverVersOffre(c, id, OK(offreCible))).toEqual({ statut: "refuse" });
      expect(await offresPubliees(c)).toEqual({ statut: "refuse" });
    }
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
  });
  it("le manager rattaché (1002) voit la carte « Nouveau » de SON offre avec la source « Vivier », sans rien d'autre sur le vivier", async () => {
    const k = await kanbanDe(ctxRec(1002, "MANAGER", "manager", JOUR), offreCible);
    expect(k.statut).toBe("ok");
    const cartes = k.statut === "ok" ? k.kanban.cartes : [];
    expect(cartes.some((c) => c.source === "Vivier" && c.colonne === "Nouveau")).toBe(true);
    expect(JSON.stringify(k).replace(/"source":"Vivier"/g, "")).not.toMatch(/vivier/i);
  });
  it("RG-VIV-13, CT-VIV-17 : liste des offres et tableau d'une offre d'origine : aucune mention du vivier, aucun score, aucun compteur", async () => {
    const o = await listeOffres(RH);
    expect(JSON.stringify(o)).not.toMatch(/vivier|score|pertinence|correspond/i);
    const k = await kanbanDe(RH, offreOrigine);
    expect(JSON.stringify(k)).not.toMatch(/vivier|score|pertinence/i);
    const l = await listeVivier(RH);
    expect(JSON.stringify(l)).not.toMatch(/score|pertinence|pourcent|correspond/i);
  });
});

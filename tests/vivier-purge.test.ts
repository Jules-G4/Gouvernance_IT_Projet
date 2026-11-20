// @vitest-environment node
/**
 * Expiration, rappel de 30 jours et purge RÉELLE de la fiche et de son CV (RG-VIV-09, 10, 11 ; CT-VIV-22, 24, 25 ; D-110, V-06).
 * La date est INJECTÉE (base de test) : aucune donnée n'est modifiée à la main, aucune date de production n'est changée.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, carteRefusee, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { GET as cron } from "@/app/api/cron/vivier-purge/route";
import { config as configProxy } from "@/proxy";
import { adresseTemporaireCvVivier, ajouterAuVivier, controlesCoherenceVivier, ficheVivier, listeVivier, purgerVivier } from "@/lib/recrutement/vivier";

let db: PGlite;
let stock: ReturnType<typeof brancherClient>;
let offre: string;
const rh = (jour: string) => ctxRec(1091, "RH_ADMIN", "rh", jour);
const SAISIE = { accord: true, mode: "email", etiquettes: ["RH", "EMPLOYE"] };

beforeAll(async () => {
  db = await baseEntretiens();
  stock = brancherClient(db);
  offre = await offrePubliee(db);
}, 60000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); stock.echecsSuppression.clear(); });
const vider = async () => { await db.query("delete from vivier_reactivations"); await db.query("delete from vivier_fiches"); };
const entrer = async (email: string, cv = true) => {
  const carte = await carteRefusee(db, stock, offre, { cv, email });
  const r = await ajouterAuVivier(rh("2026-12-18"), carte, SAISIE);
  expect(r.statut).toBe("ok");
  return { carte, id: (r as { id: string }).id };
};

describe("RG-VIV-11 : purge à l'expiration (date injectée au 19/12/2028)", () => {
  it("le 18/12/2028 la fiche est encore lisible et rien n'est purgé ; le 19/12/2028 la fiche, le CV et la recherche ont disparu, la carte d'origine est inchangée", async () => {
    await vider();
    const { carte, id } = await entrer("purge@example.org");
    const chemin = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin as string;
    const avant = await q(db, "select colonne, motif_refus, commentaire_refus from candidatures where id=$1", [carte]);

    expect(await purgerVivier("2028-12-18")).toEqual({ purgees: 0, echecs: 0 });
    expect((await ficheVivier(rh("2028-12-18"), id)).statut).toBe("ok");
    expect(stock.de("cv-vivier").has(chemin)).toBe(true);

    expect(await purgerVivier("2028-12-19")).toEqual({ purgees: 1, echecs: 0 });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    expect(stock.de("cv-vivier").has(chemin)).toBe(false);
    expect(await ficheVivier(rh("2028-12-19"), id)).toEqual({ statut: "refuse" });
    const l = await listeVivier(rh("2028-12-19"), { etiquettes: ["RH"] });
    expect(l.statut === "ok" && l.vivier.lignes).toEqual([]);
    expect(l.statut === "ok" && l.vivier.purgees30).toBe(1);
    expect(await q(db, "select colonne, motif_refus, commentaire_refus from candidatures where id=$1", [carte])).toEqual(avant);
    expect(await controlesCoherenceVivier("2028-12-19")).toEqual({ expireesPresentes: 0, fichiersOrphelins: 0, fichiers: 0, fichesAvecCv: 0 });
  });
  it("CT-VIV-24 : la preuve de purge ne contient aucune donnée personnelle (identifiant opaque, auteur « Système », motif en code, résultats oui/non)", async () => {
    const j = await q(db, "select evenement, auteur_id, auteur_libelle, detail, fiche_supprimee, fichier_supprime, fiche_ref from journal_vivier where evenement='purge'");
    expect(j).toHaveLength(1);
    expect(j[0]).toMatchObject({ auteur_id: null, auteur_libelle: "Système", detail: "expiration", fiche_supprimee: true, fichier_supprime: "oui" });
    expect(String(j[0].fiche_ref)).toMatch(/^[0-9a-f-]{36}$/);
    const tout = JSON.stringify(await q(db, "select * from journal_vivier")).toLowerCase();
    for (const perso of ["benali", "karim", "purge@example.org", "06 00 00 00 00", "sirh", "cv-karim", ".pdf"]) expect(tout).not.toContain(perso);
  });
  it("V-06, CT-VIV-25 : tâche en retard (fichier impossible à supprimer) : la fiche expirée n'est ni affichée, ni cherchable, ni ouvrable ; la trace dit « non » puis la purge est rejouée", async () => {
    await vider();
    const { id } = await entrer("retard@example.org");
    const chemin = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin as string;
    stock.echecsSuppression.add(`cv-vivier/${chemin}`);
    expect(await purgerVivier("2028-12-19")).toEqual({ purgees: 0, echecs: 1 });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1); // la fiche n'est déclarée supprimée que si le fichier l'est
    expect((await q(db, "select fiche_supprimee, fichier_supprime from journal_vivier where evenement='purge_echec' order by id desc limit 1"))[0]).toEqual({ fiche_supprimee: false, fichier_supprime: "non" });
    expect((await controlesCoherenceVivier("2028-12-19")).expireesPresentes).toBe(1);
    // ... mais à la lecture, elle n'existe déjà plus
    const l = await listeVivier(rh("2028-12-19"));
    expect(l.statut === "ok" && l.vivier.lignes).toEqual([]);
    expect(l.statut === "ok" && l.vivier.total).toBe(0);
    expect(await ficheVivier(rh("2028-12-19"), id)).toEqual({ statut: "refuse" });
    expect(await adresseTemporaireCvVivier(rh("2028-12-19"), id)).toEqual({ statut: "refuse" });
    stock.echecsSuppression.clear();
    expect(await purgerVivier("2028-12-19")).toEqual({ purgees: 1, echecs: 0 });
    expect(await controlesCoherenceVivier("2028-12-19")).toMatchObject({ expireesPresentes: 0, fichiersOrphelins: 0 });
  });
  it("fiche sans CV : purgée avec « sans_cv » ; l'ouverture de l'onglet purge au passage", async () => {
    await vider();
    await entrer("sanscv@example.org", false);
    const l = await listeVivier(rh("2028-12-19"));
    expect(l.statut === "ok" && l.vivier.total).toBe(0);
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    expect((await q(db, "select fichier_supprime from journal_vivier where evenement='purge' order by id desc limit 1"))[0]).toEqual({ fichier_supprime: "sans_cv" });
  });
  it("le compteur « purgées » couvre les 30 derniers jours, sans nom", async () => {
    const a = await listeVivier(rh("2028-12-20"));
    const b = await listeVivier(rh("2029-01-17"));
    const c = await listeVivier(rh("2029-01-18"));
    // 3 purges le 19/12/2028 : encore comptées 29 jours plus tard, plus comptées au 30e jour
    expect([a, b, c].map((x) => (x.statut === "ok" ? x.vivier.purgees30 : -1))).toEqual([3, 3, 0]);
  });
});

describe("RG-VIV-10 : rappel 30 jours avant l'expiration (nombre seulement)", () => {
  it("expiration 18/12/2028 : aucun badge le 17/11/2028 ; le 18/11/2028 « Expire bientôt » et 1 fiche à signaler", async () => {
    await vider();
    await entrer("rappel@example.org", false);
    const veille = await listeVivier(rh("2028-11-17"));
    const jour = await listeVivier(rh("2028-11-18"));
    expect(veille.statut === "ok" && [veille.vivier.expirentBientot, veille.vivier.lignes[0].bientot]).toEqual([0, false]);
    expect(jour.statut === "ok" && [jour.vivier.expirentBientot, jour.vivier.lignes[0].bientot]).toEqual([1, true]);
    expect(JSON.stringify(jour.statut === "ok" ? { n: jour.vivier.expirentBientot } : {})).toBe('{"n":1}');
  });
});

describe("Tâche planifiée : route protégée par un secret (D-110)", () => {
  const appel = (entete?: string) => cron(new Request("https://exemple.test/api/cron/vivier-purge", { headers: entete ? { authorization: entete } : {} }));
  it("sans secret configuré, sans en-tête ou avec un mauvais secret : 401, rien n'est exécuté", async () => {
    await vider();
    await entrer("cron@example.org", false);
    delete process.env.CRON_SECRET;
    expect((await appel("Bearer x")).status).toBe(401);
    process.env.CRON_SECRET = "secret-de-test";
    expect((await appel()).status).toBe(401);
    expect((await appel("Bearer autre")).status).toBe(401);
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1);
  });
  it("avec le bon secret : 200, nombres seulement", async () => {
    process.env.CRON_SECRET = "secret-de-test";
    const r = await appel("Bearer secret-de-test");
    expect(r.status).toBe(200);
    expect(Object.keys(await r.json()).sort()).toEqual(["echecs", "purgees"]);
    delete process.env.CRON_SECRET;
  });
  it("la route de tâche planifiée est la seule hors du contrôle de session du proxy", () => {
    const m = new RegExp(`^${configProxy.matcher[0]}$`);
    expect(m.test("/api/cron/vivier-purge")).toBe(false);
    expect(m.test("/recrutement")).toBe(true);
    expect(m.test("/api/autre")).toBe(true);
  });
});

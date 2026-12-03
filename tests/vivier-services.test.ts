// @vitest-environment node
/**
 * Services du vivier branchés sur la vraie base PGlite et un stockage en mémoire (RG-VIV-01 à 08, 12, 14, 15 ; CT-VIV-01 à 23, 27).
 * Chaque refus est joué par rôle ET par vue : RH en vue RH seul ; 1091 en vue manager ou collaborateur, 1002, 1094, 1004 : refus identiques, aucune donnée.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, carteRefusee, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { ficheCandidat } from "@/lib/recrutement/fiche";
import {
  adresseTemporaireCvVivier, ajouterAuVivier, ficheVivier, listeVivier, modifierEtiquettes, renouvelerConsentement, retirerDuVivier,
} from "@/lib/recrutement/vivier";

let db: PGlite;
let stock: ReturnType<typeof brancherClient>;
let offre: string;
const JOUR = "2026-12-18";
const RH = ctxRec(1091, "RH_ADMIN", "rh", JOUR);
const SANS_DROIT: [string, ReturnType<typeof ctxRec>][] = [
  ["RH en vue manager", ctxRec(1091, "RH_ADMIN", "manager", JOUR)],
  ["RH en vue collaborateur", ctxRec(1091, "RH_ADMIN", "collaborateur", JOUR)],
  ["manager 1002 (rattaché à l'offre d'origine)", ctxRec(1002, "MANAGER", "manager", JOUR)],
  ["manager 1094 (supérieur de 1002)", ctxRec(1094, "MANAGER", "manager", JOUR)],
  ["collaborateur 1004", ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR)],
];
const SAISIE = { accord: true, mode: "email", etiquettes: ["RH", "EMPLOYE"] };

beforeAll(async () => {
  db = await baseEntretiens();
  stock = brancherClient(db);
  offre = await offrePubliee(db);
}, 60000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });

const reinitialiser = async () => {
  await db.query("delete from vivier_reactivations");
  await db.query("delete from vivier_fiches");
};

describe("RG-VIV-03, 04, 05 : entrée au vivier depuis une carte Refusée", () => {
  it("avec accord, mode et étiquettes : fiche créée, expiration +2 ans, date du consentement fixée par le serveur, carte d'origine inchangée", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre, { cv: true });
    const avant = await q(db, "select colonne, motif_refus, commentaire_refus, source from candidatures where id=$1", [carte]);
    // la demande contient des clés interdites (date, commentaire, motif, note) : elles sont ignorées (CT-VIV-08, 10)
    const r = await ajouterAuVivier(RH, carte, { ...SAISIE, consentement_le: "2020-01-01", date: "2020-01-01", commentaire: "x", motif: "y", note: "z" } as never);
    expect(r).toMatchObject({ statut: "ok", expireLe: "2028-12-18" });
    const f = (await q(db, "select consentement_le::text c, expire_le::text e, consentement_mode m, consentement_par p, etiquettes from vivier_fiches"))[0];
    expect(f).toMatchObject({ c: JOUR, e: "2028-12-18", m: "email", p: 1091, etiquettes: ["RH", "EMPLOYE"] });
    expect(await q(db, "select colonne, motif_refus, commentaire_refus, source from candidatures where id=$1", [carte])).toEqual(avant);
    const j = (await q(db, "select evenement, jour::text j, auteur_id, detail, nouvelle_valeur from journal_vivier where evenement='entree'"))[0];
    expect(j).toMatchObject({ j: JOUR, auteur_id: 1091, detail: "email", nouvelle_valeur: "2028-12-18" });
  });
  it("CT-VIV-07 : sans case cochée, sans mode : refus, aucune fiche", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre);
    expect(await ajouterAuVivier(RH, carte, { ...SAISIE, accord: false })).toMatchObject({ statut: "echec", code: "VIV_ACCORD" });
    expect(await ajouterAuVivier(RH, carte, { accord: true, etiquettes: ["RH"] })).toMatchObject({ statut: "echec", code: "VIV_MODE" });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
  });
  it("CT-VIV-11 : étiquette hors liste, 4 étiquettes, aucun domaine, deux niveaux : refus", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre);
    for (const [e, code] of [[["Sympathique"], "VIV_ETIQUETTE_INCONNUE"], [["RH", "IT", "LOG", "MKT"], "VIV_ETIQUETTES_TROP"], [["CADRE"], "VIV_DOMAINE"], [["RH", "TAM", "CADRE"], "VIV_ETIQUETTES_TROP"], [[], "VIV_DOMAINE"]] as [string[], string][]) {
      expect(await ajouterAuVivier(RH, carte, { ...SAISIE, etiquettes: e })).toMatchObject({ statut: "echec", code });
    }
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
  });
  it("CT-VIV-09 : carte active, carte Intégrée, doublon d'e-mail (même e-mail en majuscules sur une autre offre) : refus", async () => {
    await reinitialiser();
    const r = (await q(db, "select rec_creer_candidature($1,'LEGRAND','Paul','actif@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre]))[0].r as { id: string };
    expect(await ajouterAuVivier(RH, r.id, SAISIE)).toMatchObject({ statut: "echec", code: "VIV_CARTE_NON_REFUSEE" });
    const refusee = await carteRefusee(db, stock, offre, { email: "doublon@example.org" });
    expect((await ajouterAuVivier(RH, refusee, SAISIE)).statut).toBe("ok");
    const autreOffre = await offrePubliee(db, { intitule: "Autre poste" });
    const seconde = await carteRefusee(db, stock, autreOffre, { email: "DOUBLON@EXAMPLE.ORG" });
    expect(await ajouterAuVivier(RH, seconde, SAISIE)).toMatchObject({ statut: "echec", code: "VIV_DOUBLON", message: "Cette personne est déjà dans le vivier." });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1);
  });
  it("RG-VIV-05, 14 et CT-VIV-12 : la fiche ne contient ni motif, ni commentaire, ni note, ni historique ; aucun champ libre", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre, { cv: true });
    const id = ((await ajouterAuVivier(RH, carte, SAISIE)) as { id: string }).id;
    const r = await ficheVivier(RH, id);
    expect(r.statut).toBe("ok");
    const txt = JSON.stringify(r);
    for (const interdit of ["SECRET", "Compétences insuffisantes", "motif", "commentaire", "note", "historique"]) expect(txt.toLowerCase()).not.toContain(interdit.toLowerCase());
    const colonnes = (await q(db, "select column_name from information_schema.columns where table_name='vivier_fiches'")).map((c) => c.column_name as string);
    expect(colonnes.filter((c) => /motif|commentaire|note|observation/.test(c))).toEqual([]);
    if (r.statut === "ok") expect(r.fiche).toMatchObject({ nom: "BENALI", prenom: "Karim", competences: ["SIRH", "Recrutement"], offreOrigine: "Chargé(e) de paie", etat: { genre: "disponible" }, expireLe: "2028-12-18" });
  });
});

describe("RG-VIV-07 : liste et recherche (CT-VIV-13, 17, 18)", () => {
  it("ordre alphabétique, filtres combinés par ET, jamais d'e-mail ni de téléphone, aucun score", async () => {
    await reinitialiser();
    const a = await carteRefusee(db, stock, offre, { nom: "MARCHAND", prenom: "Léa", email: "lea@example.org" });
    const b = await carteRefusee(db, stock, offre, { nom: "BENALI", prenom: "Karim", email: "karim@example.org" });
    await ajouterAuVivier(RH, a, { ...SAISIE, etiquettes: ["IT", "TAM"] });
    await ajouterAuVivier(RH, b, { ...SAISIE, etiquettes: ["COMPTA", "EMPLOYE"] });
    const l = await listeVivier(RH);
    expect(l.statut).toBe("ok");
    if (l.statut !== "ok") return;
    expect(l.vivier.lignes.map((x) => x.nom)).toEqual(["BENALI", "MARCHAND"]);
    const txt = JSON.stringify(l);
    expect(txt).not.toMatch(/@|06 00|score|pertinence|pourcent/i);
    expect(Object.keys(l.vivier.lignes[0]).sort()).toEqual(["bientot", "etapeAtteinte", "etat", "etiquettes", "expireLe", "id", "nom", "offreOrigine", "offreOrigineId", "prenom"]); // D-206 : l étape atteinte s ajoute (jamais e-mail, téléphone, motif ni score)
    const filtre = async (f: Record<string, unknown>) => { const r = await listeVivier(RH, f); return r.statut === "ok" ? r.vivier.lignes.map((x) => x.nom) : null; };
    expect(await filtre({ etiquettes: ["COMPTA"] })).toEqual(["BENALI"]);
    expect(await filtre({ etiquettes: ["COMPTA", "TAM"] })).toEqual([]);
    // RG-VIV-07 amendée par RG-FIL-15 (D-111) : barre unique par mots entiers et débuts de mot (nom, prénom, compétences)
    expect(await filtre({ mots: " sirh " })).toEqual(["BENALI", "MARCHAND"]);
    expect(await filtre({ mots: "SIR" })).toEqual(["BENALI", "MARCHAND"]); // début de mot (avant : égalité exacte, rien)
    expect(await filtre({ mots: "IRH" })).toEqual([]); // milieu de mot : jamais
    expect(await filtre({ mots: "lea" })).toEqual(["MARCHAND"]);
    expect(await filtre({ offreId: offre })).toEqual(["BENALI", "MARCHAND"]);
    expect(await filtre({ mots: "zzz" })).toEqual([]);
  });
});

describe("V-01, V-05 : le CV du vivier est une copie propre, ouverte par adresse de 60 secondes", () => {
  it("copie dans un autre espace, retrait : le fichier du vivier disparaît, celui de la carte reste ; trace sans donnée personnelle", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre, { cv: true, email: "cv@example.org" });
    const cheminCarte = (await q(db, "select cv_chemin from candidatures where id=$1", [carte]))[0].cv_chemin as string;
    const id = ((await ajouterAuVivier(RH, carte, SAISIE)) as { id: string }).id;
    const cheminViv = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin as string;
    expect(cheminViv).not.toBe(cheminCarte);
    expect(stock.de("cv-vivier").has(cheminViv)).toBe(true);
    expect(stock.de("cv-candidats").has(cheminCarte)).toBe(true);
    const u = await adresseTemporaireCvVivier(RH, id);
    expect(u).toMatchObject({ statut: "ok" });
    expect((u as { url: string }).url).toContain("duree=60");
    expect(await retirerDuVivier(RH, id)).toEqual({ statut: "ok" });
    expect(stock.de("cv-vivier").has(cheminViv)).toBe(false);
    expect(stock.de("cv-candidats").has(cheminCarte)).toBe(true);
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    expect(await q(db, "select colonne from candidatures where id=$1", [carte])).toEqual([{ colonne: "Refusé" }]);
    expect(await adresseTemporaireCvVivier(RH, id)).toEqual({ statut: "refuse" });
  });
  it("RG-VIV-12 : si le fichier ne peut pas être supprimé, la fiche reste et la trace dit « non »", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre, { cv: true, email: "panne@example.org" });
    const id = ((await ajouterAuVivier(RH, carte, SAISIE)) as { id: string }).id;
    const chemin = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin as string;
    stock.echecsSuppression.add(`cv-vivier/${chemin}`);
    expect(await retirerDuVivier(RH, id)).toMatchObject({ statut: "echec", code: "VIV_FICHIER" });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1);
    expect((await q(db, "select fiche_supprimee, fichier_supprime from journal_vivier where evenement='purge_echec'"))[0]).toEqual({ fiche_supprimee: false, fichier_supprime: "non" });
    stock.echecsSuppression.clear();
    expect(await retirerDuVivier(RH, id)).toEqual({ statut: "ok" });
    expect(stock.de("cv-vivier").has(chemin)).toBe(false);
  });
  it("CV sous forme de lien : repris tel quel, sans fichier", async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre, { lienCv: "https://exemple.test/cv", email: "lien@example.org" });
    const id = ((await ajouterAuVivier(RH, carte, SAISIE)) as { id: string }).id;
    const r = await ficheVivier(RH, id);
    expect(r.statut === "ok" && r.fiche.cv).toEqual({ type: "lien", nom: null, lien: "https://exemple.test/cv" });
    expect(await adresseTemporaireCvVivier(RH, id)).toEqual({ statut: "refuse" });
  });
});

describe("RG-VIV-06, 10 : étiquettes et renouvellement", () => {
  it("modifier les étiquettes (tracé en codes) ; renouveler : nouvelle expiration depuis la date du jour", async () => {
    await reinitialiser();
    const id = ((await ajouterAuVivier(RH, await carteRefusee(db, stock, offre, { email: "ren@example.org" }), SAISIE)) as { id: string }).id;
    expect(await modifierEtiquettes(RH, id, ["Sympathique"])).toMatchObject({ statut: "echec", code: "VIV_ETIQUETTE_INCONNUE" });
    expect(await modifierEtiquettes(RH, id, ["IT", "CADRE"])).toEqual({ statut: "ok" });
    expect((await q(db, "select ancienne_valeur a, nouvelle_valeur n from journal_vivier where evenement='etiquettes'"))[0]).toEqual({ a: "RH,EMPLOYE", n: "IT,CADRE" });
    expect(await renouvelerConsentement(ctxRec(1091, "RH_ADMIN", "rh", "2028-12-10"), id, { accord: true, mode: "courrier" })).toEqual({ statut: "ok", expireLe: "2030-12-10" });
    expect(await renouvelerConsentement(RH, id, { accord: false, mode: "email" })).toMatchObject({ code: "VIV_ACCORD" });
    // une fiche expirée ne se renouvelle pas (RG-VIV-10 point 4)
    expect(await renouvelerConsentement(ctxRec(1091, "RH_ADMIN", "rh", "2030-12-11"), id, { accord: true, mode: "email" })).toEqual({ statut: "refuse" });
  });
});

describe("CT-VIV-01 à 06, 15, 19, 23, 27 : rôle × vue, appel direct des services", () => {
  let fiche: string;
  let idDepart = 0;
  beforeAll(async () => {
    await reinitialiser();
    const carte = await carteRefusee(db, stock, offre, { cv: true, email: "droits@example.org" });
    fiche = ((await ajouterAuVivier(RH, carte, SAISIE)) as { id: string }).id;
    idDepart = await nb(db, "select coalesce(max(id), 0) n from journal_vivier"); // le journal ne se supprime pas : on repère le point de départ
  });
  for (const [nom, c] of SANS_DROIT) {
    it(`${nom} : liste, fiche, CV, ajout, étiquettes, renouvellement, retrait refusés à l'identique, aucune donnée, rien de modifié`, async () => {
      const avant = { fiches: await q(db, "select * from vivier_fiches"), cartes: await nb(db, "select count(*) n from candidatures") };
      const carte = (await q(db, "select id from candidatures where colonne='Refusé' limit 1"))[0].id as string;
      const reponses = [
        await listeVivier(c), await ficheVivier(c, fiche), await adresseTemporaireCvVivier(c, fiche), await ajouterAuVivier(c, carte, { ...SAISIE }),
        await modifierEtiquettes(c, fiche, ["IT"]), await renouvelerConsentement(c, fiche, { accord: true, mode: "email" }), await retirerDuVivier(c, fiche),
        await listeVivier(c, { etiquettes: ["RH"] }), await ficheVivier(c, "pas-un-identifiant"),
      ];
      for (const r of reponses) expect(r).toEqual({ statut: "refuse" });
      expect(await q(db, "select * from vivier_fiches")).toEqual(avant.fiches);
      expect(await nb(db, "select count(*) n from candidatures")).toBe(avant.cartes);
      expect(stock.de("cv-vivier").size).toBeGreaterThan(0);
    });
  }
  it("CT-VIV-23, 27 : les accès refusés sont tracés avec l'action seulement, et le journal ne contient aucune donnée de personne", async () => {
    const l = await q(db, "select evenement, auteur_id, detail from journal_vivier where evenement='acces_refuse' and id > $1", [idDepart]);
    expect(l.length).toBeGreaterThan(0);
    expect(l.every((x) => typeof x.detail === "string" && /^vivier_/.test(x.detail as string))).toBe(true);
    const tout = JSON.stringify(await q(db, "select * from journal_vivier")).toLowerCase();
    for (const perso of ["benali", "karim", "droits@example.org", "06 00 00 00 00", "sirh", "cv-karim", ".pdf"]) expect(tout).not.toContain(perso);
  });
  it("CT-VIV-28 : le journal ne se modifie ni ne se supprime", async () => {
    await expect(db.query("update journal_vivier set detail='x'")).rejects.toThrow(/non modifiable/);
    await expect(db.query("delete from journal_vivier")).rejects.toThrow(/non modifiable/);
  });
  it("CT-VIV-06 : la fiche candidat ne parle du vivier qu'au RH en vue RH, sur une carte Refusée", async () => {
    const carte = (await q(db, "select origine.id from candidatures origine join vivier_fiches f on f.carte_origine_id = origine.id limit 1"))[0].id as string;
    const rh = await ficheCandidat(RH, carte);
    expect(rh.statut === "ok" && rh.fiche.vivier).toEqual({ genre: "dedans", jusqua: "2028-12-18" });
    const manager = await ficheCandidat(ctxRec(1002, "MANAGER", "manager", JOUR), carte);
    expect(manager.statut).toBe("ok");
    expect(JSON.stringify(manager)).not.toMatch(/vivier/i);
    const rhVueManager = await ficheCandidat(ctxRec(1091, "RH_ADMIN", "manager", JOUR), carte);
    expect(JSON.stringify(rhVueManager)).not.toMatch(/vivier/i);
    const active = (await q(db, "select rec_creer_candidature($1,'X','Y','active@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre]))[0].r as { id: string };
    const fa = await ficheCandidat(RH, active.id);
    expect(fa.statut === "ok" && "vivier" in fa.fiche).toBe(false);
  });
});

describe("Données de l'import : aucune donnée réelle", () => {
  it("les identités du test sont fictives (adresses en example.org)", async () => {
    const e = await q(db, "select email from vivier_fiches");
    expect(e.every((x) => String(x.email).endsWith("@example.org"))).toBe(true);
  });
});

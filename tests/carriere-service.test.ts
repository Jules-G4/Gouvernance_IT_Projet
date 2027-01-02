// @vitest-environment node
/**
 * Site carrière : services serveur de bout en bout sur la base embarquée (RG-CAR-01 à 20 ; CT-CAR-02 à 10, 12 à 14, 17, 21, 24, 29, 30 ; D-122).
 * Le faux client reproduit la clé de service : les mêmes fonctions SQL et le même stockage privé simulé que le serveur.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, nb, offrePubliee, PDF, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-real-ip": "198.51.100.23" }) }));

import { actionDeposer } from "@/app/carrieres/actions";
import { deposer, offrePublique, offresPubliques, type EntreeDepot } from "@/lib/carriere/service";
import { fabriquerJeton } from "@/lib/carriere/jeton";
import { VERSION_TEXTE_COURANTE } from "@/lib/carriere/texte-information";
import { MSG_CAR } from "@/lib/carriere/messages";
import { effacerALaDemande, purgerCarriere } from "@/lib/carriere/purge";
import { cartesNonConsultees, doublonsEcartes, marquerConsultee, nouvellesParOffre, signauxNouvellesCandidatures } from "@/lib/carriere/signaux";
import { kanbanDe } from "@/lib/recrutement/candidats";
import { adresseTemporaireCv, ficheCandidat } from "@/lib/recrutement/fiche";
import { statistiques } from "@/lib/recrutement/statistiques";

const SECRET = "secret-de-test-carriere";
// D-124 (ANO-CAR-04) : le dépôt ne s'ouvre qu'avec AUSSI l'hébergeur du site, l'hébergeur de la base et la région.
const ENV = {
  CARRIERE_DEPOT_ACTIF: "oui", CARRIERE_RESPONSABLE: "Organisation test", CARRIERE_EMAIL_RH: "rh@example.org", CARRIERE_SECRET: SECRET,
  CARRIERE_HEBERGEUR_SITE: "Hébergeur test du site", CARRIERE_HEBERGEUR_BASE: "Hébergeur test de la base", CARRIERE_REGION: "Région test",
};
const T0 = Date.parse("2026-12-16T09:00:00+01:00");
const MAINTENANT = T0 + 10_000;
const OPTIONS = { maintenant: () => MAINTENANT, plancherMs: 0, alea: (n: number) => Math.floor(Math.random() * n) };

let db: PGlite;
let stock: ReturnType<typeof brancherClient>;
let offre: string;
let refOffre: string;
let n = 0;

const pdf = { nom: "cv-samir-test.pdf", type: "application/pdf", octets: PDF };
const refDe = async (id: string) => String((await q(db, "select reference_publique r from offres_emploi where id=$1", [id]))[0].r);
const entree = (email: string, o: Partial<EntreeDepot> & { ref?: string; saisie?: Record<string, unknown>; ouvert?: number } = {}): EntreeDepot => ({
  jeton: fabriquerJeton(SECRET, { reference: o.ref ?? refOffre, version: VERSION_TEXTE_COURANTE, ouvertLe: o.ouvert ?? T0 }),
  // D-123 : le CV est OBLIGATOIRE ; par défaut un envoi de test porte un PDF valide, un test « sans CV » passe explicitement fichier: null.
  piege: "", ip: o.ip ?? `10.0.0.${++n}`, fichier: pdf,
  saisie: { nom: "TEST", prenom: "Samir", email, telephone: "", message: "", case: true, ...(o.saisie ?? {}) },
  ...(o.fichier !== undefined ? { fichier: o.fichier } : {}), ...(o.piege !== undefined ? { piege: o.piege } : {}), ...(o.ip ? { ip: o.ip } : {}), ...(o.jeton !== undefined ? { jeton: o.jeton } : {}),
});
const compte = (sql = "select count(*) n from candidatures where source='Site carrière'") => nb(db, sql);

beforeAll(async () => {
  db = await baseEntretiens();
  stock = brancherClient(db);
  offre = await offrePubliee(db, { date_cloture: "2099-12-31" });
  refOffre = await refDe(offre);
}, 60000);
afterAll(async () => { await db.close(); });
beforeEach(() => { for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v); });
afterEach(() => { vi.unstubAllEnvs(); });

describe("D-122 : interrupteur de sécurité", () => {
  it("par défaut (aucune variable) : le dépôt est refusé « indisponible » et RIEN n'est enregistré (ni carte, ni fichier, ni compteur)", async () => {
    vi.unstubAllEnvs();
    for (const k of Object.keys(ENV)) vi.stubEnv(k, "");
    const avant = [await compte(), await compte("select count(*) n from carriere_limites"), stock.de("cv-candidats").size];
    expect(await deposer(entree("rien@example.org", { fichier: pdf }), OPTIONS)).toEqual({ statut: "indisponible" });
    expect([await compte(), await compte("select count(*) n from carriere_limites"), stock.de("cv-candidats").size]).toEqual(avant);
  });
  it("chaque variable manquante ferme le dépôt (interrupteur, responsable, adresse RH, hébergeur du site, hébergeur de la base, région, secret) ; D-124 : même réponse pour tous les motifs", async () => {
    for (const k of Object.keys(ENV)) {
      vi.stubEnv(k, "");
      expect(await deposer(entree("rien@example.org"), OPTIONS)).toEqual({ statut: "indisponible" });
      vi.stubEnv(k, ENV[k as keyof typeof ENV]);
    }
    expect(await compte("select count(*) n from candidatures where email='rien@example.org'")).toBe(0);
  });
  it("les offres restent lisibles même quand le dépôt est fermé", async () => {
    vi.unstubAllEnvs();
    expect((await offresPubliques("2026-12-16")).some((o) => o.reference === refOffre)).toBe(true);
  });
});

describe("RG-CAR-01 à 04 : lecture publique", () => {
  it("la liste et le détail ne renvoient que les champs publics, avec le service en libellé", async () => {
    const l = await offresPubliques("2026-12-16");
    const o = l.find((x) => x.reference === refOffre)!;
    expect(Object.keys(o).sort()).toEqual(["contrat", "dateCloture", "datePublication", "intitule", "reference", "service"]);
    expect(o.service).toBe("Ressources humaines");
    const d = (await offrePublique(refOffre, "2026-12-16"))!;
    expect(Object.keys(d).sort()).toEqual(["competences", "contrat", "dateCloture", "datePublication", "description", "intitule", "profil", "reference", "service"]);
    expect(JSON.stringify([l, d])).not.toMatch(/FRANCOIS|1002|Employé|poste_reference|id_manager|Gestionnaire paie/);
    expect(JSON.stringify([l, d])).not.toContain(offre);
  });
  it("une offre inexistante, mal formée, avec l'identifiant interne ou non publiée : MÊME réponse (null)", async () => {
    const brouillon = (await q(db, "select rec_enregistrer_offre(null, '{\"intitule\":\"Secret brouillon\"}'::jsonb, 1091, 'RH') r"))[0].r as { id: string };
    const refB = await refDe(brouillon.id);
    const reponses = await Promise.all([refB, "0".repeat(32), "abc", offre, "", undefined, null, 12].map((r) => offrePublique(r, "2026-12-16")));
    expect(reponses.every((r) => r === null)).toBe(true);
  });
});

describe("RG-CAR-05 à 13, 16 : dépôt accepté", () => {
  it("carte « Nouveau », source « Site carrière », CV au nom aléatoire dans l'espace privé, accusé avec référence, date et heure de Paris", async () => {
    const r = await deposer(entree("SAMIR.TEST@Example.org", { fichier: pdf, saisie: { message: "Je suis intéressé par le poste.", telephone: "+33 6 39 98 12 34" } }), OPTIONS);
    expect(r.statut).toBe("recu");
    if (r.statut !== "recu") return;
    expect(r.intitule).toBe("Chargé(e) de paie");
    expect(r.reference).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(r.quand.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(r.quand.heure).toMatch(/^\d{2}:\d{2}$/);
    const c = (await q(db, "select * from candidatures where email='samir.test@example.org'"))[0];
    expect(c).toMatchObject({ source: "Site carrière", colonne: "Nouveau", message_candidat: "Je suis intéressé par le poste.", telephone: "+33 6 39 98 12 34", cv_type: "pdf", cv_nom: "CV de Samir TEST", reference_candidature: r.reference, info_version: 6 });
    const chemin = String(c.cv_chemin);
    expect(chemin).toMatch(/^carriere\/[0-9a-f]{48}\.pdf$/);
    expect(chemin).not.toMatch(/samir|test|cv-samir/i);
    expect(chemin).not.toContain(offre);
    expect(stock.de("cv-candidats").get(chemin)).toEqual(PDF);
    expect(await q(db, "select auteur_libelle, auteur_id from historique_candidature where candidature_id=$1", [c.id])).toEqual([{ auteur_libelle: "Système (site carrière)", auteur_id: null }]);
  });
  it("les valeurs imposées par le navigateur (colonne, source, statut, auteur, date, version) sont ignorées", async () => {
    const r = await deposer(entree("malin@example.org", { saisie: { colonne: "Intégré", source: "Interne", statut: "refuse", auteur: 1091, date_candidature: "2020-01-01", collaborateur_id: 1004, info_version: 99 } }), OPTIONS);
    expect(r.statut).toBe("recu");
    expect((await q(db, "select colonne, source, collaborateur_id, info_version, date_candidature::text d from candidatures where email='malin@example.org'"))[0]).toMatchObject({ colonne: "Nouveau", source: "Site carrière", collaborateur_id: null, info_version: 6 });
    expect((await q(db, "select date_candidature::text d from candidatures where email='malin@example.org'"))[0].d).not.toBe("2020-01-01");
  });
});

describe("RG-CAR-05 à 08 : refus de champs, rien n'est enregistré", () => {
  const rien = async (email: string) => {
    expect(await compte(`select count(*) n from candidatures where email='${email}'`)).toBe(0);
  };
  it("case non cochée, e-mail invalide, nom en formule, message trop long, ligne en formule, mot sensible : erreurs champ par champ, aucune carte, aucun fichier", async () => {
    const fichiers = stock.de("cv-candidats").size;
    const r = await deposer(entree("pas.bon", { fichier: pdf, saisie: { case: false, nom: "=CMD", message: "ok\n-ligne" } }), OPTIONS);
    expect(r.statut).toBe("champs");
    if (r.statut === "champs") {
      expect(Object.keys(r.erreurs).sort()).toEqual(["case", "email", "message", "nom"]);
      expect(r.retireCv).toBe(false);
    }
    expect(stock.de("cv-candidats").size).toBe(fichiers);
    await rien("pas.bon");
    expect((await deposer(entree("long@example.org", { saisie: { message: "a".repeat(1001) } }), OPTIONS)).statut).toBe("champs");
    expect((await deposer(entree("sensible@example.org", { saisie: { message: "Je suis en arrêt maladie" } }), OPTIONS)).statut).toBe("champs");
    await rien("long@example.org"); await rien("sensible@example.org");
  });
  it("CV : .docx, image renommée, 2,5 Mo, chiffré, avec JavaScript : refusés, CV retiré, rien conservé", async () => {
    const fichiers = stock.de("cv-candidats").size;
    const essais = [
      { nom: "cv.docx", type: "application/vnd.openxmlformats", octets: PDF },
      { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]) },
      { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0), taille: Math.round(2.5 * 1024 * 1024) },
      { nom: "cv.pdf", type: "application/pdf", octets: new TextEncoder().encode("%PDF-1.4\n/Encrypt 1 0 R") },
      { nom: "cv.pdf", type: "application/pdf", octets: new TextEncoder().encode("%PDF-1.4\n/OpenAction /JavaScript") },
    ];
    for (const f of essais) {
      const r = await deposer(entree("cv.refuse@example.org", { fichier: f }), OPTIONS);
      expect(r.statut).toBe("champs");
      if (r.statut === "champs") { expect(r.retireCv).toBe(true); expect(r.erreurs.cv).toBeTruthy(); }
    }
    expect(stock.de("cv-candidats").size).toBe(fichiers);
    await rien("cv.refuse@example.org");
  });
});

describe("D-123 : CV obligatoire côté serveur (RG-CAR-06 point 1 ; CT-CAR-21, 31, 32, 33, 34)", () => {
  const MO = 1024 * 1024;
  /** PDF minimal valide, complété par des espaces jusqu'à la taille voulue (octets réellement reçus). */
  const pdfDeTaille = (n: number) => { const o = new Uint8Array(n).fill(0x20); o.set(new TextEncoder().encode("%PDF-1.4\n"), 0); return o; };
  const compteurs = async () => ({
    cartes: await nb(db, "select count(*) n from candidatures"),
    historique: await nb(db, "select count(*) n from historique_candidature"),
    signaux: await nb(db, "select count(*) n from carriere_ecartes") + await nb(db, "select count(*) n from carriere_consultations"),
    journal: await nb(db, "select count(*) n from journal_recrutement"),
    fichiers: stock.de("cv-candidats").size,
  });
  const sansCv = [
    ["champ absent (appel direct sans le champ fichier)", null],
    ["fichier non choisi (nom vide, 0 octet)", { nom: "", type: "application/octet-stream", octets: new Uint8Array(0) }],
    ["fichier cv.pdf de 0 octet", { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0) }],
    ["fichier de 0 octet annoncé comme tel (taille 0)", { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0), taille: 0 }],
  ] as const;

  it("CT-CAR-31 : sans CV (absent, non choisi, 0 octet) : refusé côté serveur, message M-CAR-15 (a), CV non « retiré », valeurs à conserver", async () => {
    for (const [nom, f] of sansCv) {
      const r = await deposer(entree("sans.cv@example.org", { fichier: f }), OPTIONS);
      expect(r, nom).toEqual({ statut: "champs", erreurs: { cv: "Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature." }, retireCv: false });
    }
    expect(await compte("select count(*) n from candidatures where email='sans.cv@example.org'")).toBe(0);
  });
  it("CT-CAR-31 : toutes les erreurs sont listées ensemble (CV manquant + e-mail invalide + case non cochée)", async () => {
    const r = await deposer(entree("pas.valide", { fichier: null, saisie: { case: false } }), OPTIONS);
    expect(r.statut).toBe("champs");
    if (r.statut === "champs") expect(Object.keys(r.erreurs).sort()).toEqual(["case", "cv", "email"]);
  });
  it("CT-CAR-31 : les refus d'un CV non PDF, trop lourd, chiffré ou actif restent inchangés (messages d'avant D-123)", async () => {
    const m = async (f: EntreeDepot["fichier"]) => { const r = await deposer(entree("inchange@example.org", { fichier: f }), OPTIONS); return r.statut === "champs" ? r.erreurs.cv : r.statut; };
    expect(await m({ nom: "cv.docx", type: "application/vnd.openxmlformats", octets: PDF })).toBe("Seuls les fichiers PDF sont acceptés (2 Mo au plus).");
    expect(await m({ nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0), taille: Math.round(2.5 * MO) })).toBe("Ce fichier fait 2,5 Mo : c'est trop lourd. Choisissez un PDF de 2 Mo au plus.");
    expect(await m({ nom: "cv.pdf", type: "application/pdf", octets: new TextEncoder().encode("%PDF-1.4\n/Encrypt 1 0 R") })).toBe("Ce fichier ne peut pas être lu. Choisissez un autre PDF, sans mot de passe.");
    expect(await m({ nom: "cv.pdf", type: "application/pdf", octets: new TextEncoder().encode("%PDF-1.4\n/JavaScript") })).toBe(MSG_CAR.CV_ACTIF);
    // un PDF dont le contenu est vide de page lisible (mais de plus de 0 octet) garde « Ce fichier ne peut pas être lu. »
    expect(await m({ nom: "cv.pdf", type: "application/pdf", octets: new TextEncoder().encode("%PDF-/Encrypt") })).toContain("Ce fichier ne peut pas être lu.");
  });
  it("CT-CAR-32 : 2 Mo pile (2 097 152 octets) accepté ; 2 Mo + 1 octet et 2,5 Mo refusés, aucun fichier écrit", async () => {
    const fichiers = stock.de("cv-candidats").size;
    expect((await deposer(entree("deux.mo@example.org", { fichier: { nom: "cv.pdf", type: "application/pdf", octets: pdfDeTaille(2 * MO) } }), OPTIONS)).statut).toBe("recu");
    expect(stock.de("cv-candidats").size).toBe(fichiers + 1);
    expect(await compte("select count(*) n from candidatures where email='deux.mo@example.org'")).toBe(1);
    const apres = stock.de("cv-candidats").size;
    for (const t of [2 * MO + 1, Math.round(2.5 * MO)]) {
      const r = await deposer(entree("trop.gros@example.org", { fichier: { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0), taille: t } }), OPTIONS);
      expect(r.statut).toBe("champs");
      if (r.statut === "champs") expect(r.erreurs.cv).toContain("trop lourd");
    }
    expect(stock.de("cv-candidats").size).toBe(apres);
    expect(await compte("select count(*) n from candidatures where email='trop.gros@example.org'")).toBe(0);
  });
  it("CT-CAR-33 : après chaque refus (sans CV, 0 octet, non PDF, trop gros) : mêmes nombres de cartes, d'historiques, de signaux, de lignes de journal et de fichiers", async () => {
    const avant = await compteurs();
    for (const f of [null, { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0) }, { nom: "cv.docx", type: "application/msword", octets: PDF },
      { nom: "cv.pdf", type: "application/pdf", octets: new Uint8Array(0), taille: 3 * MO }]) {
      expect((await deposer(entree("rien.apres.refus@example.org", { fichier: f }), OPTIONS)).statut).toBe("champs");
    }
    expect(await compteurs()).toEqual(avant);
    await q(db, "select 1");
  });
  it("D-123 : « CV manquant » AVANT le contrôle de doublon : un envoi sans CV avec l'e-mail d'une candidature existante ne révèle rien (même refus, aucun signal de doublon)", async () => {
    expect((await deposer(entree("deja.la@example.org"), OPTIONS)).statut).toBe("recu");
    const avant = await compteurs();
    const doublonsAvant = await nb(db, "select count(*) n from carriere_ecartes where code='doublon'");
    const sans = await deposer(entree("DEJA.LA@example.org", { fichier: null }), OPTIONS);
    const autre = await deposer(entree("jamais.vu@example.org", { fichier: null }), OPTIONS);
    expect(sans).toEqual(autre); // strictement la même réponse que pour n'importe quel visiteur
    expect(sans.statut).toBe("champs");
    expect(await nb(db, "select count(*) n from carriere_ecartes where code='doublon'")).toBe(doublonsAvant);
    expect(await compteurs()).toEqual(avant);
  });
  it("CT-CAR-31 : par l'action serveur (formulaire contourné) : champ « cv » absent, texte à la place du fichier, fichier de 0 octet : tous refusés, rien d'enregistré", async () => {
    const avant = await compteurs();
    const formulaire = (cv: unknown | undefined, email: string) => {
      const fd = new FormData();
      for (const [k, v] of Object.entries({ nom: "TEST", prenom: "Samir", email, telephone: "", message: "", case: "on", site_web: "" })) fd.set(k, v);
      fd.set("jeton", fabriquerJeton(SECRET, { reference: refOffre, version: VERSION_TEXTE_COURANTE, ouvertLe: Date.now() - 10_000 }));
      if (cv !== undefined) fd.set("cv", cv as string | Blob);
      return fd;
    };
    for (const cv of [undefined, "du texte à la place du fichier", new File([], "cv.pdf", { type: "application/pdf" })]) {
      const r = await actionDeposer(formulaire(cv, "action.sans.cv@example.org"));
      expect(r).toMatchObject({ statut: "champs", erreurs: { cv: "Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature." } });
    }
    expect(await compteurs()).toEqual(avant);
    // avec un vrai PDF, le même appel est accepté (contrôle témoin)
    expect((await actionDeposer(formulaire(new File([PDF], "cv.pdf", { type: "application/pdf" }), "action.avec.cv@example.org"))).statut).toBe("recu");
  });
  it("CT-CAR-34 (D-124, D-185, D-208, version 6) : la carte porte la version 6 ; un formulaire ouvert avec une ancienne version (1 à 5) est refusé (rien enregistré) ; une version forcée dans la saisie est ignorée", async () => {
    const ok = await deposer(entree("v3@example.org", { saisie: { info_version: 1, version: 1 } }), OPTIONS);
    expect(ok.statut).toBe("recu");
    expect(await nb(db, "select count(*) n from candidatures where email='v3@example.org' and info_version=6")).toBe(1);
    const avant = await compteurs();
    for (const v of [1, 2, 3, 4, 5]) {
      const ancien = fabriquerJeton(SECRET, { reference: refOffre, version: v, ouvertLe: T0 });
      expect(await deposer(entree(`v${v}.ancien@example.org`, { jeton: ancien }), OPTIONS)).toEqual({ statut: "probleme" });
    }
    expect(await compteurs()).toEqual(avant);
  });
});

describe("RG-CAR-11 : antispam (CT-CAR-12 à 14, 16)", () => {
  it("champ-piège rempli, envoi 2 secondes après l'ouverture, jeton falsifié : MÊME message « trop de demandes », aucune carte", async () => {
    expect(await deposer(entree("piege@example.org", { piege: "http://spam" }), OPTIONS)).toEqual({ statut: "limite" });
    expect(await deposer(entree("rapide@example.org", { ouvert: MAINTENANT - 2000 }), OPTIONS)).toEqual({ statut: "limite" });
    expect(await deposer(entree("faux@example.org", { jeton: "x.1.1.zz" }), OPTIONS)).toEqual({ statut: "limite" });
    const autre = fabriquerJeton("autre-secret", { reference: refOffre, version: VERSION_TEXTE_COURANTE, ouvertLe: T0 });
    expect(await deposer(entree("faux2@example.org", { jeton: autre }), OPTIONS)).toEqual({ statut: "limite" });
    expect(await compte("select count(*) n from candidatures where email in ('piege@example.org','rapide@example.org','faux@example.org','faux2@example.org')")).toBe(0);
  });
  it("une page restée ouverte plus de 24 h : « problème, réessayez » (rien enregistré)", async () => {
    expect(await deposer(entree("vieux@example.org", { ouvert: MAINTENANT - 25 * 3600 * 1000 }), OPTIONS)).toEqual({ statut: "probleme" });
  });
  it("5 envois par heure et par poste, REFUS COMPRIS : le 6e est refusé même s'il est valide ; compteur haché, sans adresse en clair", async () => {
    const ip = "203.0.113.77";
    for (let i = 0; i < 5; i++) expect((await deposer(entree(`poste${i}@example.org`, { ip, saisie: { case: false } }), OPTIONS)).statut).toBe("champs");
    expect(await deposer(entree("poste6@example.org", { ip }), OPTIONS)).toEqual({ statut: "limite" });
    expect(await compte("select count(*) n from candidatures where email='poste6@example.org'")).toBe(0);
    const stockees = JSON.stringify(await q(db, "select * from carriere_limites"));
    expect(stockees).not.toContain("203.0.113.77");
    expect(stockees).not.toMatch(/example\.org/);
  });
  it("3 candidatures acceptées par 24 h pour une même adresse, toutes offres confondues : la 4e est refusée avec le message générique", async () => {
    const refs = [];
    for (const t of ["Annexe A", "Annexe B", "Annexe C", "Annexe D"]) refs.push(await refDe(await offrePubliee(db, { intitule: t })));
    for (const r of refs.slice(0, 3)) expect((await deposer(entree("trois@example.org", { ref: r }), OPTIONS)).statut).toBe("recu");
    expect(await deposer(entree("trois@example.org", { ref: refs[3] }), OPTIONS)).toEqual({ statut: "limite" });
    expect(await compte("select count(*) n from candidatures where email='trois@example.org'")).toBe(3);
  });
});

describe("RG-CAR-09, 10 ; CT-CAR-05, 08, 17 : doublon neutre et offre fermée", () => {
  it("doublon (même e-mail en majuscules, autre CV) : AUCUNE carte, AUCUN fichier, MÊME forme de réponse qu'un envoi accepté", async () => {
    const ok = await deposer(entree("doublon@example.org"), OPTIONS);
    const fichiers = stock.de("cv-candidats").size;
    const avant = await compte();
    const d = await deposer(entree("DOUBLON@EXAMPLE.ORG", { fichier: pdf }), OPTIONS);
    expect(d.statut).toBe("recu");
    expect(Object.keys(d).sort()).toEqual(Object.keys(ok).sort());
    if (d.statut === "recu" && ok.statut === "recu") {
      expect(d.intitule).toBe(ok.intitule);
      expect(d.reference).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
      expect(d.reference).not.toBe(ok.reference);
      expect(await compte("select count(*) n from candidatures where reference_candidature=$$" + d.reference + "$$")).toBe(0); // E-03
    }
    expect(await compte()).toBe(avant);
    expect(stock.de("cv-candidats").size).toBe(fichiers);
  });
  it("doublon avec la carte saisie à la main par le RH (Léa MARCHAND) : message neutre, carte de Léa inchangée", async () => {
    await db.query("select rec_creer_candidature($1,'MARCHAND','Léa','lea.marchand@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1002,'A F')", [offre]);
    const d = await deposer(entree("LEA.MARCHAND@example.org"), OPTIONS);
    expect(d.statut).toBe("recu");
    expect(await compte("select count(*) n from candidatures where lower(email)='lea.marchand@example.org'")).toBe(1);
    expect((await q(db, "select source, nom from candidatures where lower(email)='lea.marchand@example.org'"))[0]).toEqual({ source: "LinkedIn", nom: "MARCHAND" });
  });
  it("RG-CAR-09 : offre pourvue, annulée ou clôturée au moment de l'envoi : refus en bloc, aucune carte ni fichier", async () => {
    // la base croit être le 16/12/2026 : la clôture du scénario ne doit pas dépendre du jour où les tests tournent
    await db.exec(`create or replace function public.date_du_jour_paris() returns date language sql stable as $$ select date '2026-12-16' $$`);
    const o = await offrePubliee(db, { intitule: "Offre qui ferme", date_cloture: "2026-12-30" });
    const ref = await refDe(o);
    const fichiers = stock.de("cv-candidats").size;
    // clôture dépassée à l'instant de l'envoi (le 31/12/2026)
    const apres = Date.parse("2026-12-31T10:00:00+01:00");
    expect(await deposer(entree("tard@example.org", { ref, fichier: pdf, ouvert: apres - 10_000 }), { ...OPTIONS, maintenant: () => apres })).toEqual({ statut: "offre_fermee" });
    await db.query("select rec_annuler_offre($1, 1091, 'RH')", [o]);
    expect(await deposer(entree("annule@example.org", { ref, fichier: pdf }), OPTIONS)).toEqual({ statut: "offre_fermee" });
    expect(await compte("select count(*) n from candidatures where email in ('tard@example.org','annule@example.org')")).toBe(0);
    expect(stock.de("cv-candidats").size).toBe(fichiers);
    await db.exec(`create or replace function public.date_du_jour_paris() returns date language sql stable as $$ select (now() at time zone 'Europe/Paris')::date $$`);
  });
  it("RG-CAR-09 point 5 : échec du dépôt du fichier → la carte est retirée, message « problème », rien n'est conservé", async () => {
    const base = (globalThis as unknown as { __client: Record<string, unknown> }).__client;
    (globalThis as unknown as { __client: unknown }).__client = { ...base, storage: { from: () => ({ upload: async () => ({ error: new Error("panne") }) }) } };
    try {
      expect(await deposer(entree("panne@example.org", { fichier: pdf }), OPTIONS)).toEqual({ statut: "probleme" });
      expect(await compte("select count(*) n from candidatures where email='panne@example.org'")).toBe(0);
    } finally { (globalThis as unknown as { __client: unknown }).__client = base; }
  });
});

describe("RG-CAR-14, 18 ; CT-CAR-09 à 11 : signaux, repère, effacement, droits des rôles", () => {
  const rh = (j = "2026-12-20") => ctxRec(1091, "RH_ADMIN", "rh", j);
  const mgr = ctxRec(1002, "MANAGER", "manager", "2026-12-20");
  const autreMgr = ctxRec(1094, "MANAGER", "manager", "2026-12-20");
  const collab = ctxRec(1004, "COLLABORATEUR", "collaborateur", "2026-12-20");
  let carte: string;
  let off: string;

  beforeAll(async () => {
    for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
    off = await offrePubliee(db, { intitule: "Offre signaux", date_cloture: "2099-12-31" });
    const r = await deposer(entree("signal.rh@example.org", { ref: await refDe(off), fichier: pdf, saisie: { message: "Bonjour" } }), OPTIONS);
    expect(r.statut).toBe("recu");
    carte = String((await q(db, "select id from candidatures where email='signal.rh@example.org'"))[0].id);
  });

  it("RH_ADMIN et manager rattaché voient « 1 nouvelle candidature » pour l'offre, sans nom ; manager non rattaché et collaborateur : rien", async () => {
    const attendu = { offreId: off, intitule: "Offre signaux", nombre: 1 };
    expect((await signauxNouvellesCandidatures(rh())).filter((s) => s.offreId === off)).toEqual([attendu]);
    expect((await signauxNouvellesCandidatures(mgr)).filter((s) => s.offreId === off)).toEqual([attendu]);
    expect(await signauxNouvellesCandidatures(autreMgr)).toEqual([]);
    expect(await signauxNouvellesCandidatures(collab)).toEqual([]);
    expect(JSON.stringify(await signauxNouvellesCandidatures(rh()))).not.toMatch(/signal\.rh|TEST|Samir/);
    expect((await nouvellesParOffre(mgr))[off]).toBe(1);
  });
  it("le Kanban porte la source « Site carrière » ; le repère de chacun disparaît quand LUI ouvre la fiche", async () => {
    const k = await kanbanDe(mgr, off);
    expect(k.statut).toBe("ok");
    if (k.statut === "ok") expect(k.kanban.cartes.filter((x) => x.id === carte)).toMatchObject([{ source: "Site carrière", colonne: "Nouveau", nonConsultee: true }]);
    expect((await cartesNonConsultees(mgr, [{ id: carte, source: "Site carrière" }])).has(carte)).toBe(true);
    await marquerConsultee(mgr, carte);
    expect((await cartesNonConsultees(mgr, [{ id: carte, source: "Site carrière" }])).has(carte)).toBe(false);
    expect((await cartesNonConsultees(rh(), [{ id: carte, source: "Site carrière" }])).has(carte)).toBe(true);
    expect((await signauxNouvellesCandidatures(mgr)).filter((s) => s.offreId === off)).toEqual([]);
    // un manager non rattaché ou un collaborateur ne marque rien et ne reçoit aucun repère
    await marquerConsultee(autreMgr, carte); await marquerConsultee(collab, carte);
    expect(await nb(db, "select count(*) n from carriere_consultations where collaborateur_id in (1094, 1004)")).toBe(0);
    expect((await cartesNonConsultees(collab, [{ id: carte, source: "Site carrière" }])).size).toBe(0);
  });
  it("SC-10 : la fiche montre message, preuve d'information et CV ; la RÉFÉRENCE seulement au RH_ADMIN ; l'ouverture vide le repère de la personne ; le CV s'ouvre en pièce jointe", async () => {
    const o2 = await offrePubliee(db, { intitule: "Offre fiche" });
    await deposer(entree("fiche@example.org", { ref: await refDe(o2), fichier: pdf, saisie: { message: "Mon message", telephone: "06 39 98 12 34" } }), OPTIONS);
    const id = String((await q(db, "select id from candidatures where email='fiche@example.org'"))[0].id);
    const parRh = await ficheCandidat(rh(), id);
    expect(parRh.statut).toBe("ok");
    if (parRh.statut !== "ok") return;
    expect(parRh.fiche.site).toMatchObject({ message: "Mon message", infoAcceptee: { version: 6 }, peutEffacer: true });
    expect(parRh.fiche.site?.reference).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(parRh.fiche).toMatchObject({ source: "Site carrière", email: "fiche@example.org", cv: { type: "pdf", nom: "CV de Samir TEST" }, conservation: { genre: "en_cours" } });
    expect(parRh.fiche.historique).toMatchObject([{ evenement: "creation", auteur: "Système (site carrière)", vers: "Nouveau" }]);
    expect((await cartesNonConsultees(rh(), [{ id, source: "Site carrière" }])).has(id)).toBe(false);
    expect((await cartesNonConsultees(mgr, [{ id, source: "Site carrière" }])).has(id)).toBe(true);
    // D-288 : le préchargement (aperçu) lit la fiche sans vider le repère ; les droits restent contrôlés
    expect((await ficheCandidat(mgr, id, true)).statut).toBe("ok");
    expect((await cartesNonConsultees(mgr, [{ id, source: "Site carrière" }])).has(id)).toBe(true);
    expect(await ficheCandidat(collab, id, true)).toEqual({ statut: "refuse" });
    const parManager = await ficheCandidat(mgr, id);
    expect(parManager.statut).toBe("ok");
    if (parManager.statut === "ok") {
      expect(parManager.fiche.site?.reference).toBeUndefined();
      expect(parManager.fiche.site?.peutEffacer).toBe(false);
      expect(JSON.stringify(parManager.fiche)).not.toMatch(/[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}/);
    }
    expect(await ficheCandidat(autreMgr, id)).toEqual({ statut: "refuse" });
    expect(await ficheCandidat(collab, id)).toEqual({ statut: "refuse" });
    const url = await adresseTemporaireCv(rh(), id);
    expect(url).toMatchObject({ statut: "ok" });
    if (url.statut === "ok") expect(url.url).toContain("duree=60");
    expect(await adresseTemporaireCv(autreMgr, id)).toEqual({ statut: "refuse" });
    expect(await adresseTemporaireCv(collab, id)).toEqual({ statut: "refuse" });
  });
  it("RG-CAR-20 : la source « Site carrière » compte dans la répartition, et reste comptée après l'effacement (trace anonyme)", async () => {
    const avant = await statistiques(rh(), { du: "2024-01-01", au: "2026-12-31" });
    expect(avant.statut).toBe("ok");
    if (avant.statut !== "ok") return;
    const ligne = (st: typeof avant) => st.stats.sources.lignes.find((x) => x.source === "Site carrière")!;
    const n = ligne(avant).nombre;
    expect(n).toBeGreaterThan(0);
    const cible = String((await q(db, "select id from candidatures where email='fiche@example.org'"))[0].id);
    expect(await effacerALaDemande(rh(), cible)).toMatchObject({ statut: "ok" });
    const apres = await statistiques(rh(), { du: "2024-01-01", au: "2026-12-31" });
    if (apres.statut === "ok") expect(ligne(apres).nombre).toBe(n);
  });
  it("le compteur de doublons écartés n'est visible que du RH_ADMIN (QRC-09)", async () => {
    await deposer(entree("SIGNAL.RH@example.org", { ref: await refDe(off) }), OPTIONS);
    expect((await doublonsEcartes(rh()))[off]).toBeGreaterThanOrEqual(1);
    expect(await doublonsEcartes(mgr)).toEqual({});
    expect(await doublonsEcartes(collab)).toEqual({});
    expect((await signauxNouvellesCandidatures(rh())).filter((s) => s.offreId === off)[0].nombre).toBe(1); // un doublon ne crée aucun signal
  });
  it("CT-CAR-11 : le manager rattaché, un autre manager et un collaborateur ne peuvent pas effacer (refus neutre, rien supprimé)", async () => {
    for (const c of [mgr, autreMgr, collab, ctxRec(1091, "RH_ADMIN", "manager", "2026-12-20"), ctxRec(1091, "RH_ADMIN", "collaborateur", "2026-12-20")]) {
      expect(await effacerALaDemande(c, carte)).toEqual({ statut: "refuse" });
    }
    expect(await effacerALaDemande(rh(), "pas-un-id")).toEqual({ statut: "refuse" });
    expect(await compte(`select count(*) n from candidatures where id='${carte}'`)).toBe(1);
  });
  it("CT-CAR-30 : l'effacement à la demande supprime la carte, le CV (fichier), le message, les notes, l'historique ; trace anonyme au mois ; rejoué : refus neutre", async () => {
    await db.query("insert into notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1,'NOTE-SECRETE',1002,'A F')", [carte]);
    const chemin = String((await q(db, "select cv_chemin c from candidatures where id=$1", [carte]))[0].c);
    expect(stock.de("cv-candidats").has(chemin)).toBe(true);
    expect(await effacerALaDemande(rh(), carte)).toEqual({ statut: "ok", partiel: false });
    expect(stock.de("cv-candidats").has(chemin)).toBe(false);
    for (const t of ["candidatures", "historique_candidature", "notes_candidature", "carriere_consultations"]) {
      expect(await compte(`select count(*) n from ${t} where ${t === "candidatures" ? "id" : "candidature_id"}='${carte}'`)).toBe(0);
    }
    expect(await compte(`select coalesce(sum(nombre),0) n from carriere_traces_anonymes where offre_id='${off}' and source='Site carrière'`)).toBe(1);
    expect(JSON.stringify(await q(db, "select * from journal_recrutement where evenement='effacement_carriere'"))).not.toMatch(/signal\.rh|NOTE-SECRETE|Samir|TEST/);
    expect(await effacerALaDemande(rh(), carte)).toEqual({ statut: "refuse" });
  });
  it("après l'effacement, la même personne peut de nouveau candidater à la même offre (RG-CAR-10 point 5)", async () => {
    const r = await deposer(entree("signal.rh@example.org", { ref: await refDe(off) }), OPTIONS);
    expect(r.statut).toBe("recu");
    expect(await compte("select count(*) n from candidatures where email='signal.rh@example.org'")).toBe(1);
  });
  it("l'effacement d'une carte d'une autre source (Léa MARCHAND, LinkedIn) est refusé : refus neutre", async () => {
    const lea = String((await q(db, "select id from candidatures where source='LinkedIn' limit 1"))[0].id);
    expect(await effacerALaDemande(rh(), lea)).toEqual({ statut: "refuse" });
    expect(await compte(`select count(*) n from candidatures where id='${lea}'`)).toBe(1);
  });
  it("une personne au vivier : l'effacement est refusé avec un message clair et rien n'est supprimé (fichier compris)", async () => {
    const o = await offrePubliee(db, { intitule: "Offre vivier" });
    await deposer(entree("vivier@example.org", { ref: await refDe(o), fichier: pdf }), OPTIONS);
    const id = String((await q(db, "select id from candidatures where email='vivier@example.org'"))[0].id);
    const chemin = String((await q(db, "select cv_chemin c from candidatures where id=$1", [id]))[0].c);
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [id]);
    await db.query("select viv_ajouter($1,'email','{RH}'::text[], public.date_du_jour_paris(), 1091, 'RH', null, null, null, null)", [id]);
    expect(await effacerALaDemande(rh(), id)).toMatchObject({ statut: "echec", code: "CAR_VIVIER" });
    expect(stock.de("cv-candidats").has(chemin)).toBe(true);
    expect(await compte(`select count(*) n from candidatures where id='${id}'`)).toBe(1);
  });
});

describe("RG-CAR-17 ; CT-CAR-29 : purge planifiée (date injectée)", () => {
  it("à J-1 et J rien pour cette carte ; à J+1 le fichier ET la carte disparaissent ; si le fichier ne part pas, la carte reste et le passage suivant recommence", async () => {
    const o = await offrePubliee(db, { intitule: "Offre purge" });
    await deposer(entree("purge@example.org", { ref: await refDe(o), fichier: pdf }), OPTIONS);
    const id = String((await q(db, "select id from candidatures where email='purge@example.org'"))[0].id);
    const chemin = String((await q(db, "select cv_chemin c from candidatures where id=$1", [id]))[0].c);
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [id]);
    await db.query("update candidatures set refuse_le='2027-12-17T10:00:00+01:00' where id=$1", [id]);
    const present = async () => ({ carte: await compte(`select count(*) n from candidatures where id='${id}'`), fichier: stock.de("cv-candidats").has(chemin) });
    await purgerCarriere("2029-12-16");
    expect(await present()).toEqual({ carte: 1, fichier: true });
    await purgerCarriere("2029-12-17");
    expect(await present()).toEqual({ carte: 1, fichier: true });
    stock.echecsSuppression.add(`cv-candidats/${chemin}`);
    expect((await purgerCarriere("2029-12-18")).echecs).toBe(1);
    expect(await present()).toEqual({ carte: 1, fichier: true });
    expect(await compte(`select count(*) n from journal_recrutement where evenement='purge_carriere_echec' and candidature_id='${id}'`)).toBe(1);
    stock.echecsSuppression.clear();
    expect((await purgerCarriere("2029-12-18")).echecs).toBe(0);
    expect(await present()).toEqual({ carte: 0, fichier: false });
    expect(await compte(`select count(*) n from journal_recrutement where evenement='purge_carriere' and candidature_id='${id}'`)).toBe(1);
    expect(await purgerCarriere("2029-12-18")).toEqual({ purgees: 0, partielles: 0, echecs: 0 });
  });
});

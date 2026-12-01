// @vitest-environment node
/**
 * Demandes du candidat traitées par le RH_ADMIN (D-124) sur la base embarquée, avec le même faux client que le serveur :
 *  - ANO-CAR-03 : rectification des coordonnées (RG-CAR-18 point 5 ; RG-CAR-05 ; QU-CAR-27, 28),
 *  - suppression du CV seul (RG-CAR-18 point 10 ; CT-CAR-35, 36 ; QU-CAR-34).
 * Droits : RH_ADMIN actif en vue RH seulement ; manager (même rattaché), collaborateur, autre vue : refus neutre. Aucune valeur dans le journal ni l'historique.
 */
import type { PGlite } from "@electric-sql/pglite";
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { rectifierCoordonnees, supprimerCvALaDemande } from "@/lib/carriere/demandes";
import { MSG_RH } from "@/lib/carriere/messages-rh";
import { purgerCarriere } from "@/lib/carriere/purge";
import { ficheCandidat } from "@/lib/recrutement/fiche";
import { statistiques } from "@/lib/recrutement/statistiques";

let db: PGlite;
let stock: ReturnType<typeof brancherClient>;
let offre: string;
let autreOffre: string;
let refOffre: string;
let refAutre: string;
let n = 0;
let carteLinkedIn: string;

const rh = () => ctxRec(1091, "RH_ADMIN", "rh", "2026-12-20");
const mgr = ctxRec(1002, "MANAGER", "manager", "2026-12-20"); // rattaché à l'offre
const autreMgr = ctxRec(1094, "MANAGER", "manager", "2026-12-20");
const collab = ctxRec(1004, "COLLABORATEUR", "collaborateur", "2026-12-20");
const rhEnVueManager = ctxRec(1091, "RH_ADMIN", "manager", "2026-12-20");
const rhEnVueCollab = ctxRec(1091, "RH_ADMIN", "collaborateur", "2026-12-20");
const MAUVAIS_ROLES = [mgr, autreMgr, collab, rhEnVueManager, rhEnVueCollab];

const bonne = { nom: "TEST", prenom: "Samir", telephone: "+33 6 39 98 12 34" };
/** Les coordonnées actuelles d'une carte (identiques à celles du dépôt), avec d'éventuelles corrections. */
const dem = (c: { email: string }, plus: Record<string, string> = {}) => ({ ...bonne, email: c.email, ...plus });

/** Carte « Site carrière » fictive, avec (ou sans) un vrai fichier dans le stockage simulé. */
async function carte(email: string, o: { cv?: boolean; offre?: string; ref?: string } = {}): Promise<{ id: string; chemin: string | null; email: string }> {
  const chemin = o.cv === false ? null : `carriere/${randomBytes(12).toString("hex")}.pdf`;
  if (chemin) stock.de("cv-candidats").set(chemin, new Uint8Array([37, 80, 68, 70, 45]));
  const r = (await q(db, "select car_deposer($1,'TEST','Samir',$2,'+33 6 39 98 12 34','Un message',$3,$4,$5,'CV de Samir TEST',3,'2026-12-16') r",
    [o.ref ?? refOffre, email, `cle-${email}`, `K7QM-4D9X-Z${String(++n).padStart(3, "0")}`, chemin]))[0].r as { ok: boolean; id: string };
  expect(r.ok).toBe(true);
  return { id: r.id, chemin, email };
}
const ligne = async (id: string) => (await q(db, "select nom, prenom, email, telephone, colonne, source, date_candidature::text d, cv_type, cv_chemin, cv_nom from candidatures where id=$1", [id]))[0];
const traces = async (id: string) => ({
  historique: await nb(db, "select count(*) n from historique_candidature where candidature_id=$1", [id]),
  journal: await nb(db, "select count(*) n from journal_recrutement where candidature_id=$1", [id]),
});

beforeAll(async () => {
  db = await baseEntretiens();
  stock = brancherClient(db);
  offre = await offrePubliee(db, { date_cloture: "2099-12-31" });
  autreOffre = await offrePubliee(db, { intitule: "Autre offre", date_cloture: "2099-12-31" });
  refOffre = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [offre]))[0].r);
  refAutre = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [autreOffre]))[0].r);
  // une carte saisie à la main par le RH (autre source que le site carrière)
  carteLinkedIn = String(((await q(db, "select rec_creer_candidature($1,'MARCHAND','Léa','lea.marchand@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') r", [offre]))[0].r as { id: string }).id);
}, 60000);
afterAll(async () => { await db.close(); });

describe("ANO-CAR-03 : rectification des coordonnées, droits (côté serveur)", () => {
  it("RH_ADMIN seulement : manager rattaché, autre manager, collaborateur, RH en vue manager ou collaborateur, identifiant invalide : refus neutre, rien n'est modifié ni écrit dans l'historique", async () => {
    const c = await carte("droits.rect@example.org");
    const avant = { ligne: await ligne(c.id), traces: await traces(c.id) };
    for (const ctx of MAUVAIS_ROLES) expect(await rectifierCoordonnees(ctx, c.id, { ...bonne, email: "pirate@example.org", nom: "PIRATE" })).toEqual({ statut: "refuse" });
    expect(await rectifierCoordonnees(rh(), "pas-un-id", { ...bonne, email: "x@example.org" })).toEqual({ statut: "refuse" });
    expect({ ligne: await ligne(c.id), traces: await traces(c.id) }).toEqual(avant);
  });
  it("une carte d'une autre source (LinkedIn) est refusée, même pour le RH_ADMIN", async () => {
    const lea = carteLinkedIn;
    const avant = await ligne(lea);
    expect(await rectifierCoordonnees(rh(), lea, { ...bonne, email: "pirate@example.org", nom: "PIRATE" })).toEqual({ statut: "refuse" });
    expect(await ligne(lea)).toEqual(avant);
  });
  it("carte disparue (purge, effacement par un collègue) : « introuvable » pour le RH_ADMIN, rien n'est modifié ; un manager reçoit toujours le même refus neutre", async () => {
    const inconnue = "00000000-0000-4000-8000-0000000000aa";
    expect(await rectifierCoordonnees(rh(), inconnue, { ...bonne, email: "x@example.org" })).toEqual({ statut: "introuvable" });
    expect(await rectifierCoordonnees(mgr, inconnue, { ...bonne, email: "x@example.org" })).toEqual({ statut: "refuse" });
  });
  it("les fonctions SQL de rectification et de suppression du CV sont réservées à la clé de service (jamais anon ni utilisateur connecté)", async () => {
    const d = await q(db, "select proname, has_function_privilege('anon', oid, 'execute') a, has_function_privilege('authenticated', oid, 'execute') u, has_function_privilege('service_role', oid, 'execute') s from pg_proc where pronamespace='public'::regnamespace and proname in ('car_rectifier','car_effacer_cv') order by 1");
    expect(d).toEqual([{ proname: "car_effacer_cv", a: false, u: false, s: true }, { proname: "car_rectifier", a: false, u: false, s: true }]);
  });
});

describe("ANO-CAR-03 : contrôles identiques au formulaire public (RG-CAR-05, D-026), refaits par le serveur, messages au tutoiement (M-CAR-67)", () => {
  it("nom, prénom, e-mail vides : refusés avec les messages exacts ; téléphone vide : accepté (vidé)", async () => {
    const c = await carte("controles.vides@example.org");
    const avant = await ligne(c.id);
    expect(await rectifierCoordonnees(rh(), c.id, { nom: "", prenom: "", email: "", telephone: "" })).toEqual({
      statut: "champs", erreurs: { nom: "Indique le nom du candidat.", prenom: "Indique le prénom du candidat.", email: "Indique l'adresse e-mail du candidat." },
    });
    expect(await ligne(c.id)).toEqual(avant);
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { telephone: "" }))).toMatchObject({ statut: "ok", champs: ["téléphone"] });
    expect((await ligne(c.id)).telephone).toBeNull();
  });
  it("formules = + - @ refusées au début du nom, du prénom, de l'e-mail et du téléphone (le + reste permis au début du téléphone)", async () => {
    const c = await carte("controles.formules@example.org");
    const avant = await ligne(c.id);
    for (const debut of ["=", "+", "-", "@"]) {
      const r = await rectifierCoordonnees(rh(), c.id, { nom: `${debut}cmd`, prenom: `${debut}x`, email: `${debut}a@example.org`, telephone: debut === "+" ? bonne.telephone : `${debut}1` });
      expect(r, debut).toMatchObject({ statut: "champs" });
      if (r.statut === "champs") {
        expect(r.erreurs.nom).toBe(MSG_RH.FORMULE);
        expect(r.erreurs.prenom).toBe(MSG_RH.FORMULE);
        expect(r.erreurs.email).toBe(MSG_RH.FORMULE);
        if (debut === "+") expect(r.erreurs.telephone).toBeUndefined(); else expect(r.erreurs.telephone).toBe(MSG_RH.FORMULE);
      }
    }
    expect(MSG_RH.FORMULE).toBe("Ce texte ne peut pas commencer par ce signe (= + - @). Retire-le.");
    expect(await ligne(c.id)).toEqual(avant);
  });
  it("longueurs : nom ou prénom de 101 caractères, e-mail de plus de 254 caractères, téléphone de plus de 20 caractères : refusés (100, 254 et 20 acceptés)", async () => {
    const c = await carte("controles.longueurs@example.org");
    const long = (k: number) => "N".repeat(k);
    const r = await rectifierCoordonnees(rh(), c.id, { nom: long(101), prenom: long(101), email: `${"e".repeat(250)}@example.org`, telephone: "0".repeat(21) });
    expect(r).toMatchObject({ statut: "champs" });
    if (r.statut === "champs") {
      expect(r.erreurs.nom).toBe("Ce nom fait 101 caractères : 1 de trop. Raccourcis-le (100 au plus).");
      expect(r.erreurs.prenom).toBe("Ce prénom fait 101 caractères : 1 de trop. Raccourcis-le (100 au plus).");
      expect(r.erreurs.email).toBe(MSG_RH.EMAIL_LONG);
      expect(r.erreurs.telephone).toBe(MSG_RH.TELEPHONE);
    }
    expect(await rectifierCoordonnees(rh(), c.id, { nom: long(100), prenom: long(100), email: `${"e".repeat(240)}@example.org`, telephone: "0".repeat(20) })).toMatchObject({ statut: "ok" });
  });
  it("e-mail de forme invalide, téléphone avec des lettres, caractère de contrôle : refusés", async () => {
    const c = await carte("controles.formes@example.org");
    for (const email of ["samir.test", "a@b", "a b@example.org", "a@@example.org", "x@y.z"]) {
      const r = await rectifierCoordonnees(rh(), c.id, dem(c, { email }));
      expect(r, email).toMatchObject({ statut: "champs", erreurs: { email: MSG_RH.EMAIL_FORME } });
    }
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { telephone: "06 AB 12" }))).toMatchObject({ statut: "champs", erreurs: { telephone: MSG_RH.TELEPHONE } });
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { nom: "TE\u0007ST" }))).toMatchObject({ statut: "champs", erreurs: { nom: MSG_RH.CARACTERE } });
  });
  it("types inattendus envoyés par un appel direct (nombre, objet, tableau, rien) : traités comme vides, aucune erreur serveur", async () => {
    const c = await carte("controles.types@example.org");
    for (const brut of [undefined, null, 42, "texte", [], { nom: 1, prenom: {}, email: [], telephone: false }]) {
      expect(await rectifierCoordonnees(rh(), c.id, brut), JSON.stringify(brut)).toMatchObject({ statut: "champs" });
    }
  });
  it("espaces de début et de fin supprimés ; e-mail enregistré en minuscules", async () => {
    const c = await carte("controles.espaces@example.org");
    expect(await rectifierCoordonnees(rh(), c.id, { nom: "  DURAND  ", prenom: " Léa ", email: "  LEA.DURAND@Example.ORG ", telephone: "  06 00 00 00 00 " })).toMatchObject({ statut: "ok", nom: "DURAND", prenom: "Léa" });
    expect(await ligne(c.id)).toMatchObject({ nom: "DURAND", prenom: "Léa", email: "lea.durand@example.org", telephone: "06 00 00 00 00" });
  });
});

describe("ANO-CAR-03 : enregistrement, doublon d'e-mail (QU-CAR-27), cartes Refusé et Intégré (QU-CAR-28)", () => {
  it("succès : champs modifiés seulement, source, date et CV inchangés ; historique et journal portent les NOMS des champs, jamais une valeur", async () => {
    const c = await carte("avant.rect@example.org");
    const avant = await ligne(c.id);
    const r = await rectifierCoordonnees(rh(), c.id, { nom: "NOUVEAUNOM", prenom: "Samir", email: "apres.rect@example.org", telephone: "06 11 22 33 44" });
    expect(r).toEqual({ statut: "ok", champs: ["nom", "adresse e-mail", "téléphone"], nom: "NOUVEAUNOM", prenom: "Samir" });
    expect(await ligne(c.id)).toEqual({ ...avant, nom: "NOUVEAUNOM", email: "apres.rect@example.org", telephone: "06 11 22 33 44" });
    const h = await q(db, "select evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif, commentaire from historique_candidature where candidature_id=$1 and evenement='coordonnees_corrigees'", [c.id]);
    expect(h).toEqual([{ evenement: "coordonnees_corrigees", colonne_depart: null, colonne_arrivee: "Nouveau", auteur_id: 1091, auteur_libelle: "P N1091", motif: null, commentaire: "nom, adresse e-mail, téléphone" }]);
    const j = await q(db, "select evenement, auteur_id, ancienne_valeur, nouvelle_valeur, detail from journal_recrutement where candidature_id=$1 and evenement='rectification_carriere'", [c.id]);
    expect(j).toEqual([{ evenement: "rectification_carriere", auteur_id: 1091, ancienne_valeur: null, nouvelle_valeur: null, detail: "champs : nom, adresse e-mail, téléphone" }]);
    // aucune valeur (ancienne ou nouvelle) nulle part dans les deux traces
    const brut = JSON.stringify([h, j, await q(db, "select * from journal_recrutement where candidature_id=$1", [c.id]), await q(db, "select * from historique_candidature where candidature_id=$1", [c.id])]);
    for (const valeur of ["NOUVEAUNOM", "avant.rect", "apres.rect", "06 11 22 33 44", "+33 6 39 98 12 34", "Samir", "CV de"]) expect(brut, valeur).not.toContain(valeur);
  });
  it("la fiche relue montre les nouvelles coordonnées et la ligne d'historique ; un manager rattaché la lit sans valeur ni motif ; l'e-mail change pour les prochains doublons", async () => {
    const c = await carte("fiche.rect@example.org");
    await rectifierCoordonnees(rh(), c.id, dem(c, { nom: "MODIFIE", email: "fiche.rect2@example.org" }));
    for (const ctx of [rh(), mgr]) {
      const f = await ficheCandidat(ctx, c.id);
      expect(f.statut).toBe("ok");
      if (f.statut !== "ok") continue;
      expect(f.fiche).toMatchObject({ nom: "MODIFIE", email: "fiche.rect2@example.org" });
      const ligneH = f.fiche.historique.find((x) => x.evenement === "coordonnees_corrigees")!;
      expect(ligneH).toMatchObject({ commentaire: "nom, adresse e-mail", motif: null });
      expect(JSON.stringify(ligneH)).not.toMatch(/fiche\.rect|MODIFIE|TEST/);
    }
    expect(await nb(db, "select count(*) n from candidatures where lower(email)='fiche.rect@example.org' and offre_id=$1", [offre])).toBe(0);
  });
  it("rien n'a changé (valeurs identiques, espaces et majuscules d'e-mail ignorés) : « inchangé », RIEN n'est enregistré ; un double clic ne fait qu'une correction", async () => {
    const c = await carte("inchange@example.org");
    const avant = await traces(c.id);
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { email: "  INCHANGE@example.org " }))).toEqual({ statut: "inchange" });
    expect(await traces(c.id)).toEqual(avant);
    const mod = dem(c, { nom: "UNSEUL" });
    expect(await rectifierCoordonnees(rh(), c.id, mod)).toMatchObject({ statut: "ok" });
    expect(await rectifierCoordonnees(rh(), c.id, mod)).toEqual({ statut: "inchange" });
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1 and evenement='coordonnees_corrigees'", [c.id])).toBe(1);
  });
  it("QU-CAR-27 (défaut, non validé) : une adresse déjà utilisée par une AUTRE candidature de la MÊME offre est refusée (M-CAR-69), même en majuscules ; sur une autre offre, c'est permis ; garder sa propre adresse est permis", async () => {
    const a = await carte("doublon.a@example.org");
    const b = await carte("doublon.b@example.org");
    const avantB = await ligne(b.id);
    const r = await rectifierCoordonnees(rh(), b.id, dem(b, { email: "DOUBLON.A@example.org" }));
    expect(r).toEqual({ statut: "champs", erreurs: { email: "Une autre candidature de cette offre utilise déjà cette adresse e-mail. Vérifie l'adresse indiquée par le candidat : une offre ne reçoit qu'une candidature par adresse." } });
    expect(await ligne(b.id)).toEqual(avantB);
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1 and evenement='coordonnees_corrigees'", [b.id])).toBe(0);
    // autre offre : permis
    const c = await carte("doublon.c@example.org", { offre: autreOffre, ref: refAutre });
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { email: "doublon.a@example.org" }))).toMatchObject({ statut: "ok" });
    // sa propre adresse (seul le nom change) : permis
    expect(await rectifierCoordonnees(rh(), a.id, dem(a, { nom: "AUTRE" }))).toMatchObject({ statut: "ok", champs: ["nom"] });
  });
  it("QU-CAR-28 (défaut, non validé) : candidat Refusé ou Intégré : rectification possible ; seuls nom, prénom, e-mail, téléphone changent (source, date, colonne inchangées) ; sans ce passage, la base garde la carte en lecture seule", async () => {
    for (const colonne of ["Refusé", "Intégré"]) {
      const c = await carte(`${colonne.toLowerCase()}.rect@example.org`);
      if (colonne === "Refusé") await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [c.id]);
      else await db.query("update candidatures set colonne='Intégré', integre_le=now(), date_arrivee='2027-01-04' where id=$1", [c.id]);
      const avant = await ligne(c.id);
      // directement : toujours en lecture seule
      await expect(db.query("update candidatures set nom='DIRECT' where id=$1", [c.id])).rejects.toThrow(/lecture seule/);
      await expect(db.query("update candidatures set email='direct@example.org' where id=$1", [c.id])).rejects.toThrow(/lecture seule/);
      expect(await rectifierCoordonnees(rh(), c.id, dem(c, { nom: `CORRIGE${colonne}` }))).toMatchObject({ statut: "ok" });
      expect(await ligne(c.id)).toEqual({ ...avant, nom: `CORRIGE${colonne}` });
      // le drapeau n'est pas resté ouvert : la carte est de nouveau en lecture seule
      await expect(db.query("update candidatures set nom='DIRECT' where id=$1", [c.id])).rejects.toThrow(/lecture seule/);
      await expect(db.query("update candidatures set source='Autre' where id=$1", [c.id])).rejects.toThrow();
    }
  });
  it("CT-CAR-35 : aucun CV n'est exigé pour rectifier une carte qui n'en a pas", async () => {
    const c = await carte("sans.cv.rect@example.org", { cv: false });
    expect((await ligne(c.id)).cv_type).toBeNull();
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { nom: "SANSCV" }))).toMatchObject({ statut: "ok" });
  });
});

describe("RG-CAR-18 point 10 : suppression du CV seul à la demande du candidat, droits (côté serveur)", () => {
  it("RH_ADMIN seulement : manager rattaché, autre manager, collaborateur, RH en vue manager ou collaborateur, identifiant invalide : refus neutre ; le fichier et la carte ne bougent pas", async () => {
    const c = await carte("droits.cv@example.org");
    const avant = { ligne: await ligne(c.id), traces: await traces(c.id) };
    for (const ctx of MAUVAIS_ROLES) expect(await supprimerCvALaDemande(ctx, c.id)).toEqual({ statut: "refuse" });
    expect(await supprimerCvALaDemande(rh(), "pas-un-id")).toEqual({ statut: "refuse" });
    expect(await supprimerCvALaDemande(rh(), "00000000-0000-4000-8000-0000000000bb")).toEqual({ statut: "introuvable" });
    expect(await supprimerCvALaDemande(mgr, "00000000-0000-4000-8000-0000000000bb")).toEqual({ statut: "refuse" });
    expect({ ligne: await ligne(c.id), traces: await traces(c.id) }).toEqual(avant);
    expect(stock.de("cv-candidats").has(c.chemin!)).toBe(true);
  });
  it("une carte d'une autre source (LinkedIn) est refusée ; même un CV de cette carte n'est pas touché", async () => {
    const lea = carteLinkedIn;
    const avant = await ligne(lea);
    expect(await supprimerCvALaDemande(rh(), lea)).toEqual({ statut: "refuse" });
    expect(await ligne(lea)).toEqual(avant);
  });
});

describe("RG-CAR-18 point 10 ; CT-CAR-35 : suppression du CV seul", () => {
  it("impossible pour un candidat Intégré : refus côté serveur (même pour le RH_ADMIN), fichier et carte inchangés, aucune ligne d'historique", async () => {
    const c = await carte("integre.cv@example.org");
    await db.query("update candidatures set colonne='Intégré', integre_le=now(), date_arrivee='2027-01-04' where id=$1", [c.id]);
    const avant = { ligne: await ligne(c.id), traces: await traces(c.id) };
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "integre" });
    expect({ ligne: await ligne(c.id), traces: await traces(c.id) }).toEqual(avant);
    expect(stock.de("cv-candidats").has(c.chemin!)).toBe(true);
    // défense en profondeur : la fonction SQL refuse aussi
    expect((await q(db, "select car_effacer_cv($1,$2,'oui',1091,'RH') r", [c.id, c.chemin]))[0].r).toEqual({ ok: false, code: "CAR_INTEGRE" });
    expect((await ligne(c.id)).cv_chemin).toBe(c.chemin);
  });
  it("succès : le fichier est supprimé du stockage ; la carte reste, sans CV ; historique « CV effacé » et journal sans aucune valeur (ni nom, ni e-mail, ni nom de fichier)", async () => {
    const c = await carte("effacer.cv@example.org");
    expect(stock.de("cv-candidats").has(c.chemin!)).toBe(true);
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "ok" });
    expect(stock.de("cv-candidats").has(c.chemin!)).toBe(false);
    expect(await ligne(c.id)).toMatchObject({ cv_type: null, cv_chemin: null, cv_nom: null, nom: "TEST", email: "effacer.cv@example.org", colonne: "Nouveau", source: "Site carrière" });
    const h = await q(db, "select evenement, colonne_depart, colonne_arrivee, auteur_id, motif, commentaire from historique_candidature where candidature_id=$1 and evenement='cv_efface'", [c.id]);
    expect(h).toEqual([{ evenement: "cv_efface", colonne_depart: null, colonne_arrivee: "Nouveau", auteur_id: 1091, motif: null, commentaire: null }]);
    const j = await q(db, "select evenement, ancienne_valeur, nouvelle_valeur, detail from journal_recrutement where candidature_id=$1 and evenement='cv_efface_carriere'", [c.id]);
    expect(j).toEqual([{ evenement: "cv_efface_carriere", ancienne_valeur: null, nouvelle_valeur: null, detail: "fichier oui" }]);
    const brut = JSON.stringify([h, j]);
    for (const valeur of ["TEST", "Samir", "effacer.cv", c.chemin, "CV de", ".pdf", "@"]) expect(brut, String(valeur)).not.toContain(valeur as string);
  });
  it("la fiche relue : plus de CV pour le RH_ADMIN et pour le manager rattaché, avec la ligne d'historique (lisible du manager, sans valeur ni motif) ; l'ouverture du CV est refusée", async () => {
    const c = await carte("fiche.cv@example.org");
    await supprimerCvALaDemande(rh(), c.id);
    for (const ctx of [rh(), mgr]) {
      const f = await ficheCandidat(ctx, c.id);
      expect(f.statut).toBe("ok");
      if (f.statut !== "ok") continue;
      expect(f.fiche.cv).toBeNull();
      const l = f.fiche.historique.find((x) => x.evenement === "cv_efface")!;
      expect(l).toMatchObject({ auteur: "P N1091", motif: null, commentaire: null });
      expect(f.fiche.site?.peutEffacer).toBe(ctx.estRh); // le bloc « Demandes du candidat » n'est proposé qu'au RH_ADMIN
    }
    const { adresseTemporaireCv } = await import("@/lib/recrutement/fiche");
    expect(await adresseTemporaireCv(rh(), c.id)).toEqual({ statut: "refuse" });
  });
  it("CT-CAR-35 : la carte reste VALIDE sans CV : déplacement, note, rectification du nom (sans nouveau CV), entretien, refus", async () => {
    const c = await carte("valide.sans.cv@example.org");
    await supprimerCvALaDemande(rh(), c.id);
    expect((await q(db, "select rec_deplacer($1,'Nouveau','Présélectionné',1091,'RH',true,null,null,null) r", [c.id]))[0].r).toMatchObject({ ok: true });
    expect(await rectifierCoordonnees(rh(), c.id, dem(c, { nom: "SANSCVVALIDE" }))).toMatchObject({ statut: "ok" });
    expect((await q(db, "select rec_ajouter_note($1,null,'Note de test',1091,'RH') r", [c.id]))[0].r).toMatchObject({ ok: true });
    expect((await q(db, "select rec_planifier_entretien($1,'Visio','2099-01-07T13:00:00Z',60,array[1002],1091,'RH') r", [c.id]))[0].r).toMatchObject({ ok: true });
    expect((await q(db, "select rec_deplacer($1,'Présélectionné','Refusé',1091,'RH',true,'Autre',null,null) r", [c.id]))[0].r).toMatchObject({ ok: true });
    expect(await ligne(c.id)).toMatchObject({ nom: "SANSCVVALIDE", colonne: "Refusé", cv_chemin: null });
  });
  it("action rejouée (un collègue a agi avant, double clic) : « déjà supprimé », rien n'est modifié, une seule ligne d'historique", async () => {
    const c = await carte("rejoue.cv@example.org");
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "ok" });
    const apres = await traces(c.id);
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "deja" });
    expect(await traces(c.id)).toEqual(apres);
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1 and evenement='cv_efface'", [c.id])).toBe(1);
    // CV remplacé entre la lecture et l'écriture : la fonction SQL ne touche à rien
    const d = await carte("remplace.cv@example.org");
    expect((await q(db, "select car_effacer_cv($1,'carriere/ancien.pdf','oui',1091,'RH') r", [d.id]))[0].r).toEqual({ ok: false, code: "CAR_CV_DEJA" });
    expect((await ligne(d.id)).cv_chemin).toBe(d.chemin);
  });
  it("échec de suppression du fichier : la carte et la section CV restent INCHANGÉES (« Aucun CV » jamais affiché), l'échec est tracé sans donnée, l'action peut être rejouée", async () => {
    const c = await carte("echec.cv@example.org");
    stock.echecsSuppression.add(`cv-candidats/${c.chemin}`);
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "probleme" });
    expect(stock.de("cv-candidats").has(c.chemin!)).toBe(true);
    expect(await ligne(c.id)).toMatchObject({ cv_type: "pdf", cv_chemin: c.chemin, cv_nom: "CV de Samir TEST" });
    const f = await ficheCandidat(rh(), c.id);
    if (f.statut === "ok") { expect(f.fiche.cv).toMatchObject({ type: "pdf" }); expect(f.fiche.historique.some((x) => x.evenement === "cv_efface")).toBe(false); }
    expect(await q(db, "select detail from journal_recrutement where candidature_id=$1 and evenement='cv_efface_carriere'", [c.id])).toEqual([{ detail: "fichier non supprime ; reessai" }]);
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1 and evenement='cv_efface'", [c.id])).toBe(0);
    stock.echecsSuppression.clear();
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "ok" });
    expect(stock.de("cv-candidats").has(c.chemin!)).toBe(false);
    expect((await ligne(c.id)).cv_chemin).toBeNull();
  });
  it("un CV déposé sous forme de lien (aucun fichier à supprimer) s'efface aussi : trace « sans_fichier »", async () => {
    const c = await carte("lien.cv@example.org", { cv: false });
    await db.query("update candidatures set cv_type='lien', cv_lien='https://exemple.test/cv' where id=$1", [c.id]);
    expect(await supprimerCvALaDemande(rh(), c.id)).toEqual({ statut: "ok" });
    expect(await ligne(c.id)).toMatchObject({ cv_type: null });
    expect(await q(db, "select detail from journal_recrutement where candidature_id=$1 and evenement='cv_efface_carriere'", [c.id])).toEqual([{ detail: "fichier sans_fichier" }]);
  });
});

describe("CT-CAR-36 : purge d'une carte sans CV, et ce qui compte comme « mouvement »", () => {
  it("purge à date injectée d'une carte dont le CV a déjà été supprimé : elle réussit (trace « fichier : absent »), sans boucle de nouvel essai ; puis d'une carte avec CV", async () => {
    const sans = await carte("purge.sans.cv@example.org");
    const avec = await carte("purge.avec.cv@example.org");
    await supprimerCvALaDemande(rh(), sans.id);
    for (const id of [sans.id, avec.id]) {
      await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [id]);
      await db.query("update candidatures set refuse_le='2027-12-17T10:00:00+01:00' where id=$1", [id]);
    }
    const bilan = await purgerCarriere("2029-12-18");
    expect(bilan.echecs).toBe(0);
    expect(bilan.purgees).toBeGreaterThanOrEqual(2);
    for (const id of [sans.id, avec.id]) expect(await nb(db, "select count(*) n from candidatures where id=$1", [id])).toBe(0);
    expect(stock.de("cv-candidats").has(avec.chemin!)).toBe(false);
    expect(await q(db, "select detail from journal_recrutement where candidature_id=$1 and evenement='purge_carriere'", [sans.id])).toEqual([{ detail: "fiche oui ; fichier sans_cv ; motif expiration" }]);
    expect(await nb(db, "select count(*) n from journal_recrutement where candidature_id=$1 and evenement='purge_carriere_echec'", [sans.id])).toBe(0);
    expect(await purgerCarriere("2029-12-18")).toEqual({ purgees: 0, partielles: 0, echecs: 0 });
  });
  it("une correction de coordonnées ou un effacement de CV n'est pas un « mouvement » : il ne repousse pas la purge à 2 ans sans mouvement (RG-CAR-17 point 5)", async () => {
    const c = await carte("inactive.corrigee@example.org");
    // la création de la carte date de plus de 2 ans (ligne d'historique antidatée, sous verrou levé le temps du test)
    await db.exec("alter table historique_candidature disable trigger historique_candidature_immuable");
    await db.query("update historique_candidature set cree_le='2024-12-01T10:00:00Z' where candidature_id=$1", [c.id]);
    await db.exec("alter table historique_candidature enable trigger historique_candidature_immuable");
    await rectifierCoordonnees(rh(), c.id, dem(c, { nom: "CORRIGEE" }));
    await supprimerCvALaDemande(rh(), c.id);
    const apurger = (await q(db, "select car_a_purger('2026-12-20') r"))[0].r as { id: string; motif: string }[];
    expect(apurger.find((x) => x.id === c.id)).toMatchObject({ motif: "inactivite" });
    // un vrai mouvement, lui, repousse bien l'échéance
    const d = await carte("inactive.deplacee@example.org");
    await db.exec("alter table historique_candidature disable trigger historique_candidature_immuable");
    await db.query("update historique_candidature set cree_le='2024-12-01T10:00:00Z' where candidature_id=$1", [d.id]);
    await db.exec("alter table historique_candidature enable trigger historique_candidature_immuable");
    await db.query("select rec_deplacer($1,'Nouveau','Présélectionné',1091,'RH',true,null,null,null)", [d.id]);
    expect(((await q(db, "select car_a_purger('2026-12-20') r"))[0].r as { id: string }[]).some((x) => x.id === d.id)).toBe(false);
  });
  it("les statistiques de recrutement ne comptent ni une correction de coordonnées ni un effacement de CV comme une étape du Kanban", async () => {
    const c = await carte("stats.rect@example.org");
    await db.query("update candidatures set colonne='Intégré', integre_le=now(), date_arrivee='2027-01-04' where id=$1", [c.id]);
    const avant = await statistiques(rh(), { du: "2024-01-01", au: "2026-12-31" });
    await rectifierCoordonnees(rh(), c.id, dem(c, { nom: "STATS" }));
    const apres = await statistiques(rh(), { du: "2024-01-01", au: "2026-12-31" });
    expect(avant.statut).toBe("ok");
    if (avant.statut === "ok" && apres.statut === "ok") expect(apres.stats.taux).toEqual(avant.stats.taux);
  });
});

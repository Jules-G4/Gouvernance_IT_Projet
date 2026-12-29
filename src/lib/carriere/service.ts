/**
 * Site carrière public : accès aux données et dépôt de candidature. SERVEUR UNIQUEMENT.
 *
 * Droits (rgpd CAR-01 à 05, 17) : le visiteur n'a ni session ni rôle. L'accès en base passe par des fonctions SQL ÉTROITES (liste blanche de champs,
 * filtre « Publiée + clôture non dépassée » appliqué en base) appelées avec la clé de service, qui n'existe que sur le serveur (D-049) et n'est
 * jamais envoyée au navigateur. Aucune route publique ne renvoie une ligne brute de la base ; aucun message d'erreur ne cite une cause technique.
 */
import { after } from "next/server";
import { accuseAutomatique } from "@/lib/recrutement/accuse-auto";
import { analyserCvCarte } from "@/lib/recrutement/analyse-cv";
import { planifierAnalyseIa } from "@/lib/recrutement/analyse-cv-llm";
import { randomBytes, randomInt } from "node:crypto";
import { dateDuJourParis } from "@/lib/import/outils";
import { utcVersParis } from "@/lib/recrutement/regles";
import { adminServeur } from "@/lib/supabase/admin";
import { configCarriere, secretCarriere } from "./config";
import { hacher, lireJeton } from "./jeton";
import {
  controlerPdfPublic, dateFr, ligneAvecFormule, messageSensiblePublic, genererReference, libelleCv, libelleService, lireSaisieDepot, messageCv, referenceOffreValide, validerDepot,
  type ErreursDepot,
} from "./regles";
import { MSG_CAR } from "./messages";
import { CHAMP_DOCUMENT, type GenreDocument } from "@/lib/recrutement/documents-regles";
import { enregistrerDocuments, type FichierDocument } from "@/lib/recrutement/documents-serveur";
import { validerReponses } from "@/lib/recrutement/questions-offre";
import { enregistrerReponses, questionsParReference } from "@/lib/recrutement/questions-offre-serveur";
import { VERSION_TEXTE_COURANTE } from "./texte-information";

export const BUCKET_CV = "cv-candidats";

function client() {
  const a = adminServeur();
  if (!a) throw new Error("Service indisponible");
  return a;
}

// ---------------------------------------------------------------------------
// Lecture publique (RG-CAR-01 à 04)
// ---------------------------------------------------------------------------
export interface OffreListe { reference: string; intitule: string; service: string | null; contrat: string | null; datePublication: string | null; dateCloture: string | null }
export interface OffreDetail extends OffreListe { description: string | null; profil: string | null; competences: string[] }

const texteOuNull = (v: unknown): string | null => (typeof v === "string" ? v : null);
function versListe(x: Record<string, unknown>): OffreListe {
  // Liste BLANCHE : seuls ces champs sortent, quoi que renvoie la base.
  return {
    reference: String(x.reference), intitule: String(x.intitule), service: libelleService(texteOuNull(x.service)), contrat: texteOuNull(x.contrat),
    datePublication: texteOuNull(x.date_publication), dateCloture: texteOuNull(x.date_cloture),
  };
}

export async function offresPubliques(jour: string = dateDuJourParis()): Promise<OffreListe[]> {
  const { data, error } = await client().rpc("car_offres_publiques", { p_jour: jour });
  if (error || !Array.isArray(data)) throw new Error("offres");
  return (data as Record<string, unknown>[]).map(versListe);
}

/** Même réponse (null) pour une offre inexistante, en Brouillon, Pourvue, Annulée, clôturée ou une référence mal formée (RG-CAR-04). */
export async function offrePublique(reference: unknown, jour: string = dateDuJourParis()): Promise<OffreDetail | null> {
  // Chemin identique pour une référence mal formée : la base est interrogée avec une valeur qui ne peut correspondre à aucune offre.
  const ref = referenceOffreValide(reference) ? reference : "x".repeat(32);
  const { data, error } = await client().rpc("car_offre_publique", { p_reference: ref, p_jour: jour });
  if (error) throw new Error("offre");
  if (!data || typeof data !== "object") return null;
  const x = data as Record<string, unknown>;
  return { ...versListe(x), description: texteOuNull(x.description), profil: texteOuNull(x.profil), competences: Array.isArray(x.competences) ? x.competences.filter((c): c is string => typeof c === "string") : [] };
}

// ---------------------------------------------------------------------------
// Dépôt (RG-CAR-05 à 13, 16)
// ---------------------------------------------------------------------------
/** `taille` : taille réelle du contenu reçu ; `octets` peut être vide si le fichier dépasse la limite (il n'est alors pas lu). */
export interface FichierDepose { nom: string; type: string; octets: Uint8Array; taille?: number }
export interface EntreeDepot { jeton: unknown; piege: unknown; saisie: Record<string, unknown>; fichier: FichierDepose | null; /** D-208 : documents complémentaires facultatifs. */ documents?: { genre: GenreDocument; fichier: FichierDepose }[]; /** D-417 : compétences confirmées par le candidat (déjà assainies) ; null/absent = analyse serveur du PDF. */ competences?: string[] | null; ip: string }
export type ResultatDepot =
  | { statut: "recu"; intitule: string; quand: { date: string; heure: string }; reference: string }
  | { statut: "champs"; erreurs: ErreursDepot & { cv?: string } & Record<string, string | undefined>; retireCv: boolean }
  | { statut: "offre_fermee" }
  | { statut: "limite" }
  | { statut: "probleme" }
  | { statut: "indisponible" };

export interface OptionsDepot { maintenant?: () => number; plancherMs?: number; alea?: (n: number) => number }
const PLANCHER_PAR_DEFAUT_MS = 1200;

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Dépôt d'une candidature. Ordre : interrupteur, limite par poste (refus compris), champ-piège, jeton signé, délai mini, validation des champs,
 * contrôle du PDF, puis UNE seule opération en base (offre ouverte relue, doublon, limite par e-mail, carte, historique, journal), puis le fichier.
 * Les issues qui dépendent de l'état de la base (reçu, doublon, offre fermée, limite) prennent le même temps (plancher), pour ne rien révéler.
 */
export async function deposer(e: EntreeDepot, o: OptionsDepot = {}): Promise<ResultatDepot> {
  const cfg = configCarriere();
  const secret = secretCarriere();
  if (!cfg.depotActif || !secret) return { statut: "indisponible" };
  const debut = Date.now();
  const r = await traiter(e, secret, o);
  if (r.statut === "recu" || r.statut === "offre_fermee" || r.statut === "limite" || r.statut === "probleme") {
    const reste = (o.plancherMs ?? PLANCHER_PAR_DEFAUT_MS) - (Date.now() - debut);
    if (reste > 0) await pause(reste);
  }
  return r;
}

async function traiter(e: EntreeDepot, secret: string, o: OptionsDepot): Promise<ResultatDepot> {
  const maintenant = (o.maintenant ?? Date.now)();
  const alea = o.alea ?? ((n: number) => randomInt(n));
  const a = client();
  try {
    // 1. Limite par poste : 5 envois par heure, REFUS COMPRIS (compteur haché, 24 h au plus)
    const lim = await a.rpc("car_limite_ip", { p_cle: hacher(secret, "ip", e.ip || "inconnue") });
    if (lim.error) return { statut: "probleme" };
    if (lim.data !== true) return { statut: "limite" };
    // 2. Champ-piège rempli : même message que la limite (E-07)
    if (typeof e.piege === "string" ? e.piege !== "" : e.piege !== undefined && e.piege !== null) return { statut: "limite" };
    // 3. Jeton signé : offre et version fixées à l'ouverture, délai minimal de 3 secondes
    const j = lireJeton(secret, e.jeton, maintenant);
    if (!j.ok) return j.raison === "expire" ? { statut: "probleme" } : { statut: "limite" };
    if (j.tropRapide) return { statut: "limite" };
    // Un formulaire ouvert avec un ancien texte d'information (version 1, « CV facultatif ») n'est plus accepté : la version enregistrée est toujours la courante (D-123).
    if (j.version !== VERSION_TEXTE_COURANTE) return { statut: "probleme" };
    // 4. Champs (RG-CAR-06 point 1 : CV OBLIGATOIRE, contrôle de forme AVANT toute lecture de la base, donc avant le contrôle de doublon : jamais de révélation d'un doublon)
    const saisie = lireSaisieDepot(e.saisie);
    const erreurs: ErreursDepot & { cv?: string } & Record<string, string | undefined> = validerDepot(saisie);
    // D-204 : questions de l'offre (mêmes pour tout visiteur : leur lecture ne révèle ni doublon ni état d'une candidature)
    const questions = await questionsParReference(j.reference);
    const brutReponses = e.saisie.reponses && typeof e.saisie.reponses === "object" ? (e.saisie.reponses as Record<string, unknown>) : {};
    const rep = validerReponses(questions, brutReponses, (t) => (messageSensiblePublic(t) ? MSG_CAR.MESSAGE_SENSIBLE : ligneAvecFormule(t) !== null ? "Une ligne commence par un signe qui n'est pas accepté (= + - @). Retirez-le." : null));
    for (const [rang, m] of Object.entries(rep.erreurs)) erreurs[`q${rang}`] = m;
    let retireCv = false;
    // Champ absent, fichier non choisi ou fichier de 0 octet : « sans CV » (même message, rien n'est enregistré)
    const fichier = e.fichier && (e.fichier.taille ?? e.fichier.octets.length) > 0 ? e.fichier : null;
    if (!fichier) erreurs.cv = MSG_CAR.CV_MANQUANT;
    else {
      const v = controlerPdfPublic(fichier.nom, fichier.type, fichier.octets, fichier.taille);
      if (v !== "ok") { erreurs.cv = messageCv(v, fichier.taille ?? fichier.octets.length); retireCv = true; }
    }
    // D-208 : documents complémentaires (facultatifs) : mêmes contrôles de forme que le CV, avant toute lecture de la base
    const docsValides: FichierDocument[] = [];
    for (const dd of e.documents ?? []) {
      if ((dd.fichier.taille ?? dd.fichier.octets.length) === 0) continue; // champ vide : pas de document
      const vd = controlerPdfPublic(dd.fichier.nom, dd.fichier.type, dd.fichier.octets, dd.fichier.taille);
      if (vd !== "ok") erreurs[CHAMP_DOCUMENT[dd.genre]] = messageCv(vd, dd.fichier.taille ?? dd.fichier.octets.length).replace("votre CV", "ce document");
      else docsValides.push({ genre: dd.genre, nom: dd.fichier.nom, octets: dd.fichier.octets });
    }
    if (!fichier || Object.keys(erreurs).length) return { statut: "champs", erreurs, retireCv };
    // 5. Tout ou rien en base
    const jour = dateDuJourParis(new Date(maintenant));
    const reference = genererReference(alea);
    const chemin = `carriere/${randomBytes(24).toString("hex")}.pdf`;
    const d = await a.rpc("car_deposer", {
      p_reference: j.reference, p_nom: saisie.nom, p_prenom: saisie.prenom, p_email: saisie.email, p_tel: saisie.telephone, p_message: saisie.message,
      p_cle_email: hacher(secret, "email", saisie.email), p_ref_candidature: reference, p_cv_chemin: chemin,
      p_cv_nom: libelleCv(saisie.prenom, saisie.nom), p_version: VERSION_TEXTE_COURANTE, p_jour: jour,
    });
    if (d.error || !d.data || typeof d.data !== "object") return { statut: "probleme" };
    const res = d.data as { ok: boolean; code?: string; id?: string; intitule?: string; enregistre_le?: string };
    if (!res.ok) {
      if (res.code === "CAR_OFFRE_FERMEE") return { statut: "offre_fermee" };
      if (res.code === "CAR_LIMITE") return { statut: "limite" };
      if (res.code === "CAR_DOUBLON") {
        // Même écran qu'un envoi accepté (E-02) : titre de l'offre relu, heure du moment, référence aléatoire reliée à aucune carte (E-03)
        const off = await offrePublique(j.reference, jour);
        if (!off) return { statut: "offre_fermee" };
        return { statut: "recu", intitule: off.intitule, quand: utcVersParis(new Date(maintenant).toISOString()), reference };
      }
      return { statut: "probleme" };
    }
    // D-204 : réponses aux questions, enregistrées juste après la carte ; en cas d'échec la carte est retirée (jamais une carte sans les réponses exigées)
    if (questions.length > 0 && res.id) {
      const er = await enregistrerReponses(String(res.id), rep.reponses);
      if (!er.ok) { await a.rpc("car_annuler_depot", { p_carte: res.id }); return { statut: "probleme" }; }
    }
    // 6. Fichier : écrit APRÈS la carte ; en cas d'échec la carte est retirée (jamais une carte avec un CV annoncé mais absent)
    {
      const up = await a.storage.from(BUCKET_CV).upload(chemin, fichier.octets, { contentType: "application/pdf", upsert: false });
      if (up.error) {
        await a.rpc("car_annuler_depot", { p_carte: res.id });
        return { statut: "probleme" };
      }
    }
    // D-208 : documents complémentaires, après le CV ; en cas d'échec, tout est retiré (carte, CV, documents déjà déposés)
    if (docsValides.length > 0 && res.id) {
      const ok = await enregistrerDocuments(a as unknown as Parameters<typeof enregistrerDocuments>[0], String(res.id), "carriere", docsValides);
      if (!ok) {
        await a.storage.from(BUCKET_CV).remove([chemin]).catch(() => undefined);
        await a.rpc("car_annuler_depot", { p_carte: res.id });
        return { statut: "probleme" };
      }
    }
    // D-185 : compétences repérées dans le CV déposé (au mieux : un échec n'empêche jamais le dépôt)
    // D-417 : si le candidat a vérifié la liste, seule cette liste est enregistrée (même vide : jamais d'ajout par le serveur)
    if (res.id && e.competences) {
      const rc = await a.rpc("rec_enregistrer_analyse_cv", { p_carte: res.id, p_statut: e.competences.length > 0 ? "lu" : "aucune", p_competences: e.competences, p_auteur: null, p_libelle: "Candidat (compétences confirmées au dépôt)" });
      if (rc.error || (rc.data as { ok?: boolean } | null)?.ok !== true) await analyserCvCarte(String(res.id), null, "Système (analyse du CV déposé)"); // repli : jamais de candidature sans analyse
    } else if (res.id) await analyserCvCarte(String(res.id), null, "Système (analyse du CV déposé)");
    // D-662 : analyse du CV par IA en tâche de fond APRÈS la candidature enregistrée (jamais bloquante ; sans clé ou désactivée : sans effet)
    if (res.id) planifierAnalyseIa(String(res.id), "Système (CV déposé)");
    // D-550 : accusé de réception automatique au candidat (au mieux : un échec n'empêche jamais le dépôt)
    // Envoyé APRÈS la réponse (after) : la durée d'un envoi SMTP ne doit pas distinguer un dépôt nouveau d'un doublon (plancher de temps).
    if (res.id) {
      const id = String(res.id);
      try { after(() => accuseAutomatique(id)); } catch { await accuseAutomatique(id); }
    }
    return { statut: "recu", intitule: String(res.intitule), quand: utcVersParis(String(res.enregistre_le ?? new Date(maintenant).toISOString())), reference };
  } catch {
    return { statut: "probleme" };
  }
}

export { dateFr };

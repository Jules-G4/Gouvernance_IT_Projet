/**
 * Site carrière public : règles PURES (RG-CAR-01 à 21). Aucune lecture de base, aucun secret : utilisables côté serveur comme dans les tests.
 * Le serveur refait tous les contrôles ; l'écran ne protège rien à lui seul.
 */
import { DOMAINES } from "@/lib/recrutement/vivier-regles";
import { libelleSensible, normaliserTexte } from "@/lib/recrutement/mots";
import { commenceParFormule } from "@/lib/recrutement/regles";
import { MSG_CAR } from "./messages";

export const SOURCE_SITE = "Site carrière";
export const LIMITES = { nom: 100, prenom: 100, email: 254, telephone: 20, message: 1000, cvOctets: 2 * 1024 * 1024, delaiMiniMs: 3000, jetonMaxMs: 24 * 3600 * 1000 } as const;

/** Libellé lisible d'un code service (RG-CAR-03 point 1) : jamais le code. */
export const libelleService = (code: string | null): string | null => (code ? DOMAINES.find((d) => d.code === code)?.libelle ?? null : null);
export const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"] as const;

/** Référence publique d'une offre : 32 caractères hexadécimaux aléatoires. Toute autre forme = même réponse que « offre inconnue » (RG-CAR-04). */
export const referenceOffreValide = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);

/** Date AAAA-MM-JJ → JJ/MM/AAAA. */
export const dateFr = (d: string) => d.split("-").reverse().join("/");

/** RG-CAR-02 : visible tant que la date du jour n'est pas STRICTEMENT supérieure à la date de clôture ; seule une offre Publiée est visible. */
export function offreVisible(o: { statut: string; dateCloture: string | null }, jour: string): boolean {
  return o.statut === "publiee" && (o.dateCloture === null || jour <= o.dateCloture);
}

// ---------------------------------------------------------------------------
// Référence de candidature (RG-CAR-16) : aléatoire, sans I, L, O, 0, 1 ; 3 groupes de 4 (exemple fictif K7QM-4D9X-ZT2B)
// ---------------------------------------------------------------------------
export const ALPHABET_REFERENCE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function genererReference(alea: (n: number) => number): string {
  const groupes: string[] = [];
  for (let g = 0; g < 3; g++) {
    let s = "";
    for (let i = 0; i < 4; i++) s += ALPHABET_REFERENCE[alea(ALPHABET_REFERENCE.length)];
    groupes.push(s);
  }
  return groupes.join("-");
}

// ---------------------------------------------------------------------------
// Validation du formulaire (RG-CAR-05, 07, 08)
// ---------------------------------------------------------------------------
export interface SaisieDepot { nom: string; prenom: string; email: string; telephone: string; message: string; case: boolean }
export type ErreursDepot = Partial<Record<"nom" | "prenom" | "email" | "telephone" | "message" | "case", string>>;

const longueur = (s: string) => Array.from(s).length;
/** « 1 012 » avec une espace ordinaire (milliers). */
const milliers = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
// eslint-disable-next-line no-control-regex
const CARACTERE_CONTROLE = /[\u0000-\u001F\u007F]/;
// eslint-disable-next-line no-control-regex
const CARACTERE_CONTROLE_MESSAGE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function lire(brut: Record<string, unknown>, cle: string): string {
  const v = brut[cle];
  return typeof v === "string" ? v : "";
}

/** Normalise la saisie brute (champs inconnus ignorés, types inattendus = vide) ; retours à la ligne unifiés ; espaces de début et de fin supprimés. */
export function lireSaisieDepot(brut: Record<string, unknown>): SaisieDepot {
  return {
    nom: lire(brut, "nom").trim(), prenom: lire(brut, "prenom").trim(), email: lire(brut, "email").trim(), telephone: lire(brut, "telephone").trim(),
    message: lire(brut, "message").replace(/\r\n?/g, "\n").trim(), case: brut.case === true || brut.case === "on" || brut.case === "true",
  };
}

/** RG-CAR-07 + E-08 : le filtre de RG-FIL-16 ET, sur le site public, l'expression « arrêt maladie » (donnée de santé) est aussi refusée. */
export function messageSensiblePublic(texte: string): boolean {
  return libelleSensible(texte) || /\barrets? maladie\b/.test(normaliserTexte(texte));
}

/** Première ligne (à partir de 1) d'un texte qui commence par = + - @ (RG-CAR-05 point 3 étendu au début de CHAQUE ligne, E-09), sinon null. */
export function ligneAvecFormule(texte: string): number | null {
  const i = texte.split("\n").findIndex((l) => commenceParFormule(l));
  return i === -1 ? null : i + 1;
}

export const EMAIL_PUBLIC = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Les quatre champs d'identité et de contact : ceux du dépôt public ET ceux que le RH_ADMIN peut rectifier (D-124). */
export interface Coordonnees { nom: string; prenom: string; email: string; telephone: string }
export type ErreursCoordonnees = Partial<Record<keyof Coordonnees, string>>;
/** Jeu de messages d'erreur : le candidat est vouvoyé (M-CAR-10 à 14), le RH tutoyé (M-CAR-67). Les RÈGLES sont les mêmes, écrites une seule fois. */
export interface MessagesCoordonnees {
  nomVide: string; prenomVide: string; emailVide: string; emailForme: string; emailLong: string; telephone: string; formule: string; caractere: string;
  nomLong: (n: number) => string; prenomLong: (n: number) => string;
}
export const MESSAGES_CANDIDAT: MessagesCoordonnees = {
  nomVide: MSG_CAR.NOM_VIDE, prenomVide: MSG_CAR.PRENOM_VIDE, emailVide: MSG_CAR.EMAIL_VIDE, emailForme: MSG_CAR.EMAIL_FORME, emailLong: MSG_CAR.EMAIL_LONG,
  telephone: MSG_CAR.TELEPHONE, formule: MSG_CAR.FORMULE, caractere: MSG_CAR.CARACTERE,
  nomLong: (n) => `Votre nom fait ${n} caractères : ${n - LIMITES.nom} de trop. Raccourcissez-le (${LIMITES.nom} au plus).`,
  prenomLong: (n) => `Votre prénom fait ${n} caractères : ${n - LIMITES.prenom} de trop. Raccourcissez-le (${LIMITES.prenom} au plus).`,
};

/**
 * RG-CAR-05 + D-026 : nom et prénom de 1 à 100 caractères, e-mail de forme valide de 254 caractères au plus, téléphone facultatif (chiffres, espaces, points, tirets,
 * « + » en première position, 20 caractères au plus), aucun texte qui commence par = + - @ (le « + » reste permis au début du téléphone), aucun caractère de contrôle.
 * UNE SEULE source pour le formulaire public et la rectification par le RH (D-124).
 */
export function validerCoordonnees(s: Coordonnees, m: MessagesCoordonnees): ErreursCoordonnees {
  const e: ErreursCoordonnees = {};
  const texte = (cle: "nom" | "prenom", max: number, vide: string, trop: (n: number) => string) => {
    const v = s[cle];
    if (!v) e[cle] = vide;
    else if (longueur(v) > max) e[cle] = trop(longueur(v));
    else if (commenceParFormule(v)) e[cle] = m.formule;
    else if (CARACTERE_CONTROLE.test(v)) e[cle] = m.caractere;
  };
  texte("nom", LIMITES.nom, m.nomVide, m.nomLong);
  texte("prenom", LIMITES.prenom, m.prenomVide, m.prenomLong);
  // E-mail : forme seulement (RG-REC-16), 254 caractères au plus ; refus d'un début « = + - @ » (D-026)
  if (!s.email) e.email = m.emailVide;
  else if (longueur(s.email) > LIMITES.email) e.email = m.emailLong;
  else if (commenceParFormule(s.email) || CARACTERE_CONTROLE.test(s.email)) e.email = commenceParFormule(s.email) ? m.formule : m.emailForme;
  else if (!EMAIL_PUBLIC.test(s.email)) e.email = m.emailForme;
  // Téléphone : facultatif ; chiffres, espaces, points, tirets ; « + » seulement en première position
  if (s.telephone) {
    if (/^[=@-]/.test(s.telephone)) e.telephone = m.formule;
    else if (longueur(s.telephone) > LIMITES.telephone || !/^\+?[0-9 .-]+$/.test(s.telephone) || !/[0-9]/.test(s.telephone)) e.telephone = m.telephone;
  }
  return e;
}

export function validerDepot(s: SaisieDepot): ErreursDepot {
  const e: ErreursDepot = { ...validerCoordonnees(s, MESSAGES_CANDIDAT) };
  // Message : facultatif, 1 000 caractères au plus, aucune ligne qui commence par = + - @, aucun mot sensible
  if (s.message) {
    const n = longueur(s.message);
    const ligne = ligneAvecFormule(s.message);
    if (n > LIMITES.message) e.message = `Votre message fait ${milliers(n)} caractères : ${milliers(n - LIMITES.message)} de trop. Raccourcissez-le (1 000 au plus).`;
    else if (ligne !== null) e.message = `La ligne ${ligne} de votre message commence par un signe qui n'est pas accepté (= + - @). Retirez-le.`;
    else if (CARACTERE_CONTROLE_MESSAGE.test(s.message)) e.message = MSG_CAR.CARACTERE;
    else if (messageSensiblePublic(s.message)) e.message = MSG_CAR.MESSAGE_SENSIBLE;
  }
  if (!s.case) e.case = MSG_CAR.CASE;
  return e;
}

/** « 2 champs sont à corriger. » (M-CAR-28) */
export const resumeErreurs = (n: number) =>
  `Votre candidature n'a pas été envoyée : ${n === 1 ? "1 champ est à corriger." : `${n} champs sont à corriger.`}`;

// ---------------------------------------------------------------------------
// CV (RG-CAR-06, QRC-10 A) : PDF reconnu par son CONTENU et son extension, 2 Mo au plus mesurés sur le contenu reçu
// ---------------------------------------------------------------------------
export type VerdictCv = "ok" | "type" | "taille" | "illisible" | "actif";
// D-662 : /OpenAction n'est refusé que s'il porte une ACTION (dictionnaire ou référence : script, lancement) ; sous sa forme « destination » (/OpenAction [page /Fit]),
// écrite par LibreOffice, Word et Qt pour « ouvrir à la page 1 », il est bénin. Les flux binaires (images, polices) sont exclus de la recherche :
// un « /JS » y apparaît par hasard dans des octets compressés.
const MARQUEURS_ACTIFS = /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia)(?![A-Za-z0-9])|\/OpenAction(?!\s*\[)(?![A-Za-z0-9])/;
const SANS_FLUX = (t: string) => t.replace(/stream\r?\n[\s\S]*?endstream/g, "stream endstream");
const MARQUEUR_CHIFFRE = /\/Encrypt(?![A-Za-z0-9])/;

export function controlerPdfPublic(nom: string, typeDeclare: string, octets: Uint8Array, taille: number = octets.length): VerdictCv {
  if (!/\.pdf$/i.test(nom)) return "type";
  if (typeDeclare && typeDeclare !== "application/pdf") return "type";
  if (taille === 0) return "illisible";
  // La taille est celle du contenu REÇU (jamais un en-tête annoncé) ; un fichier trop gros n'est pas lu en entier.
  if (taille > LIMITES.cvOctets) return "taille";
  if (octets.length < 5 || String.fromCharCode(...octets.slice(0, 5)) !== "%PDF-") return "type";
  const texte = new TextDecoder("latin1").decode(octets);
  if (MARQUEUR_CHIFFRE.test(texte)) return "illisible";
  if (MARQUEURS_ACTIFS.test(SANS_FLUX(texte))) return "actif";
  return "ok";
}

/** Message du CV selon le verdict (M-CAR-21 à 24). `octets` sert à la taille affichée (« 2,5 Mo »). */
export function messageCv(v: Exclude<VerdictCv, "ok">, octets: number): string {
  if (v === "type") return MSG_CAR.CV_TYPE;
  if (v === "taille") return `Ce fichier fait ${(octets / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo : c'est trop lourd. Choisissez un PDF de 2 Mo au plus.`;
  if (v === "actif") return MSG_CAR.CV_ACTIF;
  return MSG_CAR.CV_ILLISIBLE;
}

/** Libellé neutre du CV (RG-CAR-06 point 6) : jamais le nom du fichier d'origine ; 100 caractères au plus. */
export const libelleCv = (prenom: string, nom: string) => Array.from(`CV de ${prenom} ${nom}`).slice(0, 100).join("");

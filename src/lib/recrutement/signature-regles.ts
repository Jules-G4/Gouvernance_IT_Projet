/**
 * D-334 (RG-REC-141 à 145) : signature électronique SIMPLE de l'offre de contrat. Calcul PUR.
 * Preuve : empreinte SHA-256 du document, instant de la décision, nom saisi, empreinte hachée de l'adresse du visiteur. Le lien contient un secret aléatoire de 32 octets ;
 * la base ne garde que son empreinte. Le lien expire au bout de 14 jours. Régénérer un lien annule le précédent.
 */
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";

export const VALIDITE_LIEN_SIGNATURE_JOURS = 14;
export const nouveauSecretSignature = (): string => randomBytes(32).toString("base64url");
export const empreinteLienSignature = (secret: string): string => createHash("sha256").update(`signature:${secret}`).digest("hex");
export const empreinteDocument = (octets: Uint8Array): string => createHash("sha256").update(octets).digest("hex");
export const secretSignatureValide = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{43}$/.test(v);
export const empreinteVisiteur = (secret: string, adresse: string): string => createHmac("sha256", secret).update(`visiteur:${adresse.trim().toLowerCase()}`).digest("hex");
export const expirationLien = (maintenant: Date): Date => new Date(maintenant.getTime() + VALIDITE_LIEN_SIGNATURE_JOURS * 86_400_000);
export const lienSignature = (base: string, secret: string) => `${base.replace(/\/$/, "")}/carrieres/signature/${secret}`;

export type DecisionSignature = "signee" | "refusee";
export function validerDecision(brut: { decision?: unknown; nom?: unknown; lu?: unknown }): { ok: true; decision: DecisionSignature; nom: string } | { ok: false; champs: Record<string, string> } {
  const champs: Record<string, string> = {};
  const decision = brut.decision === "signee" || brut.decision === "refusee" ? brut.decision : null;
  const nom = typeof brut.nom === "string" ? brut.nom.trim().replace(/\s+/g, " ") : "";
  if (!decision) champs.decision = "Choisis d'accepter ou de refuser l'offre.";
  if (decision === "signee") {
    if (nom.length < 3 || nom.length > 100) champs.nom = "Saisis ton prénom et ton nom (3 à 100 caractères).";
    if (brut.lu !== true) champs.lu = "Coche la case pour confirmer que tu as lu l'offre.";
  }
  return Object.keys(champs).length || !decision ? { ok: false, champs } : { ok: true, decision, nom: decision === "signee" ? nom : "" };
}

/** Conditions que le SIRH ne connaît pas (S-REC-30) : le RH les saisit AVANT l'envoi, elles figurent dans le document signé. */
export interface ConditionsOffre { remuneration: string; dateEntree: string; lieu: string }
export function validerConditions(brut: Record<string, unknown>, aujourdhui: string): { ok: true; v: ConditionsOffre } | { ok: false; champs: Record<string, string> } {
  const t = (k: string) => (typeof brut[k] === "string" ? (brut[k] as string).trim().replace(/\s+/g, " ") : "");
  const champs: Record<string, string> = {};
  const remuneration = t("remuneration"), dateEntree = t("dateEntree"), lieu = t("lieu");
  const formule = (v: string) => /^[=+\-@]/.test(v);
  if (remuneration.length < 3 || remuneration.length > 80) champs.remuneration = "Indique la rémunération (3 à 80 caractères), par exemple « 42 000 € brut par an ».";
  else if (formule(remuneration)) champs.remuneration = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateEntree) || Number.isNaN(Date.parse(`${dateEntree}T00:00:00Z`))) champs.dateEntree = "Saisis la date d'entrée en fonction.";
  else if (dateEntree < aujourdhui) champs.dateEntree = "La date d'entrée ne peut pas être dans le passé.";
  if (lieu.length < 3 || lieu.length > 100) champs.lieu = "Indique le lieu de travail (3 à 100 caractères).";
  else if (formule(lieu)) champs.lieu = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  return Object.keys(champs).length ? { ok: false, champs } : { ok: true, v: { remuneration, dateEntree, lieu } };
}

// ---------------------------------------------------------------------------
// D-336 (RG-REC-146 à 149) : code à usage unique reçu par courriel, journal d'audit, page de preuve
// ---------------------------------------------------------------------------
export const VALIDITE_CODE_MINUTES = 10;
export const ESSAIS_CODE_MAX = 5;
/** Code à 6 chiffres tiré avec un générateur cryptographique. */
export const nouveauCode = (): string => String(randomInt(0, 1_000_000)).padStart(6, "0");
/** Seule l'empreinte du code est conservée, liée au lien : le même code sur un autre lien ne donne pas la même empreinte. */
export const empreinteCode = (secret: string, code: string): string => createHash("sha256").update(`code:${secret}:${code}`).digest("hex");
export const codeValide = (v: unknown): v is string => typeof v === "string" && /^\d{6}$/.test(v.replace(/\s/g, ""));
export const nettoyerCode = (v: string): string => v.replace(/\s/g, "");
export const expirationCode = (maintenant: Date): Date => new Date(maintenant.getTime() + VALIDITE_CODE_MINUTES * 60_000);

/** Courriel du code : jamais le lien ni le contenu de l'offre, seulement le code et sa durée. */
export function courrielCode(prenom: string, code: string): { objet: string; corps: string } {
  return {
    objet: "Votre code pour signer votre offre",
    corps: `Bonjour ${prenom},\n\nVotre code de confirmation : ${code}\n\nIl est valable ${VALIDITE_CODE_MINUTES} minutes et ne s'utilise qu'une fois. Merci de le saisir sur la page de signature de votre offre.\nSi vous n'avez rien demandé, veuillez ignorer ce message : rien ne sera signé sans ce code.`,
  };
}

export type EvenementAudit = "code_envoye" | "code_faux" | "code_valide" | "code_bloque" | "signee" | "refusee";
export const LIBELLE_AUDIT: Record<EvenementAudit, string> = {
  code_envoye: "Code envoyé par courriel", code_faux: "Code erroné saisi", code_valide: "Code confirmé", code_bloque: "Essais épuisés, code bloqué", signee: "Offre acceptée", refusee: "Offre refusée",
};
export interface LigneAudit { evenement: EvenementAudit; aLe: string; visiteur: string | null }

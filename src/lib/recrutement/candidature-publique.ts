/**
 * Candidature depuis la page publique d'une offre (RG-REC-57 à 59). Fonctions pures, sans accès à la base : testées dans tests/.
 * La base refait les mêmes contrôles (migration 20261201000001) : le navigateur n'a jamais le dernier mot.
 */

export const TAILLE_CV_MAX = 2 * 1024 * 1024;

export interface SaisiePublique {
  nom: unknown; prenom: unknown; email: unknown; telephone: unknown;
  accordVivier: unknown; infoLue: unknown; cvLien: unknown;
}
export type CodeChampPublique = "nom" | "prenom" | "email" | "telephone" | "info" | "cv";
export type ResultatValidation =
  | { ok: true; valeurs: { nom: string; prenom: string; email: string; telephone: string | null; accordVivier: boolean; cvLien: string | null } }
  | { ok: false; champs: Partial<Record<CodeChampPublique, string>> };

const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Contrôle des champs saisis. Le CV (fichier ou lien) est vérifié à part. */
export function validerCandidaturePublique(s: SaisiePublique): ResultatValidation {
  const champs: Partial<Record<CodeChampPublique, string>> = {};
  const nom = texte(s.nom);
  const prenom = texte(s.prenom);
  const email = texte(s.email).toLowerCase();
  const telephone = texte(s.telephone);
  if (nom.length < 1 || nom.length > 100) champs.nom = "Indique ton nom (100 caractères au plus).";
  if (prenom.length < 1 || prenom.length > 100) champs.prenom = "Indique ton prénom (100 caractères au plus).";
  if (!EMAIL.test(email) || email.length > 255) champs.email = "Vérifie ton adresse e-mail.";
  if (telephone.length > 20) champs.telephone = "Le téléphone est trop long (20 caractères au plus).";
  if (s.infoLue !== true && s.infoLue !== "oui") champs.info = "Lis l'information sur l'utilisation de tes données avant d'envoyer.";
  if (Object.keys(champs).length > 0) return { ok: false, champs };
  const lien = texte(s.cvLien);
  return {
    ok: true,
    valeurs: {
      nom, prenom, email, telephone: telephone || null,
      accordVivier: s.accordVivier === true || s.accordVivier === "oui",
      cvLien: lien || null,
    },
  };
}

/** Un CV PDF réel : bon en-tête %PDF, taille ≤ 2 Mo. Le nom d'origine n'est jamais utilisé comme nom de fichier. */
export function pdfValide(octets: Uint8Array, tailleMax = TAILLE_CV_MAX): boolean {
  if (octets.length === 0 || octets.length > tailleMax) return false;
  return octets[0] === 0x25 && octets[1] === 0x50 && octets[2] === 0x44 && octets[3] === 0x46 && octets[4] === 0x2d; // %PDF-
}

/** Lien de CV : HTTPS seulement, 255 caractères au plus. */
export function lienCvValide(lien: string | null): boolean {
  return lien === null || (lien.startsWith("https://") && lien.length <= 255);
}

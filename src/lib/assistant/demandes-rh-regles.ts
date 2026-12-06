/**
 * D-341 (Jules J2, cadrage D-340 section 0 ter) : « Demander à la RH ». Calcul pur : lecture et validation de la saisie, transitions de statut.
 * Le navigateur n'envoie que la catégorie (liste fermée), le message écrit par la personne et la page d'où elle écrit ; l'auteur est relu côté serveur.
 */
export const CATEGORIES_DEMANDE_RH = ["absences", "entretiens", "recrutement", "donnees", "outil", "autre"] as const;
export type CategorieDemandeRh = (typeof CATEGORIES_DEMANDE_RH)[number];
export type StatutDemandeRh = "envoyee" | "prise_en_charge" | "traitee";
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 1000;
/** 5 demandes en cours au plus par personne (aussi contrôlé par la fonction SQL). */
export const MAX_EN_COURS = 5;

export interface SaisieDemandeRh { categorie: string; message: string; page: string | null }

const PAGE = /^\/[a-z0-9\-/_]{0,119}$/i;

export function lireSaisieDemandeRh(brut: unknown): SaisieDemandeRh {
  const o = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
  const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const page = texte(o.page);
  return { categorie: texte(o.categorie), message: texte(o.message), page: PAGE.test(page) ? page : null };
}

/** Erreurs par champ (vide = saisie valide). Une formule de tableur en tête est refusée (export RH). */
export function validerDemandeRh(s: SaisieDemandeRh): Record<string, string> {
  const e: Record<string, string> = {};
  if (!(CATEGORIES_DEMANDE_RH as readonly string[]).includes(s.categorie)) e.categorie = "Choisis un sujet dans la liste.";
  if (s.message.length < MESSAGE_MIN) e.message = `Écris au moins ${MESSAGE_MIN} caractères pour que la RH comprenne ta demande.`;
  else if (s.message.length > MESSAGE_MAX) e.message = `${MESSAGE_MAX} caractères au maximum.`;
  else if (/^[=+\-@]/.test(s.message)) e.message = "Commence ton message par une lettre ou un chiffre.";
  return e;
}

/** envoyee -> prise_en_charge -> traitee, ou envoyee -> traitee. */
export function transitionPermise(de: StatutDemandeRh, vers: unknown): vers is StatutDemandeRh {
  return (de === "envoyee" && (vers === "prise_en_charge" || vers === "traitee")) || (de === "prise_en_charge" && vers === "traitee");
}

/** La demande préparée par Jules : la dernière question tapée dans le tiroir (texte de la personne, dans son navigateur), à relire avant envoi. */
export const brouillonDepuisQuestion = (question: string | null | undefined): string =>
  question && question.trim() ? `Bonjour, j'ai posé cette question à Jules : « ${question.trim().slice(0, 200)} ». ` : "";

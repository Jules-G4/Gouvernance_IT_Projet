/**
 * D-322 (RG-REC-COO-01 à 04) : cooptation, règles PURES. Le collaborateur donne prénom, nom, e-mail de la personne et confirme qu'elle est d'accord
 * d'être contactée ; le RH la contacte (information de la personne) avant toute candidature. Aucune donnée sensible : message de 300 caractères au plus.
 */
import { estEmail } from "./regles";

export const MAX_MESSAGE_COOPTATION = 300;
export const MAX_COOPTATIONS_EN_ATTENTE = 5;
export interface SaisieCooptation { prenom: string; nom: string; email: string; message: string; accord: boolean }

export function validerCooptation(s: SaisieCooptation): Record<string, string> {
  const e: Record<string, string> = {};
  if (!s.prenom.trim() || s.prenom.length > 100) e.prenom = "Saisis le prénom (100 caractères au plus).";
  if (!s.nom.trim() || s.nom.length > 100) e.nom = "Saisis le nom (100 caractères au plus).";
  if (!estEmail(s.email.trim())) e.email = "Cette adresse e-mail n'est pas valide.";
  if (s.message.length > MAX_MESSAGE_COOPTATION) e.message = `Ton message dépasse ${MAX_MESSAGE_COOPTATION} caractères.`;
  if (/^[=+\-@]/.test(s.prenom.trim()) || /^[=+\-@]/.test(s.nom.trim()) || /^[=+\-@]/.test(s.message.trim())) e.prenom = "Un texte ne peut pas commencer par =, +, - ou @.";
  if (!s.accord) e.accord = "Confirme que cette personne est d'accord pour être contactée par le service RH.";
  return e;
}

export const lireSaisieCooptation = (brut: unknown): SaisieCooptation => {
  const o = brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {};
  const t = (k: string) => (typeof o[k] === "string" ? (o[k] as string).slice(0, 400).trim() : "");
  return { prenom: t("prenom"), nom: t("nom"), email: t("email").toLowerCase(), message: t("message"), accord: o.accord === true };
};

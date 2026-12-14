/**
 * D-424 (RG-REC-DEM-05) : proposition d'offre rédigée par le manager dans sa demande de recrutement (calcul pur, sans Next.js ni Supabase).
 * Contenu : description du poste, profil recherché, compétences, questions aux candidats (mêmes bornes que le formulaire d'offre du RH).
 * La réponse « indispensable » d'une question (aide au tri) reste réservée au RH : elle est retirée ici. Tout est facultatif.
 */
import { lireCompetences } from "./regles";
import { nettoyerQuestions, type QuestionOffre } from "./questions-offre";

export interface PropositionOffre { description: string; profil: string; competences: string[]; questions: Omit<QuestionOffre, "rang" | "attendue">[] }
export const PROPOSITION_VIDE: PropositionOffre = { description: "", profil: "", competences: [], questions: [] };

export function validerProposition(brut: unknown): { ok: true; v: PropositionOffre | null } | { ok: false; champs: Record<string, string> } {
  if (brut === undefined || brut === null) return { ok: true, v: null };
  if (typeof brut !== "object" || Array.isArray(brut)) return { ok: false, champs: { proposition: "La proposition d'offre n'est pas valide." } };
  const o = brut as Record<string, unknown>;
  const t = (k: string) => (typeof o[k] === "string" ? (o[k] as string).trim() : "");
  const champs: Record<string, string> = {};
  const description = t("description"), profil = t("profil");
  if (description.length > 2000) champs.description = "La description fait 2 000 caractères au plus.";
  if (profil.length > 2000) champs.profil = "Le profil recherché fait 2 000 caractères au plus.";
  const competences = lireCompetences(typeof o.competences === "string" ? o.competences : Array.isArray(o.competences) ? o.competences.filter((x) => typeof x === "string").join(",") : "");
  if (competences.length > 20) champs.competences = "20 compétences au plus.";
  const q = nettoyerQuestions(o.questions);
  if (q === null) champs.questions = "Une question n'est pas valide : 5 questions au plus, 200 caractères, 2 à 6 réponses de 80 caractères pour un choix.";
  if (Object.keys(champs).length) return { ok: false, champs };
  const questions = (q ?? []).map(({ libelle, genre, options, obligatoire }) => ({ libelle, genre, options, obligatoire }));
  if (!description && !profil && competences.length === 0 && questions.length === 0) return { ok: true, v: null };
  return { ok: true, v: { description, profil, competences, questions } };
}

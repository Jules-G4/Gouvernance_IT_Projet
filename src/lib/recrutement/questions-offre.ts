/**
 * D-204 : questions personnalisées d'une offre (calcul pur, utilisable par les écrans). Jusqu'à 5 questions ; chacune est « à choisir » (2 à 6 réponses
 * possibles) ou « à rédiger » (1 000 caractères au plus), obligatoire ou non. Les réponses ne servent jamais à classer ni à calculer (RG-REC-27) ;
 * elles ne doivent contenir aucune information sensible (même consigne que les compétences, RG-FIL-16).
 */
export type GenreQuestion = "choix" | "texte";
export interface QuestionOffre { rang: number; libelle: string; genre: GenreQuestion; options: string[]; obligatoire: boolean }
export const MAX_QUESTIONS_OFFRE = 5;
export const MAX_OPTIONS = 6;
export const MAX_REPONSE = 1000;
export const CONSIGNE_REPONSES = "Réponds sur le poste uniquement. N'écris aucune information de santé, de handicap, de grossesse, d'opinion, de syndicat ou de vie privée.";

/** Nettoie ce que le navigateur envoie pour l'éditeur de questions : null si une valeur est hors limites. La base revérifie tout. */
export function nettoyerQuestions(brut: unknown): Omit<QuestionOffre, "rang">[] | null {
  if (brut === undefined || brut === null) return [];
  if (!Array.isArray(brut) || brut.length > MAX_QUESTIONS_OFFRE) return null;
  const res: Omit<QuestionOffre, "rang">[] = [];
  for (const x of brut) {
    if (!x || typeof x !== "object") return null;
    const o = x as Record<string, unknown>;
    const libelle = typeof o.libelle === "string" ? o.libelle.trim() : "";
    if (libelle === "") continue; // une ligne laissée vide est ignorée
    if (libelle.length > 200) return null;
    const genre = o.genre === "choix" ? "choix" : o.genre === "texte" ? "texte" : null;
    if (!genre) return null;
    let options: string[] = [];
    if (genre === "choix") {
      options = (Array.isArray(o.options) ? o.options : []).map((v) => (typeof v === "string" ? v.trim() : "")).filter((v) => v !== "");
      if (options.length < 2 || options.length > MAX_OPTIONS || options.some((v) => v.length > 80)) return null;
    }
    res.push({ libelle, genre, options, obligatoire: o.obligatoire === true });
  }
  return res;
}

/** Réponses d'un candidat : { rang → texte }. Retourne les erreurs par rang et les réponses nettoyées (vides retirées). */
/** `controleTexte` : contrôle supplémentaire d'une réponse rédigée (mots sensibles, ligne commençant par = + - @) ; renvoie le message d'erreur ou null. */
export function validerReponses(questions: QuestionOffre[], saisie: Record<string, unknown>, controleTexte?: (texte: string) => string | null): { erreurs: Record<number, string>; reponses: Record<string, string> } {
  const erreurs: Record<number, string> = {};
  const reponses: Record<string, string> = {};
  for (const q of questions) {
    const v = typeof saisie[String(q.rang)] === "string" ? (saisie[String(q.rang)] as string).trim() : "";
    if (v === "") { if (q.obligatoire) erreurs[q.rang] = "Cette question est obligatoire."; continue; }
    if (v.length > MAX_REPONSE) { erreurs[q.rang] = `Ta réponse est trop longue (${MAX_REPONSE} caractères au plus).`; continue; }
    if (q.genre === "choix" && !q.options.includes(v)) { erreurs[q.rang] = "Choisis une des réponses proposées."; continue; }
    if (q.genre === "texte" && controleTexte) { const m = controleTexte(v); if (m) { erreurs[q.rang] = m; continue; } }
    reponses[String(q.rang)] = v;
  }
  return { erreurs, reponses };
}

/** Réponse d'un candidat telle qu'affichée dans la fiche (le libellé de la question est recopié à l'envoi). */
export interface ReponseVue { rang: number; question: string; reponse: string }

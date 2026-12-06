/**
 * D-204 : questions personnalisées d'une offre (calcul pur, utilisable par les écrans). Jusqu'à 5 questions ; chacune est « à choisir » (2 à 6 réponses
 * possibles, une seule ou plusieurs : D-218) ou « à rédiger » (1 000 caractères au plus), obligatoire ou non. Les réponses ne servent jamais à classer ni à calculer (RG-REC-27) ;
 * elles ne doivent contenir aucune information sensible (même consigne que les compétences, RG-FIL-16).
 */
export type GenreQuestion = "choix" | "choix_multiple" | "texte";
/** D-218 : séparateur des réponses d'un choix multiple dans le texte enregistré (une option ne contient jamais de saut de ligne). */
export const SEPARATEUR_CHOIX = "\n";
export const estChoix = (g: GenreQuestion) => g === "choix" || g === "choix_multiple";
export interface QuestionOffre { rang: number; libelle: string; genre: GenreQuestion; options: string[]; obligatoire: boolean; /** D-320 (RG-REC-27 bis) : réponse indispensable d'une question à choix unique ; null = aucune. */ attendue?: string | null }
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
    const genre = o.genre === "choix" ? "choix" : o.genre === "choix_multiple" ? "choix_multiple" : o.genre === "texte" ? "texte" : null;
    if (!genre) return null;
    let options: string[] = [];
    if (genre !== "texte") {
      options = (Array.isArray(o.options) ? o.options : []).map((v) => (typeof v === "string" ? v.trim() : "")).filter((v) => v !== "");
      if (options.length < 2 || options.length > MAX_OPTIONS || options.some((v) => v.length > 80 || v.includes("\n")) || new Set(options).size !== options.length) return null;
    }
    const attendue = genre === "choix" && typeof o.attendue === "string" && options.includes(o.attendue.trim()) ? o.attendue.trim() : null;
    res.push({ libelle, genre, options, obligatoire: o.obligatoire === true, ...(attendue ? { attendue } : {}) });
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
    if (q.genre === "choix_multiple") {
      const choisies = v.split(SEPARATEUR_CHOIX).map((x) => x.trim());
      if (choisies.some((x) => !q.options.includes(x)) || new Set(choisies).size !== choisies.length) { erreurs[q.rang] = "Choisis parmi les réponses proposées."; continue; }
      reponses[String(q.rang)] = q.options.filter((o) => choisies.includes(o)).join(SEPARATEUR_CHOIX); // dans l'ordre de l'offre
      continue;
    }
    if (q.genre === "texte" && controleTexte) { const m = controleTexte(v); if (m) { erreurs[q.rang] = m; continue; } }
    reponses[String(q.rang)] = v;
  }
  return { erreurs, reponses };
}

/** Réponse d'un candidat telle qu'affichée dans la fiche (le libellé de la question est recopié à l'envoi). */
export interface ReponseVue { rang: number; question: string; reponse: string }

/**
 * D-320 (RG-REC-27 bis) : critères indispensables non remplis. AIDE AU TRI seulement : le résultat s'affiche sur la fiche, jamais de refus ni de classement automatique
 * (décision humaine, RGPD art. 22). Une question sans réponse n'est pas comptée comme non remplie (elle peut être facultative).
 */
export interface CritereNonRempli { question: string; attendue: string; reponse: string }
export function criteresNonRemplis(questions: Pick<QuestionOffre, "rang" | "libelle" | "attendue">[], reponses: Pick<ReponseVue, "rang" | "reponse">[]): CritereNonRempli[] {
  const res: CritereNonRempli[] = [];
  for (const q of questions) {
    if (!q.attendue) continue;
    const r = reponses.find((x) => x.rang === q.rang);
    if (r && r.reponse !== q.attendue) res.push({ question: q.libelle, attendue: q.attendue, reponse: r.reponse });
  }
  return res;
}

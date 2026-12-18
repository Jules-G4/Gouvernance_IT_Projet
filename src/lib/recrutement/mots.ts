/**
 * Recherche par mots (RG-FIL-02, 03, 05, 06) et mots sensibles (RG-FIL-16) : fonctions PURES, sans accès aux données, utilisables côté
 * serveur comme côté navigateur (le navigateur ne fait que prévenir l'utilisateur ; le serveur refait tous les contrôles).
 * Aucun score, aucun rang, aucun nombre de mots trouvés n'est calculé ici (RG-FIL-05).
 */

export const MIN_LETTRES = 2;
export const MAX_MOTS = 5;
export const MAX_CARACTERES = 50;
/** Nombre de recherches par personne et par minute (RG-FIL-17). */
export const LIMITE_PAR_MINUTE = 30;

/** Minuscules, accents supprimés, ponctuation et tirets traités comme des espaces (RG-FIL-02 point 2). */
export function normaliserTexte(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** Les mots (« jetons ») d'un texte normalisé. */
export const jetons = (t: string): string[] => normaliserTexte(t).split(" ").filter(Boolean);

export type CodeSaisieMots = "FIL_CRITERE" | "FIL_COURT" | "FIL_TROP_MOTS" | "FIL_TROP_LONG";
export type LectureMots = { ok: true; mots: string[] } | { ok: false; code: CodeSaisieMots };

/**
 * RG-FIL-02 : lit la saisie (texte, ou liste de mots) : 50 caractères et 5 mots au plus, 2 caractères au moins par mot, doublons comptés une fois.
 * Une saisie sans aucun mot (vide, espaces, seulement de la ponctuation) équivaut à une barre vide. Rien n'est ignoré en silence.
 */
export function lireMots(brut: unknown): LectureMots {
  if (brut === undefined || brut === null) return { ok: true, mots: [] };
  let texte: string;
  if (typeof brut === "string") texte = brut;
  else if (Array.isArray(brut) && brut.length <= 20 && brut.every((x) => typeof x === "string")) texte = (brut as string[]).join(" ");
  else return { ok: false, code: "FIL_CRITERE" };
  if (texte.trim().length > MAX_CARACTERES) return { ok: false, code: "FIL_TROP_LONG" };
  const mots = [...new Set(jetons(texte))];
  if (mots.length > MAX_MOTS) return { ok: false, code: "FIL_TROP_MOTS" };
  if (mots.some((m) => [...m].length < MIN_LETTRES)) return { ok: false, code: "FIL_COURT" };
  return { ok: true, mots };
}

/**
 * D-484 (RG-FIL-20) : zones de recherche d'une candidature = nom, prénom, compétences déclarées ET compétences repérées dans le CV.
 * Les compétences du CV sont des libellés d'un référentiel fermé (jamais le texte du CV, RG-FIL-04 inchangé sur ce point).
 */
export const zonesCandidature = (l: { numero?: string | null; nom: string; prenom: string; competences?: string[] | null; competences_cv?: string[] | null }): string[] =>
  [...(l.numero ? [l.numero] : []), l.nom, l.prenom, ...(l.competences ?? []), ...(l.competences_cv ?? [])];

/**
 * RG-FIL-03 : un mot est trouvé s'il est identique à un mot, ou le début d'un mot, des zones données (nom, prénom, compétences, jamais autre chose).
 * Tous les mots saisis doivent être trouvés (ET) ; l'ordre est sans effet.
 */
export function correspond(mots: string[], zones: string[]): boolean {
  if (mots.length === 0) return true;
  const tous = zones.flatMap(jetons);
  return mots.every((m) => tous.some((j) => j.startsWith(m)));
}

// ---------------------------------------------------------------------------
// RG-FIL-16 : mots sensibles (liste fermée de 12 radicaux, 6 expressions tolérées). Un filet, pas une garantie (S-FIL-07, S-FIL-08).
// ---------------------------------------------------------------------------
const RADICAUX_DEBUT = ["handicap", "maladie", "malade", "grossesse", "syndicat", "syndical", "religi", "ethni", "origine"] as const;
const RADICAUX_ENTIERS = ["rqth", "sante", "enceinte"] as const;
const EXPRESSIONS_TOLEREES = [
  "mur d enceinte", "enceinte acoustique", "arret maladie", "arrets maladie", "referent handicap", "relations syndicales", "sante au travail",
].map((e) => e.split(" "));

const jetonSensible = (j: string) =>
  RADICAUX_DEBUT.some((r) => j.startsWith(r)) || RADICAUX_ENTIERS.some((r) => j === r || j === `${r}s`);

/** RG-FIL-16 points 2 à 5 : vrai si un mot du libellé est sensible hors des expressions tolérées. */
export function libelleSensible(texte: string): boolean {
  const mots = jetons(texte);
  const toleres = new Set<number>();
  for (const expr of EXPRESSIONS_TOLEREES) {
    for (let i = 0; i + expr.length <= mots.length; i++) {
      if (expr.every((e, k) => mots[i + k] === e)) expr.forEach((_, k) => toleres.add(i + k));
    }
  }
  return mots.some((m, i) => jetonSensible(m) && !toleres.has(i));
}

/** RG-FIL-16 point 7 : position (à partir de 1) de la première compétence sensible, sinon null. */
export function positionCompetenceSensible(competences: readonly string[]): number | null {
  const i = competences.findIndex((c) => libelleSensible(c));
  return i === -1 ? null : i + 1;
}

/** RG-FIL-16 point 8 : la recherche est refusée si l'un des mots saisis est sensible (les mots sont pris dans l'ordre saisi pour reconnaître une expression tolérée). */
export const motsSensibles = (mots: readonly string[]) => libelleSensible(mots.join(" "));

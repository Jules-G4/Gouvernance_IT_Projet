/**
 * Paramètres du site (D-166, RG-PAR-01 à 04) : préférences d'affichage de la personne, mémorisées dans un cookie de CE navigateur
 * (aucune donnée personnelle, aucun envoi à un tiers). Le serveur ne retient que des valeurs d'une liste fermée.
 * Langue : le français est la seule langue disponible pour l'instant ; l'anglais est annoncé « bientôt » (aucune traduction n'est inventée).
 */
export const COOKIE_PREFERENCES = "jules_prefs";
export const TAILLES = ["normale", "grande", "tres-grande"] as const;
export const ANIMATIONS = ["normales", "reduites"] as const;
export const LANGUES = ["fr"] as const;

export type TailleTexte = (typeof TAILLES)[number];
export type Animations = (typeof ANIMATIONS)[number];
export type Langue = (typeof LANGUES)[number];
export interface Preferences { langue: Langue; taille: TailleTexte; animations: Animations }

export const PREFERENCES_PAR_DEFAUT: Preferences = { langue: "fr", taille: "normale", animations: "normales" };

/** Lit un texte brut (cookie ou saisie) : toute valeur hors liste est ramenée à la valeur par défaut, jamais d'erreur. */
export function lirePreferences(brut: unknown): Preferences {
  let o: Record<string, unknown> = {};
  if (typeof brut === "string") {
    try { const j = JSON.parse(brut); if (j && typeof j === "object" && !Array.isArray(j)) o = j as Record<string, unknown>; } catch { /* cookie illisible : valeurs par défaut */ }
  } else if (brut && typeof brut === "object" && !Array.isArray(brut)) o = brut as Record<string, unknown>;
  const dans = <T extends string>(liste: readonly T[], v: unknown, defaut: T): T => (typeof v === "string" && (liste as readonly string[]).includes(v) ? (v as T) : defaut);
  return {
    langue: dans(LANGUES, o.langue, PREFERENCES_PAR_DEFAUT.langue),
    taille: dans(TAILLES, o.taille, PREFERENCES_PAR_DEFAUT.taille),
    animations: dans(ANIMATIONS, o.animations, PREFERENCES_PAR_DEFAUT.animations),
  };
}

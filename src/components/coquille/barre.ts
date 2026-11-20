/**
 * État de la barre latérale (D-080) : ouvert, compact (icônes) ou fermé.
 * Il est mémorisé dans un cookie de l'appareil (et non dans le stockage du navigateur) pour que le serveur le lise
 * AVANT le premier affichage : la page arrive déjà dans le bon état, sans flash. Aucune donnée personnelle.
 */
export type EtatBarre = "ouvert" | "compact" | "ferme";
export const CLE_BARRE = "jules.barre-laterale";
export const SUITE: Record<EtatBarre, EtatBarre> = { ouvert: "compact", compact: "ferme", ferme: "ouvert" };
export const TEXTE_BARRE: Record<EtatBarre, string> = {
  ouvert: "Réduire le menu (icônes seules)",
  compact: "Fermer le menu",
  ferme: "Ouvrir le menu",
};

/** Valeur lue (cookie) → état ; toute valeur inconnue ou absente donne « ouvert ». */
export function etatBarreDepuis(valeur: string | null | undefined): EtatBarre {
  return valeur === "compact" || valeur === "ferme" || valeur === "ouvert" ? valeur : "ouvert";
}

/** Texte du cookie à écrire (1 an, tout le site, jamais envoyé vers un autre site). */
export function cookieBarre(etat: EtatBarre): string {
  return `${CLE_BARRE}=${etat}; path=/; max-age=31536000; SameSite=Lax`;
}

/** Mémoire locale de l'état (D-100) : une valeur parmi 3, aucune donnée personnelle ; le cookie ci-dessus sert au premier affichage, ceci au navigateur. */
export const CLE_BARRE_LOCALE = "jules.barre";
/** Largeur choisie par la poignée → état le plus proche (crans à 256, 72 et 0 px). */
export function etatPourLargeur(x: number): EtatBarre {
  return x < 36 ? "ferme" : x < 164 ? "compact" : "ouvert";
}
/** Flèches de la poignée : gauche réduit (large, étroite, masquée), droite agrandit. */
export function etatApresFleche(e: EtatBarre, touche: string): EtatBarre {
  if (touche === "ArrowLeft") return e === "ouvert" ? "compact" : "ferme";
  if (touche === "ArrowRight") return e === "ferme" ? "compact" : "ouvert";
  return e;
}
export const LARGEURS_BARRE: Record<EtatBarre, number> = { ouvert: 256, compact: 72, ferme: 0 };

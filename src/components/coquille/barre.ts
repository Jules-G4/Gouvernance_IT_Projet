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

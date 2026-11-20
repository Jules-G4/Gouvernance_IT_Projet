/**
 * Mémoire de la visite guidée de l'accueil (D-094, D-095) : un simple indicateur d'interface dans le navigateur (localStorage).
 * Aucune donnée personnelle (valeur « 1 »), rien n'est envoyé au serveur ni stocké en base. Si le navigateur refuse le stockage,
 * la visite se propose à chaque connexion et se passe en un clic (rendu dégradé, jamais une erreur).
 */
export const CLE_VISITE = "visite-vue";
export const EVENEMENT_REVOIR_VISITE = "jules:revoir-visite";

export type StockageVisite = Pick<Storage, "getItem" | "setItem">;

/** Stockage du navigateur, ou null s'il est absent ou interdit (navigation privée, réglage du navigateur). */
export function stockageNavigateur(): StockageVisite | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Vrai seulement si l'indicateur est lisible ET posé ; toute impossibilité de lire se comporte comme « pas encore vue ». */
export function visiteDejaVue(s: StockageVisite | null): boolean {
  try {
    return s !== null && s.getItem(CLE_VISITE) === "1";
  } catch {
    return false;
  }
}

/** Retourne faux si l'écriture est impossible (la visite sera reproposée à la prochaine connexion). */
export function marquerVisiteVue(s: StockageVisite | null): boolean {
  try {
    if (s === null) return false;
    s.setItem(CLE_VISITE, "1");
    return true;
  } catch {
    return false;
  }
}

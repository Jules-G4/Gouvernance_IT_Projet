/**
 * Carte « À faire maintenant » de l'accueil (D-091, docs/produit/a-faire-maintenant.md) : règles d'ordre et de plafond.
 * Fonctions pures, sans lecture ni écriture : le serveur leur donne des nombres et des textes déjà calculés par les services existants.
 *
 * Règles (RG-GTA-137, 139) :
 * - 3 lignes au plus, une phrase et un seul lien par ligne ;
 * - les actions passent avant les informations ; à égalité, l'ordre du tableau de la spécification (champ « ordre ») ;
 *   à ordre égal, l'ordre de réception (les rappels arrivent déjà « plus récent d'abord ») ;
 * - aucun score, aucun état mémorisé : tout est recalculé à chaque affichage ;
 * - une source en panne n'efface pas les autres ; si rien d'autre ne s'affiche, on le dit (« panne »), jamais un faux « Tout est à jour ».
 */
export const MAX_LIGNES_FAIRE = 3;

export interface LigneFaire {
  /** Identifiant stable de la ligne (pour la clé d'affichage et les tests). */
  id: string;
  /** Rang dans le tableau de la spécification (1 = première). */
  ordre: number;
  /** Information à lire : passe après toute action. */
  information?: boolean;
  /** Retard : accent « attention » (icône et mot, jamais la couleur seule). */
  attention?: boolean;
  texte: string;
  lien: { href: string; libelle: string };
}

export type SourceFaire = { statut: "ok"; lignes: LigneFaire[] } | { statut: "panne" };
export type CarteFaire = { etat: "lignes"; lignes: LigneFaire[] } | { etat: "a_jour" } | { etat: "panne" };

export const sourceOk = (lignes: (LigneFaire | null)[] = []): SourceFaire => ({ statut: "ok", lignes: lignes.filter((l): l is LigneFaire => l !== null) });
export const sourcePanne: SourceFaire = { statut: "panne" };

/** Ordre figé : actions, puis informations ; puis ordre du tableau ; tri stable (l'ordre de réception départage). */
export function ordonner(lignes: LigneFaire[]): LigneFaire[] {
  return lignes
    .map((l, i) => ({ l, i }))
    .sort((a, b) => Number(!!a.l.information) - Number(!!b.l.information) || a.l.ordre - b.l.ordre || a.i - b.i)
    .map((x) => x.l);
}

export function composerCarte(sources: SourceFaire[]): CarteFaire {
  const lignes = ordonner(sources.flatMap((s) => (s.statut === "ok" ? s.lignes : [])));
  if (lignes.length > 0) return { etat: "lignes", lignes: lignes.slice(0, MAX_LIGNES_FAIRE) };
  return sources.some((s) => s.statut === "panne") ? { etat: "panne" } : { etat: "a_jour" };
}

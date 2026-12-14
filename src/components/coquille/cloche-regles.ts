/**
 * D-425 : règle pure de la cloche « À faire » : lignes restantes après un masquage (une ligne ou toutes). Le serveur reste seul juge
 * (RG-GTA-150) ; ceci ne sert qu'à l'affichage immédiat, relu depuis le serveur en cas de refus.
 */
export function retirerLignes<T extends { id: string }>(lignes: readonly T[], ids: readonly string[] | "toutes"): T[] {
  return ids === "toutes" ? [] : lignes.filter((l) => !ids.includes(l.id));
}

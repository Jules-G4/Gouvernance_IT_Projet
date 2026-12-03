/** D-222 : les choix des filtres sont toujours rangés par ordre alphabétique français (accents et casse ignorés, nombres dans l'ordre naturel). */
const COMPARATEUR = new Intl.Collator("fr", { sensitivity: "base", numeric: true });
export function trierAlphabetique<T>(liste: readonly T[], libelle: (x: T) => string): T[] {
  return [...liste].sort((a, b) => COMPARATEUR.compare(libelle(a), libelle(b)));
}

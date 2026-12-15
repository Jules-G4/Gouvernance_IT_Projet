/** D-222 : les choix des filtres sont toujours rangés par ordre alphabétique français (accents et casse ignorés, nombres dans l'ordre naturel). */
const COMPARATEUR = new Intl.Collator("fr", { sensitivity: "base", numeric: true });
export function trierAlphabetique<T>(liste: readonly T[], libelle: (x: T) => string): T[] {
  return [...liste].sort((a, b) => COMPARATEUR.compare(libelle(a), libelle(b)));
}

/**
 * Listes déroulantes : options rangées par ordre alphabétique (D-481). Restent en place : l'option vide ou « tous » (en tête), « Autre(s) » (en dernier).
 * Une liste dont un libellé commence par un chiffre (notes, durées, niveaux) garde son ordre, comme toute liste marquée `ordreFixe` (ordre logique : étapes, statuts).
 */
export interface OptionTriable { cle: string; libelle: string; valeur: string }
export function trierOptions<T extends OptionTriable>(options: readonly T[]): T[] {
  if (options.some((o) => /^\d/.test(o.libelle.trim()))) return [...options];
  const tete = (o: T) => o.valeur === "" || /^tou(s|tes)?$/i.test(o.valeur);
  const fin = (o: T) => /^autres?\b/i.test(o.libelle.trim());
  const rang = (o: T) => (tete(o) ? 0 : fin(o) ? 2 : 1);
  return [...options].sort((a, b) => rang(a) - rang(b) || (rang(a) === 1 ? COMPARATEUR.compare(a.libelle, b.libelle) : 0));
}

/**
 * Suggestions de la barre de recherche (D-140, RG-VIV-17, RG-STA-03) : fonction pure, testée dans tests/recrutement-suggestions.test.ts.
 * Dès 1 lettre tapée, propose les libellés (offres, directions, niveaux) dont un mot COMMENCE par le texte, sans casse ni accents
 * (même règle de début de mot que la recherche, D-052 point 1). Exemple : « Pa » propose « Paie » et « Gestion de paie ».
 * Les propositions viennent uniquement de listes déjà affichées à la personne (jamais d'un nom de candidat) ; aucun score, aucun classement :
 * ordre = libellés dont le PREMIER mot correspond d'abord, puis ordre alphabétique.
 */
import { correspondRecherche, normaliser } from "@/lib/recherche";

export interface Suggestion { groupe: string; valeur: string; libelle: string }

export const MAX_SUGGESTIONS = 8;

export function suggerer(texte: string, options: readonly Suggestion[], deja: readonly string[] = [], max = MAX_SUGGESTIONS): Suggestion[] {
  const t = texte.trim();
  if (t === "") return [];
  const n = normaliser(t);
  const exclues = new Set(deja);
  return options
    .filter((o) => !exclues.has(`${o.groupe}:${o.valeur}`) && correspondRecherche([o.libelle], t))
    .sort((a, b) => {
      const pa = normaliser(a.libelle).startsWith(n) ? 0 : 1;
      const pb = normaliser(b.libelle).startsWith(n) ? 0 : 1;
      return pa - pb || a.libelle.localeCompare(b.libelle, "fr", { sensitivity: "base" });
    })
    .slice(0, max);
}

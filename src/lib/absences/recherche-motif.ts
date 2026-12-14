/**
 * Recherche d'un motif d'absence par quelques lettres (retour de recette GTA du 14/12/2026, RG-GTA-181).
 * Fonction pure : ne filtre que les types déjà autorisés pour le contrat (RG-GTA-60), jamais d'autres ; accents et casse ignorés.
 */
import { LIBELLES_TYPES } from "./messages";
import type { TypeAbsence } from "./regles";

const normaliser = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

/** Types autorisés dont le libellé contient chaque mot saisi. Recherche vide : liste vide (l'écran montre alors les onglets). */
export function motifsCorrespondants(recherche: string, autorises: readonly TypeAbsence[]): TypeAbsence[] {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  if (mots.length === 0) return [];
  return autorises.filter((t) => {
    const l = normaliser(LIBELLES_TYPES[t]);
    return mots.every((m) => l.includes(m));
  });
}

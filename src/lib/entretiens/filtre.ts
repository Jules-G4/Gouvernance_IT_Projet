/**
 * Recherche dans les listes d'entretiens (D-090, priorité 2, étape 1).
 * Filtre navigateur sur des lignes DÉJÀ autorisées par le serveur : nom, prénom, matricule, service et évaluateur,
 * début de mot, sans casse ni accents (même règle que src/lib/recherche.ts). Jamais le contenu d'un entretien,
 * jamais le potentiel ni la 9-box : ces champs ne figurent pas dans les lignes.
 */
import { correspondRecherche } from "@/lib/recherche";

/** RG-ENT-30 : nom, prénom, matricule, service et évaluateur de la ligne (jamais le contenu d'un entretien). */
export interface LigneFiltrable { evalue: string; service: string; evaluateur?: string; evalueId?: number }

export function filtrerEntretiens<T extends LigneFiltrable>(lignes: readonly T[], recherche: string): T[] {
  return lignes.filter((l) => correspondRecherche([l.evalue, l.service, l.evaluateur ?? "", l.evalueId === undefined ? "" : String(l.evalueId)], recherche));
}

/** Phrase annoncée aux lecteurs d'écran : vide sans recherche ou sans résultat (l'état vide prend le relais). */
export function phraseResultats(visibles: number, total: number, recherche: string): string {
  if (recherche.trim() === "" || visibles === 0) return "";
  return `${visibles} résultat${visibles > 1 ? "s" : ""} sur ${total}`;
}

/**
 * Liste nominative à la clôture d'une offre (D-090 P2 étape 3, RG-REC-15) : les candidatures encore en colonne active passeront en « Refusé »
 * (motif « Poste pourvu ou offre annulée »). Seuls le prénom, le nom et l'étape sont affichés : ni e-mail, ni téléphone, ni CV, ni note.
 */
import { COLONNES_ACTIVES } from "./regles";
import type { Colonne } from "./regles";

export interface CandidatureAClore { prenom: string; nom: string; colonne: Colonne }

/** Candidatures qui seront refusées : colonnes actives, sauf la candidature intégrée (cas « Pourvue »). Tri par nom puis prénom. */
export function candidaturesAClore(cartes: readonly (CandidatureAClore & { id?: string })[], exclureId?: string): CandidatureAClore[] {
  return cartes
    .filter((c) => (COLONNES_ACTIVES as readonly string[]).includes(c.colonne) && (exclureId === undefined || c.id !== exclureId))
    .map((c) => ({ prenom: c.prenom, nom: c.nom, colonne: c.colonne }))
    .sort((p, q) => p.nom.localeCompare(q.nom, "fr") || p.prenom.localeCompare(q.prenom, "fr"));
}

export const MAX_AFFICHEES = 20;

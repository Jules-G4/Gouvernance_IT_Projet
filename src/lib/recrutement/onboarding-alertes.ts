/**
 * D-242 (R32) : alerte « arrivée proche, checklist incomplète » : calcul PUR sur la liste d'onboardings déjà filtrée par le serveur.
 * Seuil d'affichage de 7 jours (aucune règle métier nouvelle) ; nombres et prénoms/noms déjà visibles dans la liste.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import type { LigneOnboarding } from "./onboarding";

export const SEUIL_ARRIVEE_JOURS = 7;

/** Arrivées entre aujourd'hui et J+7 (incluses) dont la checklist n'est pas à 100 %, les plus proches d'abord. */
export function arriveesAVerifier(lignes: LigneOnboarding[], dateRef: string): LigneOnboarding[] {
  const limite = ajouterJours(dateRef, SEUIL_ARRIVEE_JOURS);
  return lignes
    .filter((l) => l.statut !== "collaborateur_cree" && l.arrivee >= dateRef && l.arrivee <= limite && l.pourcent < 100)
    .sort((a, b) => a.arrivee.localeCompare(b.arrivee));
}

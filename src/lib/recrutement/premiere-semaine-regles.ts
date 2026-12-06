/**
 * D-303 (RG-ONB-SEM-01, 02) : « Ma première semaine » dans « Mon arrivée ». Calcul pur.
 * Visible à partir de J-7 (minimisation : la personne n'est pas encore salariée). Programme = tâches « Premier jour » de la checklist (RG-REC-121).
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { PHASE_TACHE } from "./onboarding-echeances";
import { TACHES } from "./regles";

export const JOURS_AVANT_PREMIERE_SEMAINE = 7;

export function premiereSemaineVisible(dateRef: string, arrivee: string): boolean {
  return dateRef >= ajouterJours(arrivee, -JOURS_AVANT_PREMIERE_SEMAINE);
}

/** Moments du premier jour, dans l'ordre de la checklist. */
export function programmePremierJour(): string[] {
  return TACHES.filter((t) => PHASE_TACHE[t.numero] === "premier_jour").map((t) => t.libelle);
}

export type Collegue = { prenom: string; nom: string; poste: string };

/** RG-ONB-SEM-02 : collègues actifs du même manager (prénom, nom, poste seulement), sans la personne elle-même, triés par nom. */
export function equipe(lignes: { id: number; prenom: string; nom: string; poste: string | null; embauche: string | null; fin: string | null }[], moi: number, dateRef: string): Collegue[] {
  return lignes
    .filter((l) => l.id !== moi && (!l.embauche || l.embauche <= dateRef) && (!l.fin || l.fin >= dateRef))
    .map((l) => ({ prenom: l.prenom, nom: l.nom, poste: l.poste ?? "" }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"));
}

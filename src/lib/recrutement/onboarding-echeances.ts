/**
 * RG-REC-121 (D-283) : échéance et phase de chaque tâche de la checklist d'intégration (calcul PUR, aucune donnée nouvelle en base).
 * Les échéances se déduisent de la date d'arrivée (et de la fin de période d'essai pour la tâche 6) : elles bougent seules si l'arrivée est corrigée.
 * Phases : Avant l'arrivée (accès informatiques, jour ouvré précédent), Premier jour (accueil RH, matériel, équipe),
 * Premier mois (formation d'intégration, 30 jours après l'arrivée), Période d'essai (fin d'essai).
 */
import { ajouterJours, estJourOuvre } from "@/lib/absences/calendrier";
import type { PeriodeEssai } from "./regles";

export type PhaseOnboarding = "avant" | "premier_jour" | "premier_mois" | "essai";
export const PHASES_ONBOARDING: readonly { id: PhaseOnboarding; libelle: string }[] = [
  { id: "avant", libelle: "Avant l'arrivée" },
  { id: "premier_jour", libelle: "Premier jour" },
  { id: "premier_mois", libelle: "Premier mois" },
  { id: "essai", libelle: "Période d'essai" },
];
export const PHASE_TACHE: Readonly<Record<number, PhaseOnboarding>> = { 1: "premier_jour", 2: "premier_jour", 3: "avant", 4: "premier_jour", 5: "premier_mois", 6: "essai" };
export const DELAI_FORMATION_JOURS = 30;

/** Jour ouvré (ni week-end ni férié) strictement avant la date donnée. */
export function jourOuvrePrecedent(d: string): string {
  let j = ajouterJours(d, -1);
  while (!estJourOuvre(j)) j = ajouterJours(j, -1);
  return j;
}

/** Échéance d'une tâche (AAAA-MM-JJ), ou null (tâche 6 sans période d'essai datée). */
export function echeanceTache(numero: number, arrivee: string, essai: PeriodeEssai): string | null {
  switch (PHASE_TACHE[numero]) {
    case "avant": return jourOuvrePrecedent(arrivee);
    case "premier_jour": return arrivee;
    case "premier_mois": return ajouterJours(arrivee, DELAI_FORMATION_JOURS);
    case "essai": return essai.genre === "date" ? essai.fin : null;
    default: return null;
  }
}

export type EtatEcheance = "faite" | "en_retard" | "aujourdhui" | "a_venir" | "sans_echeance";
export function etatEcheance(echeance: string | null, cochee: boolean, dateRef: string): EtatEcheance {
  if (cochee) return "faite";
  if (!echeance) return "sans_echeance";
  if (echeance < dateRef) return "en_retard";
  return echeance === dateRef ? "aujourdhui" : "a_venir";
}

/** Tâches non cochées dont l'échéance est passée (hors tâches sans objet). */
export const tachesEnRetard = (taches: { echeance: string | null; cochee: boolean; etat: string }[], dateRef: string) =>
  taches.filter((t) => t.etat !== "sans_objet" && etatEcheance(t.echeance, t.cochee, dateRef) === "en_retard").length;

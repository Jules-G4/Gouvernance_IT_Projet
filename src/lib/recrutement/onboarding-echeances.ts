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

/**
 * D-681 (RG-ONB-DEP-01) : dépendance d'une tâche. « Accès informatiques » (3) attend le contrat signé ET validé par le RH ; tant que ce n'est pas le cas, la tâche est
 * « bloquée par le contrat » et le retard est imputé à la pièce, pas au responsable de la tâche. Sans dossier d'arrivée (ou DPAE faite), aucune dépendance.
 */
export function bloqueePar(numero: number, dossier: { cree: boolean; dpaeFaite: boolean; contrat: "absent" | "deposee" | "validee" | "refusee" }): string | null {
  if (numero !== 3 || !dossier.cree || dossier.dpaeFaite || dossier.contrat === "validee") return null;
  return dossier.contrat === "absent" ? "contrat signé non déposé" : dossier.contrat === "deposee" ? "contrat signé à valider par le RH" : "contrat signé refusé, à redéposer";
}

export type EtatEtapeFrise = "fait" | "en_cours" | "a_venir";
export interface EtapeFrise { libelle: string; sous: string; date: string; etat: EtatEtapeFrise }
/** RG-ONB-FRI-01 : frise personnelle J-30 → J+90 ; l'étape en cours est la première dont la date n'est pas passée. */
export function frisePersonnelle(arrivee: string, dateRef: string): EtapeFrise[] {
  const defs: [string, string, number][] = [["J-30", "offre", -30], ["J-15", "préboarding", -15], ["J-7", "pièces", -7], ["J0", "arrivée", 0], ["J+30", "mi-parcours", 30], ["J+90", "fin d'essai", 90]];
  const pts = defs.map(([libelle, sous, d]) => ({ libelle, sous, date: ajouterJours(arrivee, d) }));
  const courant = pts.findIndex((p) => p.date >= dateRef);
  return pts.map((p, i) => ({ ...p, etat: courant === -1 || i < courant ? "fait" : i === courant ? "en_cours" : "a_venir" }));
}

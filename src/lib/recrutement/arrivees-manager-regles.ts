/**
 * D-315 (RG-ONB-MGR-01, 02) : « Préparer l'arrivée » pour le manager de l'offre. Calcul PUR.
 * Le manager ne voit pas l'onboarding (D-248) : il ne reçoit que l'essentiel de SA recrue (prénom, nom, date d'arrivée, préparatifs restants).
 * Fenêtre : de J-14 à J (l'arrivée du jour compte encore). Préparatifs = tâches 2 (matériel), 3 (accès), 4 (présentation de l'équipe).
 */
import { ajouterJours } from "@/lib/absences/calendrier";

export const FENETRE_ARRIVEE_JOURS = 14;
export const TACHES_MANAGER = [3, 2, 4] as const; // ordre de préparation : accès, matériel, équipe
const LIBELLE: Record<number, string> = { 2: "matériel", 3: "accès informatiques", 4: "présentation de l'équipe" };

export interface ArriveeBrute { onboardingId?: string; offreId: string; prenom: string; nom: string; arrivee: string; collaborateurCree: boolean; faites: number[] }
export interface ArriveeAPreparer { onboardingId?: string; offreId: string; prenom: string; nom: string; arrivee: string; jours: number; restants: string[] }

export function arriveesAPreparer(l: ArriveeBrute[], dateRef: string): ArriveeAPreparer[] {
  const fin = ajouterJours(dateRef, FENETRE_ARRIVEE_JOURS);
  return l
    .filter((a) => !a.collaborateurCree && a.arrivee >= dateRef && a.arrivee <= fin)
    .map((a) => ({
      onboardingId: a.onboardingId, offreId: a.offreId, prenom: a.prenom, nom: a.nom, arrivee: a.arrivee,
      jours: Math.round((Date.parse(a.arrivee) - Date.parse(dateRef)) / 86400000),
      restants: TACHES_MANAGER.filter((n) => !a.faites.includes(n)).map((n) => LIBELLE[n]),
    }))
    .filter((a) => a.restants.length > 0)
    .sort((p, q) => p.arrivee.localeCompare(q.arrivee) || p.nom.localeCompare(q.nom, "fr"));
}

export function texteArrivee(a: ArriveeAPreparer): string {
  const [, m, j] = a.arrivee.split("-");
  const quand = a.jours === 0 ? "aujourd'hui" : a.jours === 1 ? "demain" : `dans ${a.jours} jours (${j}/${m})`;
  return `${a.prenom} ${a.nom} arrive ${quand} : prépare ${a.restants.join(", ")}.`;
}

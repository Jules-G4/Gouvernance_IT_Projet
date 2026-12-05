/**
 * D-303 (RG-ONB-PAR-02) : les 3 tâches du parrain d'intégration et leurs échéances (calcul pur, déduites de la date d'arrivée).
 * Le parrainage est « en cours » de J-7 à J+40 (la tâche J+30 laisse 10 jours de marge).
 */
import { ajouterJours } from "@/lib/absences/calendrier";

export const TACHES_PARRAIN = [
  { numero: 1, libelle: "Présenter l'équipe le premier jour", decalage: 0 },
  { numero: 2, libelle: "Déjeuner ensemble la première semaine", decalage: 4 },
  { numero: 3, libelle: "Faire un point à J+30", decalage: 30 },
] as const;

export function echeanceParrain(numero: number, arrivee: string): string {
  const t = TACHES_PARRAIN.find((x) => x.numero === numero);
  return ajouterJours(arrivee, t ? t.decalage : 0);
}

export function parrainageEnCours(arrivee: string, dateRef: string): boolean {
  return dateRef >= ajouterJours(arrivee, -7) && dateRef <= ajouterJours(arrivee, 40);
}

/** Tâches restantes dont l'échéance est atteinte ou proche (7 jours). */
export function tachesParrainAFaire(arrivee: string, faites: number[], dateRef: string): number {
  return TACHES_PARRAIN.filter((t) => !faites.includes(t.numero) && echeanceParrain(t.numero, arrivee) <= ajouterJours(dateRef, 7)).length;
}

/** RG-ONB-PAR-01 : parrain possible = actif, même service que l'offre, ni le manager de l'offre ni la recrue. */
export function parrainPossible(p: { id: number; service: string | null; embauche: string | null; fin: string | null }, offre: { service: string | null; manager: number | null }, recrue: number | null, dateRef: string): boolean {
  return (!p.embauche || p.embauche <= dateRef) && (!p.fin || p.fin >= dateRef) && p.service !== null && p.service === offre.service && p.id !== offre.manager && p.id !== recrue;
}

/**
 * D-392 (benchmark P0-D / KPI) : « délai de première action RH » = temps entre la réception d'une candidature et le premier mouvement humain
 * (avance, retour, refus, intégration), en MÉDIANE et avec la taille de l'échantillon. La création par le site et la clôture automatique ne comptent pas
 * comme une action. Sous 5 candidatures traitées, aucune valeur (échantillon trop petit).
 */
export const SEUIL_PREMIERE_ACTION = 5;
const ACTIONS = new Set(["avance", "retour", "refus", "integration"]);

export interface EvenementPA { candidature_id: string; evenement: string; cree_le: string }
export interface CarteSansDate { id: string; creeLe: string }

export function delaiPremiereAction(cartes: CarteSansDate[], evenements: EvenementPA[]): { medianeJours: number | null; echantillon: number } {
  const premiere = new Map<string, number>();
  for (const e of evenements) {
    if (!ACTIONS.has(e.evenement)) continue;
    const t = Date.parse(e.cree_le);
    if (Number.isNaN(t)) continue;
    const p = premiere.get(e.candidature_id);
    if (p === undefined || t < p) premiere.set(e.candidature_id, t);
  }
  const jours: number[] = [];
  for (const c of cartes) {
    const p = premiere.get(c.id), d = Date.parse(c.creeLe);
    if (p === undefined || Number.isNaN(d) || p < d) continue;
    jours.push((p - d) / 86_400_000);
  }
  if (jours.length < SEUIL_PREMIERE_ACTION) return { medianeJours: null, echantillon: jours.length };
  jours.sort((a, b) => a - b);
  const m = jours.length % 2 ? jours[(jours.length - 1) / 2] : (jours[jours.length / 2 - 1] + jours[jours.length / 2]) / 2;
  return { medianeJours: Math.round(m * 10) / 10, echantillon: jours.length };
}

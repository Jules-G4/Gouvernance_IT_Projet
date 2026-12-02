/** D-203 : constantes et calcul pur des événements du calendrier (utilisables par l'écran, sans accès serveur). */
export interface EvenementVue { id: string; date: string; heure: string; dureeMinutes: number; titre: string; note: string }
export const DUREES_EVENEMENT = [15, 30, 45, 60, 90, 120, 240, 480] as const;

/** Un créneau proposé chevauche-t-il une ligne de l'agenda ? Avertissement, jamais un blocage. */
export function chevauche(heure: string, dureeMinutes: number, l: { heure: string; dureeMinutes: number }): boolean {
  const m = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  return m(heure) < m(l.heure) + l.dureeMinutes && m(l.heure) < m(heure) + dureeMinutes;
}

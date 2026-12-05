/** D-303 : écart en jours calendaires entre deux dates AAAA-MM-JJ (null si une date est invalide). */
export function joursEntreDates(debut: string, fin: string): number | null {
  const d = Date.parse(`${debut.slice(0, 10)}T00:00:00Z`), f = Date.parse(`${fin.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d) || Number.isNaN(f) ? null : Math.round((f - d) / 86400000);
}

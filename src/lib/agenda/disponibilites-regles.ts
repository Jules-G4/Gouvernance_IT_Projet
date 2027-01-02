/**
 * RG-CAL-21 (D-720) : personne « Pas disponible » sur le créneau d'une réunion qu'on planifie. Calculs PURS.
 * Seul le fait d'être pris sort d'ici : jamais la source, le titre ni le motif.
 */

export interface Prise { personne: number; debutMin: number; finMin: number }
export const enMinutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

/** Personnes demandées dont une prise recouvre [début, fin[ : deux créneaux qui se touchent ne se recouvrent pas. */
export function personnesPrises(demandees: readonly number[], prises: readonly Prise[], debut: string, fin: string): number[] {
  const d = enMinutes(debut), f = enMinutes(fin);
  const pris = new Set(prises.filter((p) => p.debutMin < f && d < p.finMin).map((p) => p.personne));
  return demandees.filter((id) => pris.has(id));
}

/** Créneau interrogeable : à partir d'aujourd'hui, 30 personnes au plus, fin après le début. Sinon null (rien n'est lu). */
export function lireDemande(b: { jour: unknown; debut: unknown; fin: unknown; invites: unknown }, aujourdhui: string): { jour: string; debut: string; fin: string; invites: number[] } | null {
  const heure = /^([01]\d|2[0-3]):[0-5]\d$/;
  const { jour, debut, fin } = b;
  if (typeof jour !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(jour) || Number.isNaN(Date.parse(`${jour}T00:00:00Z`)) || jour < aujourdhui || jour > "2027-12-31") return null;
  if (typeof debut !== "string" || typeof fin !== "string" || !heure.test(debut) || !heure.test(fin) || fin <= debut) return null;
  const invites = Array.isArray(b.invites) ? [...new Set(b.invites.map(Number).filter((n) => Number.isInteger(n) && n > 0))] : [];
  if (invites.length === 0 || invites.length > 30) return null;
  return { jour, debut, fin, invites };
}

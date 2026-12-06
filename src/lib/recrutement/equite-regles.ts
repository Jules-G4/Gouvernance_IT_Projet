/**
 * D-318 (RG-STA-09) : équité du processus, taux de passage par source. Calcul PUR, agrégats seulement.
 * Seuil : une source n'est affichée qu'à partir de 5 candidatures (jamais nominatif, pas de lecture sur un trop petit groupe).
 * Aide à la lecture d'un éventuel biais de tri, pas un jugement : l'écart entre sources peut s'expliquer (qualité du canal, type de poste).
 */
import type { Colonne } from "./regles";

export const SEUIL_EQUITE = 5;
export interface LigneEquite { source: string; candidatures: number; presel: number | null; entretien: number | null; integre: number | null }
const pct = (n: number, d: number) => (d === 0 ? null : Math.round((n / d) * 1000) / 10);

export function equiteParSource(cartes: { source: string; atteintes: Set<Colonne> }[]): { lignes: LigneEquite[]; masquees: number; ecartPresel: number | null } {
  const par = new Map<string, Set<Colonne>[]>();
  for (const c of cartes) par.set(c.source, [...(par.get(c.source) ?? []), c.atteintes]);
  const lignes: LigneEquite[] = [];
  let masquees = 0;
  for (const [source, l] of par) {
    if (l.length < SEUIL_EQUITE) { masquees++; continue; }
    const n = (col: Colonne) => l.filter((s) => s.has(col)).length;
    lignes.push({ source, candidatures: l.length, presel: pct(n("Présélectionné"), l.length), entretien: pct(n("Entretien planifié"), l.length), integre: pct(n("Intégré"), l.length) });
  }
  lignes.sort((a, b) => b.candidatures - a.candidatures || a.source.localeCompare(b.source, "fr"));
  const pr = lignes.map((x) => x.presel).filter((x): x is number => x !== null);
  return { lignes, masquees, ecartPresel: pr.length >= 2 ? Math.round((Math.max(...pr) - Math.min(...pr)) * 10) / 10 : null };
}

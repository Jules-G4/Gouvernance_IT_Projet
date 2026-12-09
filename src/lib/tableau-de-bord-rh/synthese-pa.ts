/**
 * D-368 : calculs PURS du tableau de bord « Vue d'ensemble » de People analytics (présentation en dashboard, aucune règle nouvelle).
 * Filtres portés par l'adresse : `service` (code de direction) et `periode` (3, 6 ou 12 mois). Variations et géométrie des courbes SVG.
 * Le seuil de 5 reste appliqué en amont (evolutionEffectifs, tableauEffectifs, statistiques) : rien ici ne dévoile un petit chiffre.
 */
import { DIRECTIONS } from "./effectifs";

export const PERIODES = [3, 6, 12] as const;
export type PeriodeMois = (typeof PERIODES)[number];
export interface FiltreSynthese { service: string | null; periode: PeriodeMois }

const un = (v: unknown) => (typeof v === "string" ? v : Array.isArray(v) && typeof v[0] === "string" ? v[0] : "");

/** Lecture tolérante de l'adresse : valeur inconnue = filtre ignoré (service : tous ; période : 12 mois). */
export function lireFiltreSynthese(brut: Record<string, unknown>): FiltreSynthese {
  const s = un(brut.service);
  const p = Number(un(brut.periode));
  return { service: DIRECTIONS.some((d) => d.code === s) ? s : null, periode: (PERIODES as readonly number[]).includes(p) ? (p as PeriodeMois) : 12 };
}

export function versRechercheSynthese(f: FiltreSynthese): string {
  const q = new URLSearchParams();
  if (f.service) q.set("service", f.service);
  if (f.periode !== 12) q.set("periode", String(f.periode));
  return q.toString();
}

/** Premier jour du mois de début de fenêtre (ex. 3 mois au 2026-12-09 : 2026-10-01). */
export function debutFenetre(dateRef: string, mois: number): string {
  const [a, m] = dateRef.split("-").map(Number);
  const t = a * 12 + (m - 1) - (mois - 1);
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}-01`;
}

/** Variation en points de pourcentage arrondie à 0,1 ; null si la base est nulle ou absente. */
export function variationPct(actuel: number | null, base: number | null): number | null {
  if (actuel === null || base === null || base === 0) return null;
  return Math.round(((actuel - base) / base) * 1000) / 10;
}

export interface PointCourbe { x: number; y: number }
/** Points d'une courbe dans une boîte w×h avec marge ; une série constante est tracée à mi-hauteur. */
export function pointsCourbe(valeurs: readonly number[], w: number, h: number, marge = 8): PointCourbe[] {
  if (valeurs.length === 0) return [];
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const pas = valeurs.length > 1 ? (w - 2 * marge) / (valeurs.length - 1) : 0;
  return valeurs.map((v, i) => ({
    x: Math.round((marge + i * pas) * 10) / 10,
    y: max === min ? h / 2 : Math.round((h - marge - ((v - min) / (max - min)) * (h - 2 * marge)) * 10) / 10,
  }));
}

/** Vrai si aucune entrée ni sortie n'est détaillable (tous les mois sous le seuil de 5) : le graphique serait vide, on le dit. */
export function toutMasque(mois: readonly { entrees: { exact: number } | { petit: true }; sorties: { exact: number } | { petit: true } }[]): boolean {
  return mois.every((m) => ("petit" in m.entrees || m.entrees.exact === 0) && ("petit" in m.sorties || m.sorties.exact === 0));
}

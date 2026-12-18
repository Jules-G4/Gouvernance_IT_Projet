/**
 * Équité des évaluations (E-09, RG-ENT-61, D-451) : calcul PUR. Répartition des évaluations globales par évaluateur ; un évaluateur n'apparaît qu'à partir de
 * 5 entretiens signés (SEUIL_EQUITE) ; une note de lecture signale un écart d'au moins 0,75 point avec la moyenne de l'ensemble. Jamais une sanction : un repère de dialogue.
 */
export const SEUIL_EQUITE = 5;
export const ECART_EQUITE = 0.75;

export interface EntreeEquite { evaluateurId: number; evaluateur: string; service: string; evaluation: number }
export interface LigneEquite { evaluateurId: number; evaluateur: string; service: string; total: number; repartition: [number, number, number, number, number]; moyenne: number; ecart: number; note: string | null }
export interface Equite { moyenneGenerale: number | null; total: number; lignes: LigneEquite[]; masques: number }

const arrondi = (n: number) => Math.round(n * 100) / 100;

export function calculerEquite(entrees: EntreeEquite[]): Equite {
  const valides = entrees.filter((e) => Number.isInteger(e.evaluation) && e.evaluation >= 1 && e.evaluation <= 5);
  const total = valides.length;
  const moyenneGenerale = total ? arrondi(valides.reduce((s, e) => s + e.evaluation, 0) / total) : null;
  const par = new Map<number, EntreeEquite[]>();
  for (const e of valides) par.set(e.evaluateurId, [...(par.get(e.evaluateurId) ?? []), e]);
  const lignes: LigneEquite[] = [];
  let masques = 0;
  for (const [id, l] of par) {
    if (l.length < SEUIL_EQUITE) { masques++; continue; }
    const repartition: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    for (const e of l) repartition[e.evaluation - 1]++;
    const moyenne = arrondi(l.reduce((s, e) => s + e.evaluation, 0) / l.length);
    const ecart = arrondi(moyenne - (moyenneGenerale ?? moyenne));
    const note = Math.abs(ecart) >= ECART_EQUITE
      ? (ecart > 0 ? "Évalue plus généreusement que l'ensemble : à échanger avec l'évaluateur avant l'étalonnage." : "Évalue plus sévèrement que l'ensemble : à échanger avec l'évaluateur avant l'étalonnage.")
      : null;
    lignes.push({ evaluateurId: id, evaluateur: l[0].evaluateur, service: l[0].service, total: l.length, repartition, moyenne, ecart, note });
  }
  lignes.sort((a, b) => Math.abs(b.ecart) - Math.abs(a.ecart) || a.evaluateur.localeCompare(b.evaluateur, "fr"));
  return { moyenneGenerale, total, lignes, masques };
}

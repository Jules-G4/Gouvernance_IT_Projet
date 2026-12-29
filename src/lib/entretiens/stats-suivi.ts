/**
 * Statistiques du suivi d'une campagne (D-672, maquette validée le 28/12/2026) : calcul pur sur des lignes DÉJÀ autorisées (RH_ADMIN, vue RH).
 * Périmètre filtrable par service et par évaluateur ; jamais de contenu d'entretien, seulement des comptages et des durées.
 */
import type { LigneSuivi } from "./campagnes";
import type { StatutEntretien } from "./regles";

export interface PerimetreSuivi { service?: string; evaluateur?: string }
export interface StatsSuivi { total: number; signes: number; pourcentSignes: number; enRetard: number; delaiMoyenJours: number | null; repartition: Record<"nonCommence" | "enCours" | "soumis" | "signe", number> }
export interface LigneEvaluateurStats { evaluateur: string; services: string[]; total: number; signes: number; repartition: StatsSuivi["repartition"] }

const CLE: Partial<Record<StatutEntretien, keyof StatsSuivi["repartition"]>> = { brouillon: "nonCommence", en_cours: "enCours", soumis: "soumis", signe: "signe" };
const vide = (): StatsSuivi["repartition"] => ({ nonCommence: 0, enCours: 0, soumis: 0, signe: 0 });
const jours = (du: string, au: string) => Math.round((Date.parse(au) - Date.parse(du)) / 86_400_000);

export const dansPerimetre = (l: LigneSuivi, p: PerimetreSuivi) => (!p.service || l.service === p.service) && (!p.evaluateur || l.evaluateur === p.evaluateur);
export const filtrerPerimetre = (lignes: readonly LigneSuivi[], p: PerimetreSuivi) => lignes.filter((l) => dansPerimetre(l, p));

/** Délai moyen = jours entre la création (Brouillon) et la signature, sur les entretiens signés seulement ; null s'il n'y en a aucun. */
function delai(l: LigneSuivi): number | null {
  const debut = l.frise.find((e) => e.etape === "Brouillon")?.date, fin = l.frise.find((e) => e.etape === "Signé")?.date;
  return l.statut === "signe" && debut && fin ? Math.max(0, jours(debut, fin)) : null;
}

export function statsSuivi(lignes: readonly LigneSuivi[]): StatsSuivi {
  const repartition = vide();
  for (const l of lignes) { const k = CLE[l.statut]; if (k) repartition[k] += 1; }
  const durees = lignes.map(delai).filter((d): d is number => d !== null);
  const total = Object.values(repartition).reduce((a, b) => a + b, 0);
  return {
    total, signes: repartition.signe, pourcentSignes: total ? Math.round((repartition.signe * 100) / total) : 0,
    enRetard: lignes.filter((l) => l.enRetard).length,
    delaiMoyenJours: durees.length ? Math.round(durees.reduce((a, b) => a + b, 0) / durees.length) : null,
    repartition,
  };
}

/** Un évaluateur par ligne, du moins avancé au plus avancé (même ordre que le Pilotage). */
export function parEvaluateur(lignes: readonly LigneSuivi[]): LigneEvaluateurStats[] {
  const m = new Map<string, LigneSuivi[]>();
  for (const l of lignes) m.set(l.evaluateur, [...(m.get(l.evaluateur) ?? []), l]);
  return [...m.entries()].map(([evaluateur, ls]) => {
    const st = statsSuivi(ls);
    return { evaluateur, services: [...new Set(ls.map((x) => x.service))].sort((a, b) => a.localeCompare(b, "fr")), total: st.total, signes: st.signes, repartition: st.repartition };
  }).sort((a, b) => a.signes / Math.max(a.total, 1) - b.signes / Math.max(b.total, 1) || a.evaluateur.localeCompare(b.evaluateur, "fr"));
}

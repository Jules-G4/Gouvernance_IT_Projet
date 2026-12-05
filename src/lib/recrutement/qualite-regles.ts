/**
 * D-292 (RG-REC-125) : qualité du recrutement, calcul PUR sur les recrutements de la période (People analytics, onglet Recrutement).
 * Rétention à 90 jours (encore en poste 90 jours après l'arrivée, sur les recrues arrivées depuis au moins 90 jours),
 * satisfaction d'intégration (part des réponses « d'accord » au questionnaire J+30, RG-REC-124) affichée à partir de 5 questionnaires,
 * et détail par source. Agrégats seulement : aucun nom, aucune réponse individuelle.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { QUESTIONS_INTEGRATION } from "./suivi-integration-regles";

export const SEUIL_QUESTIONNAIRES = 5;
export interface Recrue { source: string; arrivee: string; finContrat: string | null; reponses: number[] | null }
export interface LigneSourceQualite { source: string; recrues: number; eligibles90: number; restes90: number }
export interface QualiteVue {
  recrues: number; eligibles90: number; restes90: number; taux90: number | null;
  questionnaires: number; satisfaction: number | null; parQuestion: (number | null)[]; parSource: LigneSourceQualite[];
}

const pct = (n: number, d: number) => (d === 0 ? null : Math.round((n / d) * 1000) / 10);
/** Encore en poste au jour J+90 : pas de fin de contrat, ou fin de contrat à J+90 ou après. */
export const resteA90 = (r: Recrue) => r.finContrat === null || r.finContrat >= ajouterJours(r.arrivee, 90);
export const eligible90 = (r: Recrue, dateRef: string) => ajouterJours(r.arrivee, 90) <= dateRef;

export function qualiteRecrutement(recrues: readonly Recrue[], dateRef: string): QualiteVue {
  const eligibles = recrues.filter((r) => eligible90(r, dateRef));
  const restes = eligibles.filter(resteA90).length;
  const avecReponses = recrues.filter((r) => Array.isArray(r.reponses) && r.reponses.length === QUESTIONS_INTEGRATION.length);
  const assez = avecReponses.length >= SEUIL_QUESTIONNAIRES;
  const accord = (vals: number[]) => pct(vals.filter((v) => v >= 3).length, vals.length);
  const parSourceMap = new Map<string, LigneSourceQualite>();
  for (const r of recrues) {
    const l = parSourceMap.get(r.source) ?? { source: r.source, recrues: 0, eligibles90: 0, restes90: 0 };
    l.recrues += 1;
    if (eligible90(r, dateRef)) { l.eligibles90 += 1; if (resteA90(r)) l.restes90 += 1; }
    parSourceMap.set(r.source, l);
  }
  return {
    recrues: recrues.length, eligibles90: eligibles.length, restes90: restes, taux90: pct(restes, eligibles.length),
    questionnaires: avecReponses.length,
    satisfaction: assez ? accord(avecReponses.flatMap((r) => r.reponses!)) : null,
    parQuestion: QUESTIONS_INTEGRATION.map((_, i) => (assez ? accord(avecReponses.map((r) => r.reponses![i])) : null)),
    parSource: [...parSourceMap.values()].sort((a, b) => b.recrues - a.recrues || a.source.localeCompare(b.source, "fr")),
  };
}

/**
 * RG-REC-127 (D-294) : vigilance d'intégration (risque de départ en période d'essai), calcul PUR et EXPLICABLE.
 * Aucun score : une liste de raisons lisibles, tirées SEULEMENT du suivi d'intégration (questionnaire J+30, point J+60).
 * Jamais l'âge, le sexe, l'origine, la santé, la situation familiale ni une donnée de la fiche collaborateur (équité).
 * Fenêtre : de l'arrivée à J+90 ou à la fin de la période d'essai si elle est plus tardive. RH seulement (jamais le manager).
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { QUESTIONS_INTEGRATION } from "./suivi-integration-regles";

export const RELANCE_QUESTIONNAIRE_JOURS = 45;
export const SEUIL_REPONSES_DEFAVORABLES = 3;

export interface EntreeVigilance { arrivee: string; dateRef: string; finEssai: string | null; interne: boolean; reponses: readonly number[] | null; j60Fait: boolean }

export function finFenetreVigilance(arrivee: string, finEssai: string | null): string {
  const j90 = ajouterJours(arrivee, 90);
  return finEssai && finEssai > j90 ? finEssai : j90;
}

/** Raisons de vigilance, dans l'ordre d'importance ; liste vide = rien à signaler. */
export function vigilanceIntegration(e: EntreeVigilance): string[] {
  if (e.dateRef < e.arrivee || e.dateRef > finFenetreVigilance(e.arrivee, e.finEssai)) return [];
  const raisons: string[] = [];
  if (e.reponses) {
    e.reponses.forEach((v, i) => { if (v === 1 && QUESTIONS_INTEGRATION[i]) raisons.push(`Questionnaire J+30 : « Pas du tout d'accord » avec « ${QUESTIONS_INTEGRATION[i]} »`); });
    const defavorables = e.reponses.filter((v) => v <= 2).length;
    if (defavorables >= SEUIL_REPONSES_DEFAVORABLES) raisons.push(`Questionnaire J+30 : ${defavorables} réponses défavorables sur ${e.reponses.length}`);
  } else if (!e.interne && e.dateRef > ajouterJours(e.arrivee, RELANCE_QUESTIONNAIRE_JOURS)) {
    raisons.push("Questionnaire J+30 toujours sans réponse, 15 jours après son ouverture");
  }
  if (!e.j60Fait && e.dateRef > ajouterJours(e.arrivee, 60)) raisons.push("Point à mi-parcours (J+60) pas encore fait");
  return raisons;
}

/**
 * D-291 (RG-REC-124) : suivi d'intégration 30-60-90, calcul PUR.
 * J+30 : questionnaire d'intégration (la personne recrutée répond, une seule fois, à partir de J+30) ;
 * J+60 : point à mi-parcours ; J+90 : bilan d'intégration (marqués par le RH). Échéances déduites de la date d'arrivée.
 * Les réponses servent au suivi de l'intégration : jamais à évaluer la personne, jamais montrées au manager.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { etatEcheance, type EtatEcheance } from "./onboarding-echeances";

export const QUESTIONS_INTEGRATION = [
  "Ton poste correspond à ce qui t'avait été présenté pendant le recrutement.",
  "Tu as eu ton matériel et tes accès dès ton arrivée.",
  "Ton manager t'accompagne bien dans ta prise de poste.",
  "Tu te sens bien intégré(e) dans ton équipe.",
  "Tu recommanderais l'entreprise à une personne de ton entourage.",
] as const;
export const ECHELLE_INTEGRATION: Readonly<Record<1 | 2 | 3 | 4, string>> = { 1: "Pas du tout d'accord", 2: "Plutôt pas d'accord", 3: "Plutôt d'accord", 4: "Tout à fait d'accord" };
export const MAX_COMMENTAIRE_INTEGRATION = 1000;

export type JalonIntegration = "j30" | "j60" | "j90";
export const JALONS_INTEGRATION: readonly { id: JalonIntegration; jours: number; libelle: string }[] = [
  { id: "j30", jours: 30, libelle: "Questionnaire d'intégration" },
  { id: "j60", jours: 60, libelle: "Point à mi-parcours avec le manager" },
  { id: "j90", jours: 90, libelle: "Bilan d'intégration" },
];

export const ouvertureQuestionnaire = (arrivee: string) => ajouterJours(arrivee, 30);
export const questionnaireOuvert = (arrivee: string, dateRef: string) => dateRef >= ouvertureQuestionnaire(arrivee);

/** Réponses envoyées par le navigateur : exactement 5 entiers de 1 à 4, sinon null (la base revérifie). */
export function lireReponsesIntegration(brut: unknown): number[] | null {
  if (!Array.isArray(brut) || brut.length !== QUESTIONS_INTEGRATION.length) return null;
  return brut.every((x) => Number.isInteger(x) && x >= 1 && x <= 4) ? (brut as number[]) : null;
}

export interface JalonVue { id: JalonIntegration; libelle: string; echeance: string; etat: EtatEcheance; faitLe: string | null; par: string | null }
export function jalonsIntegration(arrivee: string, dateRef: string, questionnaire: { reponduLe: string } | null, points: readonly { jalon: string; faitLe: string; par: string }[]): JalonVue[] {
  return JALONS_INTEGRATION.map((j) => {
    const echeance = ajouterJours(arrivee, j.jours);
    const p = j.id === "j30" ? (questionnaire ? { faitLe: questionnaire.reponduLe, par: null } : null) : points.find((x) => x.jalon === j.id) ?? null;
    return { id: j.id, libelle: j.libelle, echeance, etat: etatEcheance(echeance, p !== null, dateRef), faitLe: p?.faitLe ?? null, par: p?.par ?? null };
  });
}

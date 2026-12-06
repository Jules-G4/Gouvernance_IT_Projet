/**
 * D-323 (RG-REC-LEC-01 à 03) : « Lecture rapide » d'une fiche candidat. Calcul PUR, assemblé à partir des données déjà présentes sur la fiche
 * (compétences, correspondance, critères indispensables, entretiens, documents). AUCUNE IA générative, aucune lecture libre du CV : chaque phrase
 * cite sa source et peut être vérifiée plus bas dans la fiche. Aide à la lecture, jamais une décision ni un classement (RGPD art. 22).
 * Jamais de donnée sensible : le texte du CV, le message du candidat et les notes ne sont pas repris.
 */
import type { Correspondance } from "./correspondance";

export interface EntreeLecture {
  source: string;
  dateCandidature: string; // AAAA-MM-JJ
  jour: string;            // AAAA-MM-JJ, date du jour
  correspondance: Pick<Correspondance, "pourcentage" | "couvertes" | "manquantes" | "demandees"> | null;
  nbCriteresNonRemplis: number;
  nbEntretiensRealises: number;
  nbDocuments: number;
  cvPresent: boolean;
}

const liste = (l: string[], max = 4) => (l.length <= max ? l.join(", ") : `${l.slice(0, max).join(", ")} et ${l.length - max} autre${l.length - max > 1 ? "s" : ""}`);
const jours = (a: string, b: string) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 86400000));

export function lectureRapide(e: EntreeLecture): string[] {
  const l: string[] = [];
  const j = jours(e.dateCandidature, e.jour);
  l.push(`Candidature reçue il y a ${j} jour${j > 1 ? "s" : ""}, source : ${e.source}.`);
  const c = e.correspondance;
  if (c && c.pourcentage !== null) {
    l.push(`${c.couvertes.length} compétence${c.couvertes.length > 1 ? "s" : ""} sur ${c.demandees} demandée${c.demandees > 1 ? "s" : ""} retrouvée${c.couvertes.length > 1 ? "s" : ""}${c.couvertes.length ? ` (${liste(c.couvertes)})` : ""}.`);
    if (c.manquantes.length) l.push(`Non retrouvées : ${liste(c.manquantes)}.`);
  } else l.push("Correspondance non calculable (compétences de l'offre ou du candidat absentes).");
  if (e.nbCriteresNonRemplis > 0) l.push(`${e.nbCriteresNonRemplis} critère${e.nbCriteresNonRemplis > 1 ? "s" : ""} indispensable${e.nbCriteresNonRemplis > 1 ? "s" : ""} non rempli${e.nbCriteresNonRemplis > 1 ? "s" : ""}.`);
  l.push(e.nbEntretiensRealises > 0 ? `${e.nbEntretiensRealises} entretien${e.nbEntretiensRealises > 1 ? "s" : ""} réalisé${e.nbEntretiensRealises > 1 ? "s" : ""}.` : "Aucun entretien réalisé pour l'instant.");
  const pieces = [e.cvPresent ? "CV" : null, e.nbDocuments > 0 ? `${e.nbDocuments} document${e.nbDocuments > 1 ? "s" : ""} complémentaire${e.nbDocuments > 1 ? "s" : ""}` : null].filter((x): x is string => x !== null);
  l.push(pieces.length ? `Pièces jointes : ${pieces.join(", ")}.` : "Aucune pièce jointe.");
  return l;
}

/**
 * Planning de l'équipe (D-172) : fonctions PURES de mise en page. État d'une personne un jour donné (journée, matin, après-midi), à partir des absences validées.
 * Aucune règle métier ni donnée en plus : le serveur a déjà filtré le périmètre et les statuts.
 */
import { ajouterJours, type DateIso } from "@/lib/absences/calendrier";

export type EtatJour = "journee" | "matin" | "apres_midi";
export interface AbsencePlanning { id: number; debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean }

/** État d'absence d'une personne un jour donné, ou null. Début l'après-midi : « apres_midi » ; fin à midi : « matin ». */
export function etatDuJour(absences: readonly AbsencePlanning[], id: number, jour: DateIso): EtatJour | null {
  let etat: EtatJour | null = null;
  for (const a of absences) {
    if (a.id !== id || jour < a.debut || jour > a.fin) continue;
    let e: EtatJour = "journee";
    if (a.debut === a.fin) e = a.debutApresMidi && !a.finAMidi ? "apres_midi" : a.finAMidi && !a.debutApresMidi ? "matin" : "journee";
    else if (jour === a.debut && a.debutApresMidi) e = "apres_midi";
    else if (jour === a.fin && a.finAMidi) e = "matin";
    // deux demi-journées le même jour = journée entière
    etat = etat === null || etat === e ? e : "journee";
  }
  return etat;
}

/** Jours de la fenêtre, du premier au dernier (inclus). */
export function joursDe(du: DateIso, au: DateIso): DateIso[] {
  const r: DateIso[] = [];
  for (let d = du; d <= au; d = ajouterJours(d, 1)) r.push(d);
  return r;
}

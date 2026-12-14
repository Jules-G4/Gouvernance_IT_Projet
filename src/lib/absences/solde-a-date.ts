/**
 * Solde consultable à une date (RG-GTA-182, retour de recette GTA du 14/12/2026 ; reprend RG-GTA-161).
 * Fonction pure, partagée par l'écran « Mes absences » : aperçu seulement, les soldes réels restent ceux du serveur (RG-GTA-75).
 * Limite assumée : aucune projection d'acquisition de droits après aujourd'hui (S-ABS-22).
 */
import { calculerDuree, type DateIso } from "./calendrier";
import type { TypeAbsence } from "./regles";

export interface DemandeEnAttente {
  type: TypeAbsence;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
}

/** Date proposée par défaut : le 31 décembre de l'année en cours (jamais avant aujourd'hui). */
export const dateParDefaut = (aujourdhui: DateIso): DateIso => `${aujourdhui.slice(0, 4)}-12-31` as DateIso;

/** Jours ouvrés d'une demande dont les jours tombent au plus tard à `date` (demande à cheval : seuls les jours jusqu'à la date comptent). */
export function joursJusquA(d: DemandeEnAttente, date: DateIso): number {
  if (d.debut > date) return 0;
  const coupee = d.fin > date;
  return calculerDuree({ debut: d.debut, fin: coupee ? date : d.fin, debutApresMidi: d.debutApresMidi, finAMidi: coupee ? false : d.finAMidi });
}

/**
 * Solde au `date` : solde actuel (les absences validées sont déjà déduites) moins, si `inclure`, les jours
 * des demandes « En attente » du même type qui tombent au plus tard à cette date. Arrondi au dixième.
 */
export function soldeALaDate(soldeActuel: number, type: "CP" | "RTT", enAttente: readonly DemandeEnAttente[], date: DateIso, inclure: boolean): number {
  if (!inclure) return soldeActuel;
  const jours = enAttente.filter((e) => e.type === type).reduce((n, e) => n + joursJusquA(e, date), 0);
  return Math.round((soldeActuel - jours) * 10) / 10;
}

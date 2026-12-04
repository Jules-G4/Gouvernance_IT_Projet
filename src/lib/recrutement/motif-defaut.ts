/**
 * D-231 : motif de refus par défaut, mémorisé dans le navigateur de la personne RH (comme les filtres par défaut) pour refuser plus vite.
 * Jamais envoyé au serveur ; le motif est relu et contrôlé à chaque refus (liste fermée MOTIFS_REFUS). Lecture et écriture ne plantent jamais.
 */
import { MOTIFS_REFUS } from "./regles";

const CLE = "jules-motif-refus-defaut";

export function lireMotifDefaut(): string {
  try {
    const v = window.localStorage.getItem(CLE) ?? "";
    return (MOTIFS_REFUS as readonly string[]).includes(v) ? v : "";
  } catch { return ""; }
}

export function ecrireMotifDefaut(motif: string): boolean {
  try {
    if (!(MOTIFS_REFUS as readonly string[]).includes(motif)) return false;
    window.localStorage.setItem(CLE, motif);
    return true;
  } catch { return false; }
}

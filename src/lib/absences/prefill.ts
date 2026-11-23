/**
 * Dates préremplies de « Poser un congé » quand on arrive depuis le calendrier de « Mes absences ».
 * Ce ne sont que des valeurs de départ du formulaire : la durée, les chevauchements et le solde restent calculés et contrôlés par le serveur
 * à l'envoi (aucune règle nouvelle). Format AAAA-MM-JJ valide, dans les bornes du calendrier, fin non antérieure au début ; sinon rien n'est prérempli.
 */
import { DATE_MAX, DATE_MIN } from "./calendrier";

const FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const valide = (d: string | undefined): d is string => {
  if (!d || !FORMAT.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d && d >= DATE_MIN && d <= DATE_MAX;
};

export function datesPrereremplies(debut: string | undefined, fin: string | undefined): { debut: string; fin: string } | null {
  if (!valide(debut)) return null;
  const f = valide(fin) ? fin : debut;
  return f >= debut ? { debut, fin: f } : null;
}

/** Plage du lien « Poser ces congés » : sans fin choisie, la plage est le seul jour choisi (jamais une fin vide). */
export const plageChoisie = (debut: string, fin: string): { debut: string; fin: string } => ({ debut, fin: fin || debut });

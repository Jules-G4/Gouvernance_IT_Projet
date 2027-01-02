/** RG-CAL-06 (D-721) : heure tapée à la main dans la fenêtre d'une réunion. Calcul PUR ; le serveur revalide. */
import { normaliserHeure } from "@/components/ui/ChampHeure24";

/** « 9h », « 9 h 30 », « 930 », « 09:15 » → « HH:MM » ; null si ce n'est pas une heure au quart d'heure. */
export function lireHeure(saisie: string): string | null {
  const h = normaliserHeure(saisie.replace(/\s/g, "").replace(/h$/i, ""));
  return h && Number(h.slice(3)) % 15 === 0 ? h : null;
}

export const QUARTS = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);

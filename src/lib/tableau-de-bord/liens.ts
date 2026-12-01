/**
 * Adresse du tableau de bord : elle ne contient, au plus, que la semaine (un lundi) et l'une des deux valeurs de périmètre
 * (rgpd §10 point 7). Ni nom, ni identifiant, ni type. Les valeurs par défaut sont omises.
 */
import type { PerimetreTdb } from "./calculs";

/** D-144 : `periode` = période des jours d'absence (deux dates AAAA-MM-JJ), omise pour le mois en cours. */
export function urlTableau(perimetre: PerimetreTdb, semaine?: string | null, periode?: { du: string; au: string } | null): string {
  const q = new URLSearchParams();
  if (perimetre === "ligne") q.set("perimetre", "ligne");
  if (semaine) q.set("semaine", semaine);
  if (periode) { q.set("du", periode.du); q.set("au", periode.au); }
  const texte = q.toString();
  return texte ? `/?${texte}` : "/";
}

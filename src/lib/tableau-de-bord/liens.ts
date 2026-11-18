/**
 * Adresse du tableau de bord : elle ne contient, au plus, que la semaine (un lundi) et l'une des deux valeurs de périmètre
 * (rgpd §10 point 7). Ni nom, ni identifiant, ni type. Les valeurs par défaut sont omises.
 */
import type { PerimetreTdb } from "./calculs";

export function urlTableau(perimetre: PerimetreTdb, semaine?: string | null): string {
  const q = new URLSearchParams();
  if (perimetre === "ligne") q.set("perimetre", "ligne");
  if (semaine) q.set("semaine", semaine);
  const texte = q.toString();
  return texte ? `/?${texte}` : "/";
}

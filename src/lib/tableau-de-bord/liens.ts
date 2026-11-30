/**
 * Adresse du tableau de bord : elle ne contient, au plus, que la semaine (un lundi) (le périmètre est toujours l'équipe, RG-GTA-142)
 * (rgpd §10 point 7). Ni nom, ni identifiant, ni type. Les valeurs par défaut sont omises.
 */
export function urlTableau(semaine?: string | null): string {
  const q = new URLSearchParams();
  if (semaine) q.set("semaine", semaine);
  const texte = q.toString();
  return texte ? `/?${texte}` : "/";
}

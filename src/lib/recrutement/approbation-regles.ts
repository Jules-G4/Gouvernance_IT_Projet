/**
 * D-303 (RG-REC-131 à 133) : approbation de l'offre avant « Offre envoyée ». Calcul pur.
 * RG-REC-132 : contrôles montrés à l'approbateur : SMIC (contrat au SMIC, temps plein) et écart à la médiane des salaires du même poste,
 * affichée seulement à partir de SEUIL_MEDIANE personnes (sinon « non comparable »).
 */
export const SEUIL_MEDIANE = 3;
export type StatutApprobation = "en_attente" | "approuvee" | "refusee";

export function mediane(valeurs: number[]): number | null {
  const v = valeurs.filter((x) => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (v.length < SEUIL_MEDIANE) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : Math.round(((v[m - 1] + v[m]) / 2) * 100) / 100;
}

/** Écart en % arrondi à l'unité (positif = au-dessus de la médiane) ; null si pas de médiane. */
export function ecartMediane(salaire: number, med: number | null): number | null {
  return med === null || med <= 0 ? null : Math.round(((salaire - med) / med) * 100);
}

/** RG-REC-131 : passage en « Offre envoyée » permis seulement avec une approbation « approuvée ». */
export function envoiOffrePermis(statut: StatutApprobation | null): boolean {
  return statut === "approuvee";
}

/** RG-REC-131 ★ : décide le manager de l'offre ; le RH seulement en secours (offre sans manager, ou manager absent ce jour). */
export function peutDecider(o: { moi: number; estRh: boolean; managerOffre: number | null; managerAbsent: boolean }): boolean {
  if (o.managerOffre !== null && o.moi === o.managerOffre) return true;
  return o.estRh && (o.managerOffre === null || o.managerAbsent);
}

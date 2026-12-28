/**
 * Reprise d'un objectif non terminé dans l'annuel suivant (RG-ENT-97, D-673) : calcul PUR, sans lecture de données.
 * Seuls les objectifs « En cours » ou « Non atteint » de l'annuel Signé précédent sont proposés (jamais Atteint ni Non démarré).
 * La reprise ne copie que l'intitulé et l'indicateur : cible, échéance et poids sont ressaisis (RG-ENT-09, 10 : l'annuel signé reste intact).
 */
import type { StatutObjectif } from "./regles";

export interface ObjectifPrecedent { intitule: string; indicateur: string | null; statut: StatutObjectif }
export interface ObjectifRepris { intitule: string; indicateur: string; statut: StatutObjectif }

const REPRENABLES: readonly StatutObjectif[] = ["en_cours", "non_atteint"];

/** Objectifs de l'annuel signé précédent que l'évaluateur peut reprendre, dans l'ordre d'origine, sans doublon d'intitulé (casse ignorée). */
export function objectifsAReprendre(precedents: readonly ObjectifPrecedent[]): ObjectifRepris[] {
  const vus = new Set<string>();
  const sortie: ObjectifRepris[] = [];
  for (const o of precedents) {
    const cle = o.intitule.trim().toLowerCase();
    if (!REPRENABLES.includes(o.statut) || !cle || vus.has(cle)) continue;
    vus.add(cle);
    sortie.push({ intitule: o.intitule.trim(), indicateur: (o.indicateur ?? "").trim(), statut: o.statut });
  }
  return sortie;
}

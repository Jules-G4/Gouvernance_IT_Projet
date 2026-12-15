/**
 * D-483 (RG-REC-161 à 164) : parcours d'entretiens d'une offre. Calcul PUR.
 * Les colonnes du Kanban sont fixes ; le parcours ne définit que le nombre (1 à 5) et le nom des entretiens dans « Entretien planifié ».
 */
export const PARCOURS_DEFAUT: readonly string[] = ["Entretien"];
export const NB_ENTRETIENS_MAX = 5;
export const LONGUEUR_ENTRETIEN_MAX = 40;

export interface ResultatParcours { ok: boolean; etapes: string[]; erreur?: string }

/** Nettoie et contrôle une saisie : 1 à 5 entretiens, noms de 1 à 40 caractères, sans doublon (casse ignorée), sans formule de tableur. */
export function validerParcours(brut: unknown): ResultatParcours {
  if (!Array.isArray(brut)) return { ok: false, etapes: [], erreur: "REC_PARCOURS_VALEUR" };
  const etapes = brut.filter((x): x is string => typeof x === "string").map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => x !== "");
  if (etapes.length < 1 || etapes.length > NB_ENTRETIENS_MAX) return { ok: false, etapes, erreur: "REC_PARCOURS_VALEUR" };
  if (etapes.some((x) => x.length > LONGUEUR_ENTRETIEN_MAX || /^[=+\-@]/.test(x))) return { ok: false, etapes, erreur: "REC_PARCOURS_VALEUR" };
  if (new Set(etapes.map((x) => x.toLocaleLowerCase("fr"))).size !== etapes.length) return { ok: false, etapes, erreur: "REC_PARCOURS_DOUBLON" };
  return { ok: true, etapes };
}

/** Parcours à appliquer : celui de l'offre, sinon celui mémorisé pour son type de contrat, sinon un seul entretien. */
export function parcoursEffectif(offre: string[] | null | undefined, contrat: string[] | null | undefined): string[] {
  for (const p of [offre, contrat]) { const v = p ? validerParcours(p) : null; if (v?.ok) return v.etapes; }
  return [...PARCOURS_DEFAUT];
}

/** Entretien de la carte, borné au parcours (donnée absente ou hors limites : le premier). */
export const etapeBornee = (etape: unknown, nb: number): number => (typeof etape === "number" && Number.isInteger(etape) && etape >= 1 && etape <= nb ? etape : 1);

/** Libellé d'une carte : « Entretien 2/3 : Direction » (rien si un seul entretien). */
export const libelleEtapeEntretien = (etapes: readonly string[], etape: number): string | null => (etapes.length < 2 ? null : `Entretien ${etape}/${etapes.length} : ${etapes[etape - 1] ?? ""}`);

/**
 * D-672 (spec UX 19/12 §4.1 b) : objectifs par indicateur de People analytics. CALCUL PUR. Aucune valeur par défaut inventée : sans objectif saisi par la RH,
 * aucun statut n'est affiché. Les objectifs de volume (recrutements, candidatures) sont annuels : leur statut n'est donné que sur « Année en cours ».
 */
export const INDICATEURS_OBJECTIF = {
  recrutements: { libelle: "Recrutements", sens: "min", unite: "sur l'année", annuel: true },
  candidatures: { libelle: "Candidatures reçues", sens: "min", unite: "sur l'année", annuel: true },
  delai: { libelle: "Délai de recrutement", sens: "max", unite: "j", annuel: false },
  conversion: { libelle: "Taux de conversion", sens: "min", unite: "%", annuel: false },
} as const;
export type CodeObjectif = keyof typeof INDICATEURS_OBJECTIF;
export const estCodeObjectif = (c: unknown): c is CodeObjectif => typeof c === "string" && c in INDICATEURS_OBJECTIF;

export interface Objectif { code: CodeObjectif; sens: "min" | "max"; valeur: number }

/** Valeur saisie : nombre fini de 0 à 100 000 (virgule française acceptée), 2 décimales au plus. */
export function lireValeurObjectif(brut: unknown): number | null {
  const n = typeof brut === "number" ? brut : typeof brut === "string" && brut.trim() !== "" ? Number(brut.trim().replace(",", ".")) : NaN;
  if (!Number.isFinite(n) || n < 0 || n > 100000) return null;
  return Math.round(n * 100) / 100;
}

/** « tenu » / « en retard », ou null quand la mesure manque (jamais un statut inventé). */
export function statutObjectif(o: Objectif, mesure: number | null, periodeAnnuelle: boolean): "tenu" | "en_retard" | null {
  if (mesure === null) return null;
  if (INDICATEURS_OBJECTIF[o.code].annuel && !periodeAnnuelle) return null;
  return (o.sens === "max" ? mesure <= o.valeur : mesure >= o.valeur) ? "tenu" : "en_retard";
}

export function libelleObjectif(o: Objectif): string {
  const d = INDICATEURS_OBJECTIF[o.code];
  const v = String(o.valeur).replace(".", ",");
  const signe = o.sens === "max" ? "≤ " : d.annuel ? "" : "≥ ";
  return `Objectif : ${signe}${v}${d.unite === "j" || d.unite === "%" ? ` ${d.unite}` : ` ${d.unite}`}`;
}

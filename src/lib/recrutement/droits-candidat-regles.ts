/**
 * D-394 : règles pures du registre des droits des candidats (RGPD art. 12 et 15 à 21) : types, échéance de réponse (un mois), statuts.
 * Aucune donnée de candidat ici.
 */
export const TYPES_DROIT = ["acces", "rectification", "effacement", "opposition"] as const;
export type TypeDroit = (typeof TYPES_DROIT)[number];
export const LIBELLE_DROIT: Record<TypeDroit, string> = { acces: "Accès (copie des données)", rectification: "Rectification", effacement: "Effacement", opposition: "Opposition" };
export const STATUTS_DROIT = ["recue", "en_cours", "traitee", "refusee"] as const;
export type StatutDroit = (typeof STATUTS_DROIT)[number];
export const LIBELLE_STATUT_DROIT: Record<StatutDroit, string> = { recue: "Reçue", en_cours: "En cours", traitee: "Traitée", refusee: "Refusée (motif écrit au candidat)" };

export const estTypeDroit = (v: unknown): v is TypeDroit => typeof v === "string" && (TYPES_DROIT as readonly string[]).includes(v);
export const estStatutDroit = (v: unknown): v is StatutDroit => typeof v === "string" && (STATUTS_DROIT as readonly string[]).includes(v);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const dateValide = (v: unknown): v is string => typeof v === "string" && DATE.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

/** Un mois calendaire après la réception (RGPD art. 12 §3) ; le 31 janvier donne le dernier jour de février. */
export function echeanceReponse(recue: string): string {
  const [a, m, j] = recue.split("-").map(Number);
  const dernier = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
  const d = new Date(Date.UTC(a, m, Math.min(j, dernier)));
  return d.toISOString().slice(0, 10);
}

/** Jours restants avant l'échéance (négatif : dépassée). */
export function joursAvantEcheance(echeance: string, aujourdhui: string): number {
  return Math.round((Date.parse(`${echeance}T00:00:00Z`) - Date.parse(`${aujourdhui}T00:00:00Z`)) / 86_400_000);
}

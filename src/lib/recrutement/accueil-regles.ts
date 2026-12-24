/**
 * D-684 (RG-ONB-ACC-01 à 06) : règles PURES du mot du manager, du choix de matériel et de la photo de profil. Aucune donnée, aucun accès.
 */
export const MOT_MANAGER_MAX = 500;
export type ChoixMateriel = "windows" | "mac" | "indifferent";
export const MATERIELS: { choix: ChoixMateriel; libelle: string }[] = [
  { choix: "windows", libelle: "Ordinateur Windows" },
  { choix: "mac", libelle: "Ordinateur Mac" },
  { choix: "indifferent", libelle: "Pas de préférence" },
];
export const estChoixMateriel = (v: unknown): v is ChoixMateriel => MATERIELS.some((m) => m.choix === v);
export const libelleMateriel = (c: ChoixMateriel | null) => MATERIELS.find((m) => m.choix === c)?.libelle ?? null;

/** RG-ONB-ACC-01 : texte du mot, sans espaces autour, 1 à 500 caractères. */
export function controlerMot(brut: unknown): { ok: true; texte: string } | { ok: false } {
  if (typeof brut !== "string") return { ok: false };
  const t = brut.trim();
  return t.length >= 1 && t.length <= MOT_MANAGER_MAX ? { ok: true, texte: t } : { ok: false };
}

/** RG-ONB-ACC-02 : l'arrivant ne voit le mot que VALIDÉ par le RH ; le manager et le RH voient aussi le brouillon. */
export const motVisiblePourArrivant = (statut: "brouillon" | "valide" | null, texte: string | null): string | null => (statut === "valide" && texte ? texte : null);

/**
 * Réglage du compteur de congé annuel N+1 par le RH (RG-GTA-226, D-713). Sans Next.js ni Supabase : le dépôt est injecté.
 * RH_ADMIN en vue RH seulement, personne active, jamais pour soi-même ; valeur entre −60 et 60 jours, motif obligatoire (255 caractères). Écriture par fonction SQL (compteur + trace).
 */
import type { ContexteTT } from "./services";

export interface DepotN1 {
  actif(id: number): Promise<boolean>;
  lire(id: number): Promise<number | null>;
  regler(a: { id: number; valeur: number; motif: string; auteur: number; auteurLibelle: string }): Promise<{ ok: boolean; code?: string }>;
}
export type ContexteN1 = Omit<ContexteTT, "depot"> & { depot: DepotN1 };
const refuse = { statut: "refuse" } as const;
const estRh = (c: ContexteN1) => c.moi.profil === "RH_ADMIN" && c.vue === "rh";

/** Valeur du compteur affichée au RH dans la fiche ; null pour tout autre profil ou vue. */
export async function lireCompteurN1(c: ContexteN1, id: number): Promise<number | null> {
  return estRh(c) ? c.depot.lire(id) : null;
}

export async function reglerCompteurN1(c: ContexteN1, id: unknown, valeur: unknown, motif: unknown): Promise<{ statut: "ok"; valeur: number } | { statut: "echec"; message: string } | typeof refuse> {
  if (!estRh(c) || typeof id !== "number" || !Number.isInteger(id) || id === c.moi.id) return refuse;
  if (!(await c.depot.actif(id))) return refuse;
  const v = typeof valeur === "number" ? valeur : Number(String(valeur ?? "").replace(",", "."));
  if (!Number.isFinite(v) || v < -60 || v > 60) return { statut: "echec", message: "Saisis un nombre de jours entre −60 et 60." };
  const m = typeof motif === "string" ? motif.trim() : "";
  if (m === "" || m.length > 255) return { statut: "echec", message: "Le motif est obligatoire (255 caractères au plus)." };
  const r = await c.depot.regler({ id, valeur: Math.round(v * 100) / 100, motif: m, auteur: c.moi.id, auteurLibelle: `${c.moi.prenom} ${c.moi.nom} (${c.moi.id})` });
  if (!r.ok) return { statut: "echec", message: "Le réglage n'a pas abouti. Réessaie." };
  return { statut: "ok", valeur: Math.round(v * 100) / 100 };
}

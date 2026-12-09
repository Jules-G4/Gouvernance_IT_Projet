/**
 * Tâches de l'accueil cochées « C'est fait » (D-141, RG-GTA-150) : ADAPTATEUR, serveur uniquement (clé de service, table taches_masquees).
 * L'identité et la vue viennent TOUJOURS de la session relue par l'appelant (contexteAbsences), jamais du navigateur.
 * Le navigateur n'envoie que l'identifiant de la tâche (liste fermée de motifs, ci-dessous) ; le nombre est relu ici, dans la carte recalculée.
 */
import { adminServeur } from "@/lib/supabase/admin";
import type { MasqueTache } from "@/lib/accueil-faire-maintenant";

export type VueTaches = "rh" | "manager" | "collaborateur";
/** Identifiants de tâche acceptés : ceux que fabrique src/lib/accueil-faire-maintenant.ts (lettres, chiffres, tirets, 80 caractères au plus). */
export const estIdTache = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{1,80}$/.test(v);

export async function lireMasques(moiId: number, vue: VueTaches): Promise<MasqueTache[]> {
  const a = adminServeur();
  if (!a) return [];
  const r = await a.from("taches_masquees").select("tache, nombre, jusqu_au").eq("collaborateur_id", moiId).eq("vue", vue).limit(200);
  if (!r.error) return ((r.data ?? []) as { tache: string; nombre: number | null; jusqu_au: string | null }[]).map((x) => ({ tache: x.tache, nombre: x.nombre, jusquAu: x.jusqu_au }));
  // D-311 : migration 33 pas encore appliquée : on relit sans la colonne, les masques « C'est fait » restent actifs
  const { data, error } = await a.from("taches_masquees").select("tache, nombre").eq("collaborateur_id", moiId).eq("vue", vue).limit(200);
  if (error) return []; // une panne de lecture n'efface aucune tâche : tout reste affiché
  return (data ?? []) as MasqueTache[];
}

/** `jusquAu` : jour (AAAA-MM-JJ) jusqu'auquel la tâche est reportée ; absent = « C'est fait ». */
export async function masquer(moiId: number, vue: VueTaches, tache: string, nombre: number | null, jusquAu?: string): Promise<boolean> {
  const a = adminServeur();
  if (!a) return false;
  const { error } = await a.from("taches_masquees").upsert({ collaborateur_id: moiId, vue, tache, nombre, masquee_le: new Date().toISOString(), ...(jusquAu ? { jusqu_au: jusquAu } : { jusqu_au: null }) });
  if (error && !jusquAu) {
    // migration 33 absente : l'écriture « C'est fait » ne doit pas casser
    const r = await a.from("taches_masquees").upsert({ collaborateur_id: moiId, vue, tache, nombre, masquee_le: new Date().toISOString() });
    return !r.error;
  }
  return !error;
}

/** Efface des masques (périmés, ou tous pour « Tout réafficher »). */
export async function effacerMasques(moiId: number, vue: VueTaches, taches?: string[]): Promise<boolean> {
  const a = adminServeur();
  if (!a) return false;
  let q = a.from("taches_masquees").delete().eq("collaborateur_id", moiId).eq("vue", vue);
  if (taches) {
    if (taches.length === 0) return true;
    q = q.in("tache", taches);
  }
  const { error } = await q;
  return !error;
}

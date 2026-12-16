/**
 * D-540 : historique des notifications de la cloche : ADAPTATEUR, serveur uniquement (clé de service, table notifications_historique).
 * L'identité et la vue viennent de la session relue par l'appelant, jamais du navigateur. Texte = celui de la cloche (nombres seuls, aucun nom).
 * Masquer une notification dans la cloche (taches_masquees) n'efface rien ici : l'historique garde tout ce qui a été reçu (jusqu'à 90 jours).
 */
import { adminServeur } from "@/lib/supabase/admin";
import type { VueTaches } from "@/lib/accueil-taches-masquees";

export type NotificationRecue = { tache: string; jour: string; texte: string; lien: string; information: boolean };
export const JOURS_HISTORIQUE = 90;
const MAX_LIGNES = 200;

/** Enregistre les lignes affichées dans la cloche (une par notification et par jour) ; sans effet si la table n'existe pas encore. Ne lève jamais. */
export async function enregistrerNotifications(moiId: number, vue: VueTaches, jour: string, lignes: { id: string; texte: string; href: string; information: boolean }[]): Promise<void> {
  try {
    const a = adminServeur();
    if (!a || lignes.length === 0) return;
    await a.from("notifications_historique").upsert(
      lignes.map((l) => ({ collaborateur_id: moiId, vue, tache: l.id, jour, texte: l.texte.slice(0, 300), lien: l.href.slice(0, 300), information: l.information })),
      { onConflict: "collaborateur_id,vue,tache,jour" },
    );
  } catch { /* l'historique ne doit jamais casser la cloche */ }
}

/** Notifications reçues par la personne dans cette vue, les plus récentes d'abord ; null en cas de panne (jamais un faux « vide »). */
export async function lireHistorique(moiId: number, vue: VueTaches, aujourdhui: string): Promise<NotificationRecue[] | null> {
  const a = adminServeur();
  if (!a) return null;
  const limite = new Date(`${aujourdhui}T00:00:00Z`); limite.setUTCDate(limite.getUTCDate() - JOURS_HISTORIQUE);
  const { data, error } = await a.from("notifications_historique").select("tache, jour, texte, lien, information, recue_le")
    .eq("collaborateur_id", moiId).eq("vue", vue).gte("jour", limite.toISOString().slice(0, 10))
    .order("jour", { ascending: false }).order("recue_le", { ascending: false }).limit(MAX_LIGNES);
  if (error) return null;
  return ((data ?? []) as NotificationRecue[]).map((x) => ({ tache: x.tache, jour: x.jour, texte: x.texte, lien: x.lien, information: x.information }));
}

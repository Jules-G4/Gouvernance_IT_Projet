/**
 * Journal des tentatives refusées (matrice §3.8 ; rgpd import-csv §5.3 ; ANO-003).
 * - Aucune valeur libre : l'action est choisie dans une liste fermée (jamais un texte venu du navigateur).
 * - Aucune donnée sensible : seulement la date, l'identifiant de la personne connectée (ou vide) et l'action.
 * - Limite de débit : au plus 10 lignes par minute et par personne (fonction `consommer_debit`), pour qu'une boucle
 *   de requêtes ne remplisse pas la table.
 * - Ne casse jamais l'écran : en cas d'erreur, le refus est quand même renvoyé à la personne.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminServeur } from "./supabase/admin";
import { lireSession, rhAdminActif, type Moi } from "./session";

export const ACTIONS_REFUSEES = [
  "import_page", "import_lancer", "import_rapport", "import_correction",
  "incoherence_page", "incoherence_decision", "suivi_imports", "administration",
] as const;
export type ActionRefusee = (typeof ACTIONS_REFUSEES)[number];

export const REFUS_MAX_PAR_MINUTE = 10;

/** Cœur testable : écrit une ligne si la limite de débit n'est pas atteinte. Renvoie true si une ligne est écrite. */
export async function enregistrerRefus(admin: SupabaseClient, idCollaborateur: number | null, action: ActionRefusee): Promise<boolean> {
  if (!(ACTIONS_REFUSEES as readonly string[]).includes(action)) return false;
  try {
    const { data, error } = await admin.rpc("consommer_debit", { p_cle: `refus:${idCollaborateur ?? "anonyme"}`, p_max: REFUS_MAX_PAR_MINUTE });
    if (error || data !== true) return false;
    const ecrit = await admin.from("tentatives_refusees").insert({ id_collaborateur: idCollaborateur, action });
    return !ecrit.error;
  } catch {
    return false;
  }
}

export async function journaliserRefus(action: ActionRefusee): Promise<void> {
  try {
    const admin = adminServeur();
    if (!admin) return;
    const s = await lireSession();
    await enregistrerRefus(admin, s.etat === "actif" ? s.moi.id : null, action);
  } catch {
    /* le refus reste appliqué même si la trace échoue */
  }
}

/** RH_ADMIN actif en vue RH, sinon null ET refus journalisé. */
export async function rhAdminOuRefus(action: ActionRefusee): Promise<Moi | null> {
  const moi = await rhAdminActif();
  if (!moi) await journaliserRefus(action);
  return moi;
}

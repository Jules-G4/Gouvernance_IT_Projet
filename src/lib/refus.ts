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

// ---------------------------------------------------------------------------
// Tableau de bord RH (RG-TBRH-15 point 4, CT-TBRH-25) : refus d'accès, appels à une donnée exclue et dépassements de débit.
// La trace garde la personne, la date (serveur), la carte visée et un code neutre. JAMAIS une valeur, un chiffre ou un nom.
// ---------------------------------------------------------------------------
export const CARTES_TRACEES = ["effectifs", "repartition", "absences", "recrutement", "entretiens", "onboarding", "aucune"] as const;
export const CODES_TABLEAU_RH = ["droit", "exclue", "inconnue", "parametre", "debit"] as const;

/** Écrit « tbrh:{carte}:{code} » (listes fermées) ; au plus 10 traces par minute et par personne (même limite que les autres refus). */
export async function enregistrerRefusTableauRh(admin: SupabaseClient, idCollaborateur: number, carte: string, code: string): Promise<boolean> {
  if (!(CARTES_TRACEES as readonly string[]).includes(carte) || !(CODES_TABLEAU_RH as readonly string[]).includes(code)) return false;
  try {
    const { data, error } = await admin.rpc("consommer_debit", { p_cle: `refus:${idCollaborateur}`, p_max: REFUS_MAX_PAR_MINUTE });
    if (error || data !== true) return false;
    const ecrit = await admin.from("tentatives_refusees").insert({ id_collaborateur: idCollaborateur, action: `tbrh:${carte}:${code}` });
    return !ecrit.error;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// People Insights, bloc « Aide à la lecture » (RG-PIN-02 point 3, NC-PIN-04, CT-PIN-17) : refus d'accès, appels à un indicateur
// inexistant ou exclu, dépassements de débit. La trace garde la personne, la date (serveur), l'indicateur visé et un code neutre :
// JAMAIS un paramètre reçu, un chiffre, un nom ni le mot « Maladie ». Aucune table nouvelle : même journal des tentatives refusées.
// ---------------------------------------------------------------------------
export const BLOCS_PIN_TRACES = ["anciennete", "absenteisme", "rotation", "inconnu"] as const;
export const CODES_PIN = ["droit", "exclue", "inconnue", "debit"] as const;

/** Écrit « pin:{indicateur}:{code} » (listes fermées) ; au plus 10 traces par minute et par personne. */
export async function enregistrerRefusPeopleInsights(admin: SupabaseClient, idCollaborateur: number, bloc: string, code: string): Promise<boolean> {
  if (!(BLOCS_PIN_TRACES as readonly string[]).includes(bloc) || !(CODES_PIN as readonly string[]).includes(code)) return false;
  try {
    const { data, error } = await admin.rpc("consommer_debit", { p_cle: `refus:${idCollaborateur}`, p_max: REFUS_MAX_PAR_MINUTE });
    if (error || data !== true) return false;
    const ecrit = await admin.from("tentatives_refusees").insert({ id_collaborateur: idCollaborateur, action: `pin:${bloc}:${code}` });
    return !ecrit.error;
  } catch {
    return false;
  }
}

/**
 * Contexte serveur du module Recrutement : session, rôle, statut actif et vue RELUS en base à chaque demande (P-01 à P-03).
 * SERVEUR UNIQUEMENT. La clé de service (D-049, QRB-01 option A en repli) n'est utilisée qu'APRÈS les contrôles de droit
 * (accesCandidats) ; la RLS des tables du module reste fermée à l'accès direct (défense en profondeur).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { adminServeur } from "@/lib/supabase/admin";
import { accesCandidats, type AccesOffre, type Profil, type StatutOffre, type VueActive } from "./regles";
import { texteCode } from "./messages";

export interface CtxRec {
  moi: { id: number; profil: Profil; prenom: string; nom: string };
  vue: VueActive;
  /** AAAA-MM-JJ, date du jour à Paris. */
  dateRef: string;
  /** « Prénom NOM » : l'auteur écrit dans l'historique et le journal (jamais lu dans une requête). */
  libelle: string;
  /** RH_ADMIN actif en vue RH. */
  estRh: boolean;
}

export type EtatRec = { etat: "actif"; ctx: CtxRec } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" };

export async function contexteRec(): Promise<EtatRec> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c;
  const { moi, vue, dateRef } = c.ctx;
  return {
    etat: "actif",
    ctx: { moi: { id: moi.id, profil: moi.profil, prenom: moi.prenom, nom: moi.nom }, vue, dateRef, libelle: `${moi.prenom} ${moi.nom}`, estRh: moi.profil === "RH_ADMIN" && vue === "rh" },
  };
}

export function admin(): SupabaseClient {
  const a = adminServeur();
  if (!a) throw new Error("Clé de service absente");
  return a;
}

/** Refus neutre : même réponse pour « n'existe pas » et « interdit » (P-07). */
export type Refus = { statut: "refuse" };
export type Echec = { statut: "echec"; code: string; message: string; champs?: Record<string, string>; manquants?: string[] };
export const refuse: Refus = { statut: "refuse" };
export const echec = (code: string, extra: Partial<Echec> = {}): Echec => ({ statut: "echec", code, message: texteCode(code), ...extra });

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const idOpaque = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

/** Trace d'un accès refusé (recommandé, rgpd §9) : code d'action seulement, jamais de donnée de candidat ; limité à 10 par minute. */
export async function tracerRefus(ctx: CtxRec, action: string, offre: string | null, carte: string | null): Promise<void> {
  try {
    const a = admin();
    const { data } = await a.rpc("consommer_debit", { p_cle: `refusrec:${ctx.moi.id}`, p_max: 10 });
    if (data !== true) return;
    await a.rpc("rec_tracer", { p_evenement: "acces_refuse", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: offre, p_carte: carte, p_detail: action });
  } catch {
    /* le refus reste appliqué même si la trace échoue */
  }
}

export interface LigneOffreDroit { id: string; id_manager: number | null; statut: StatutOffre; cree_par?: number | null }

/**
 * D-206 : le RH consulte les offres des autres personnes du service RH (fiches candidats comprises) mais ne les gère pas : ces actions d'ÉCRITURE
 * (déplacer, refuser, saisir, noter, planifier, grille, CV, retrait de refus) ne sont permises que sur SES offres (créées par lui).
 * Les droits RGPD du candidat (effacement, rectification, effacement du CV) restent ouverts à TOUT le service RH : ils ne dépendent pas de l'offre.
 */
/** D-248 : l'onboarding est réservé au RH (le manager ne le voit plus). D-235 : actions réservées au service RH : le manager rattaché les voit refusées (il suit et conduit les entretiens, il n'ajoute pas de candidat). */
export const ACTIONS_RESERVEES_RH: ReadonlySet<string> = new Set(["candidat_saisie", "candidat_message", "offre_contrat", "onboarding_page", "onboarding_ecriture", "approbation_demande", "kanban_mouvement", "entretien_ecriture"]);

export const ACTIONS_ECRITURE_OFFRE: ReadonlySet<string> = new Set([
  "approbation_demande", "candidat_saisie", "candidat_message", "cv_ecriture", "entretien_ecriture", "kanban_etape_entretien", "kanban_mouvement", "motif_ecriture", "note_ecriture", "offre_contrat", "refus_retrait",
]);

/**
 * Droit par offre, relu EN BASE depuis la ressource (jamais depuis une adresse ou un paramètre) :
 * RH_ADMIN actif en vue RH, ou MANAGER actif en vue manager rattaché à cette offre. Sinon refus neutre tracé.
 */
export async function droitSurOffre(ctx: CtxRec, offreId: unknown, action: string): Promise<{ acces: Exclude<AccesOffre, null>; offre: LigneOffreDroit } | null> {
  if (!idOpaque(offreId)) { await tracerRefus(ctx, action, null, null); return null; }
  const { data, error } = await admin().from("offres_emploi").select("id, id_manager, statut, cree_par").eq("id", offreId).maybeSingle();
  if (error) throw new Error("offre");
  const acces = data ? accesCandidats({ id: ctx.moi.id, profil: ctx.moi.profil }, ctx.vue, { idManager: data.id_manager, statut: data.statut }) : null;
  if (!data || !acces) { await tracerRefus(ctx, action, idOpaque(offreId) ? offreId : null, null); return null; }
  if (acces !== "rh" && ACTIONS_RESERVEES_RH.has(action)) { await tracerRefus(ctx, `${action}:reserve_rh`, offreId, null); return null; }
  // D-206 : lecture seule sur les offres des autres personnes du service RH
  if (acces === "rh" && ACTIONS_ECRITURE_OFFRE.has(action) && data.cree_par !== ctx.moi.id) { await tracerRefus(ctx, `${action}:autrui`, offreId, null); return null; }
  return { acces, offre: data as LigneOffreDroit };
}

export interface LigneCarteDroit { id: string; offre_id: string; colonne: string }
/** Même contrôle à partir d'une carte : on remonte à SON offre (PB-03), l'offre fournie par le navigateur n'est jamais crue. */
export async function droitSurCarte(ctx: CtxRec, carteId: unknown, action: string): Promise<{ acces: Exclude<AccesOffre, null>; offre: LigneOffreDroit; carte: LigneCarteDroit } | null> {
  if (!idOpaque(carteId)) { await tracerRefus(ctx, action, null, null); return null; }
  const { data, error } = await admin().from("candidatures").select("id, offre_id, colonne").eq("id", carteId).maybeSingle();
  if (error) throw new Error("carte");
  if (!data) { await tracerRefus(ctx, action, null, null); return null; }
  const d = await droitSurOffre(ctx, data.offre_id, action);
  if (!d) return null;
  return { ...d, carte: data as LigneCarteDroit };
}

export async function rpc(nom: string, args: Record<string, unknown>): Promise<{ ok: true; [k: string]: unknown } | { ok: false; code: string; [k: string]: unknown }> {
  const { data, error } = await admin().rpc(nom, args);
  if (error || !data || typeof data !== "object") throw new Error(`rpc ${nom}`);
  return data as { ok: true } | { ok: false; code: string };
}

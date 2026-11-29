/**
 * Contexte serveur du module Entretiens : session, rôle, statut actif et vue RELUS en base à chaque demande (comme le recrutement).
 * SERVEUR UNIQUEMENT. La clé de service n'est utilisée qu'APRÈS les contrôles de droit de ce dossier (D-049) ; la RLS reste fermée.
 */
import { equipeDe, type Noeud } from "@/lib/collaborateurs/acces";
import type { PersonneAbs } from "@/lib/absences/valideur";
import { admin, contexteRec, idOpaque, type CtxRec } from "@/lib/recrutement/contexte";
import { texteCode } from "./messages";

export { admin, contexteRec, idOpaque };
export type { CtxRec };
export type Refus = { statut: "refuse" };
export type Echec = { statut: "echec"; code: string; message: string; champs?: Record<string, string> };
export const refuse: Refus = { statut: "refuse" };
export const echec = (code: string, extra: { somme?: number; nombre?: number; valeur?: unknown; champ?: string; champs?: Record<string, string> } = {}): Echec => ({
  statut: "echec", code, message: texteCode(code, extra), ...(extra.champs ? { champs: extra.champs } : {}),
});

/** Trace d'un accès refusé : code d'action seulement, jamais de contenu ; limitée à 10 par minute. */
export async function tracerRefus(ctx: CtxRec, action: string, entretien: string | null): Promise<void> {
  try {
    const a = admin();
    const { data } = await a.rpc("consommer_debit", { p_cle: `refusent:${ctx.moi.id}`, p_max: 10 });
    if (data !== true) return;
    await a.rpc("ent_tracer", { p_evenement: "acces_refuse", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_entretien: entretien, p_detail: action });
  } catch {
    /* le refus reste appliqué même si la trace échoue */
  }
}

/**
 * Limitation de débit par utilisateur (avis RGPD, point 7) : au plus `max` appels par minute et par clé.
 * Si le limiteur est indisponible, l'action est REFUSÉE (jamais autorisée par défaut). Retourne vrai si l'appel peut continuer.
 */
export async function limiter(ctx: CtxRec, action: string, max: number): Promise<boolean> {
  try {
    const { data } = await admin().rpc("consommer_debit", { p_cle: `${action}:${ctx.moi.id}`, p_max: max });
    return data === true;
  } catch {
    return false;
  }
}

export async function rpc(nom: string, args: Record<string, unknown>): Promise<{ ok: true; [k: string]: unknown } | { ok: false; code: string; [k: string]: unknown }> {
  const { data, error } = await admin().rpc(nom, args);
  if (error || !data || typeof data !== "object") throw new Error(`rpc ${nom}`);
  return data as { ok: true } | { ok: false; code: string };
}

export interface Identite { id: number; nom: string; prenom: string; poste: string; service: string; contrat: string }
export interface Organisation { personnes: Map<number, PersonneAbs>; identites: Map<number, Identite> }

/** Structure de l'organisation : identifiants, liens, dates, service, contrat, nom, poste. Jamais de salaire ni de donnée de santé. */
export async function organisation(): Promise<Organisation> {
  const { data, error } = await admin()
    .from("collaborateurs")
    .select("id_collaborateur, id_manager, profil_acces, date_embauche, date_fin_contrat, code_service, type_contrat, nom, prenom, intitule_poste")
    .limit(5000);
  if (error) throw new Error("organisation");
  const personnes = new Map<number, PersonneAbs>();
  const identites = new Map<number, Identite>();
  for (const r of data ?? []) {
    personnes.set(r.id_collaborateur, {
      id: r.id_collaborateur, idManager: r.id_manager, profil: r.profil_acces, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat,
      codeService: r.code_service, typeContrat: r.type_contrat,
    });
    identites.set(r.id_collaborateur, { id: r.id_collaborateur, nom: r.nom, prenom: r.prenom, poste: r.intitule_poste, service: r.code_service, contrat: r.type_contrat });
  }
  return { personnes, identites };
}

export const nomDe = (o: Organisation, id: number | null | undefined): string => {
  const i = id == null ? undefined : o.identites.get(id);
  return i ? `${i.prenom} ${i.nom}` : "";
};

/** Personnes ACTIVES de l'équipe de `idManager` (RG-GTA-142, RG-ENT-30, D-130) : subordonnés directs + remontés d'un manager inactif. */
export function equipeDuManager(o: Organisation, idManager: number, dateRef: string): Set<number> {
  const noeuds: Noeud[] = [...o.personnes.values()].map((p) => ({ id: p.id, idManager: p.idManager, profil: p.profil, dateEmbauche: p.dateEmbauche, dateFin: p.dateFin }));
  return equipeDe(idManager, noeuds, dateRef);
}

/** Vue « manager » ou « RH » d'une personne qui a ce profil : seule condition pour agir en tant qu'évaluateur ou lire son équipe. */
export const vueDeGestion = (ctx: CtxRec): boolean =>
  (ctx.vue === "rh" && ctx.moi.profil === "RH_ADMIN") || (ctx.vue === "manager" && (ctx.moi.profil === "MANAGER" || ctx.moi.profil === "RH_ADMIN"));

/** Synchronisation (RG-ENT-14) : recalcule les évaluateurs et marque les départs. Idempotente ; appelée à l'ouverture des listes. */
export async function synchroniser(ctx: CtxRec, o: Organisation): Promise<void> {
  const { calculerEvaluateurs } = await import("./regles");
  try {
    await rpc("ent_synchroniser", { p_evaluateurs: calculerEvaluateurs(o.personnes, ctx.dateRef), p_auteur: ctx.moi.id, p_libelle: `Système (déclenché par ${ctx.libelle})` });
  } catch {
    /* sans effet sur la lecture */
  }
}

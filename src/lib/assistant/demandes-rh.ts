/**
 * D-341 (Jules J2) : « Demander à la RH », accès base (SERVEUR). Envoyer : toute personne active SAUF le RH en vue RH (il est la RH).
 * Lire ses demandes : l'auteur seulement (statut, jamais le nom de la personne RH). Lister et traiter : RH_ADMIN en vue RH, jamais sa propre demande.
 * Lecture tolérante tant que la migration 40 n'est pas appliquée (liste vide, compteur 0, envoi refusé proprement).
 */
import { admin, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Refus } from "@/lib/recrutement/contexte";
import { JULES_DEMANDE_RH as T } from "@/lib/libelles-jules";
import { composerRecap, type LigneRecap } from "./recap";
import { lireSaisieDemandeRh, validerDemandeRh, type CategorieDemandeRh, type StatutDemandeRh } from "./demandes-rh-regles";

export type EchecDemande = { statut: "echec"; message: string; champs?: Record<string, string> };
const echec = (message: string, champs?: Record<string, string>): EchecDemande => ({ statut: "echec", message, ...(champs ? { champs } : {}) });
const MESSAGES_SQL: Record<string, string> = { JULES_DEMANDE_LIMITE: T.limite, JULES_DEMANDE_INTROUVABLE: T.introuvable, JULES_DEMANDE_SOI: T.soi, JULES_DEMANDE_ETAT: T.etat };

export async function envoyerDemandeRh(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok" } | Refus | EchecDemande> {
  if (ctx.estRh) { await tracerRefus(ctx, "jules_demande_rh_envoi", null, null); return refuse; }
  const s = lireSaisieDemandeRh(brut);
  const champs = validerDemandeRh(s);
  if (Object.keys(champs).length) return echec(T.aCorriger, champs);
  try {
    const r = await rpc("jules_demander_rh", { p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_categorie: s.categorie, p_message: s.message, p_page: s.page });
    return r.ok ? { statut: "ok" } : echec(MESSAGES_SQL[r.code] ?? T.erreur);
  } catch {
    return echec(T.erreur);
  }
}

export interface MaDemandeRh { id: string; categorie: CategorieDemandeRh; statut: StatutDemandeRh; le: string }

export async function mesDemandesRh(ctx: CtxRec): Promise<MaDemandeRh[]> {
  const r = await admin().from("jules_demandes_rh").select("id, categorie, statut, cree_le").eq("auteur_id", ctx.moi.id).order("cree_le", { ascending: false }).limit(5);
  if (r.error) return [];
  return (r.data ?? []).map((x) => ({ id: x.id as string, categorie: x.categorie as CategorieDemandeRh, statut: x.statut as StatutDemandeRh, le: x.cree_le as string }));
}

export interface DemandeRhVue extends MaDemandeRh { auteur: string; email: string | null; message: string; page: string | null; traitePar: string | null }

/** RH en vue RH : demandes non traitées (plus anciennes d'abord), puis les traitées des 30 derniers jours. Jamais les siennes. */
export async function listeDemandesRh(ctx: CtxRec): Promise<{ statut: "ok"; lignes: DemandeRhVue[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "jules_demande_rh_liste", null, null); return refuse; }
  const depuis = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const r = await admin().from("jules_demandes_rh").select("id, auteur_id, auteur_libelle, categorie, message, page, statut, cree_le, maj_le, traite_par_libelle")
    .neq("auteur_id", ctx.moi.id).or(`statut.neq.traitee,maj_le.gte.${depuis}`).order("cree_le", { ascending: true }).limit(200);
  if (r.error) return { statut: "ok", lignes: [] };
  const ids = [...new Set((r.data ?? []).map((x) => x.auteur_id as number))];
  const c = ids.length ? await admin().from("collaborateurs").select("id_collaborateur, email").in("id_collaborateur", ids) : { data: [] };
  const email = new Map((c.data ?? []).map((x) => [x.id_collaborateur as number, (x.email as string | null) ?? null]));
  const rang = (s: string) => (s === "traitee" ? 1 : 0);
  const lignes = (r.data ?? []).map((x): DemandeRhVue => ({
    id: x.id as string, auteur: x.auteur_libelle as string, email: email.get(x.auteur_id as number) ?? null, categorie: x.categorie as CategorieDemandeRh,
    message: x.message as string, page: (x.page as string | null) ?? null, statut: x.statut as StatutDemandeRh, le: x.cree_le as string, traitePar: (x.traite_par_libelle as string | null) ?? null,
  })).sort((a, b) => rang(a.statut) - rang(b.statut));
  return { statut: "ok", lignes };
}

/** Compteur de la tâche de l'accueil RH : demandes « envoyée » (pas encore prises en charge), hors les siennes. */
export async function nbDemandesRhATraiter(ctx: CtxRec): Promise<number> {
  if (!ctx.estRh) return 0;
  const r = await admin().from("jules_demandes_rh").select("id", { count: "exact", head: true }).eq("statut", "envoyee").neq("auteur_id", ctx.moi.id);
  return r.error ? 0 : (r.count ?? 0);
}

export async function traiterDemandeRh(ctx: CtxRec, id: unknown, statut: unknown): Promise<{ statut: "ok" } | Refus | EchecDemande> {
  if (!ctx.estRh || !idOpaque(id) || (statut !== "prise_en_charge" && statut !== "traitee")) { await tracerRefus(ctx, "jules_demande_rh_traitement", null, null); return refuse; }
  try {
    const r = await rpc("jules_traiter_demande_rh", { p_id: id, p_statut: statut, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
    return r.ok ? { statut: "ok" } : echec(MESSAGES_SQL[r.code] ?? T.erreur);
  } catch {
    return echec(T.erreur);
  }
}

/** D-343 : récap des questions posées à Jules sur 7 jours (RH en vue RH) : comptes par code, seuil 5, jamais de texte ni de nom. */
export async function recapJules(ctx: CtxRec): Promise<{ statut: "ok"; lignes: LigneRecap[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "jules_recap", null, null); return refuse; }
  const r = await admin().rpc("jules_recap", { p_jours: 7 });
  if (r.error || !Array.isArray(r.data)) return { statut: "ok", lignes: [] }; // migration 41 pas encore appliquée
  return { statut: "ok", lignes: composerRecap((r.data as { code: string; nb: number | string }[]).map((x) => ({ code: x.code, nb: Number(x.nb) }))) };
}

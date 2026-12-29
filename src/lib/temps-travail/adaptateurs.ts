/**
 * Branchement du bloc « Temps de travail » sur Supabase et sur la session (RG-GTA-203 à 207). SERVEUR UNIQUEMENT.
 * La clé de service n'est utilisée qu'après les contrôles de services.ts. L'écriture passe par la fonction SQL enregistrer_temps_travail.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { adminServeur } from "@/lib/supabase/admin";
import { erreurService } from "@/lib/erreurs-base";
import type { ContexteTT, DepotTT, LigneTT } from "./services";

function admin(): SupabaseClient {
  const a = adminServeur();
  if (!a) throw new Error("Clé de service absente");
  return a;
}

function creerDepot(): DepotTT {
  return {
    async personne(id) {
      const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, niveau_classification, taux_temps_travail, solde_rtt, date_fin_contrat").eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "personne");
      if (!data) return null;
      return {
        id: data.id_collaborateur, niveauClassification: data.niveau_classification ?? null, taux: Number(data.taux_temps_travail ?? 1),
        soldeRtt: data.solde_rtt === null || data.solde_rtt === undefined ? null : Number(data.solde_rtt), actif: true,
      };
    },
    async historique(id) {
      const { data, error } = await admin().from("temps_travail")
        .select("id, regime, date_effet, heures_hebdo, plages, cycle, jours_forfait, accord_collectif, convention_individuelle, rtt_credites, auteur_libelle, cree_le")
        .eq("id_collaborateur", id).order("date_effet", { ascending: false }).order("cree_le", { ascending: false }).limit(200);
      if (error) throw erreurService(error, "temps_travail");
      return (data ?? []).map((r): LigneTT => ({
        id: String(r.id), regime: r.regime, dateEffet: String(r.date_effet), heuresHebdo: r.heures_hebdo === null ? null : Number(r.heures_hebdo), plages: r.plages ?? null,
        cycle: r.cycle ?? null, joursForfait: r.jours_forfait ?? null, accordCollectif: Boolean(r.accord_collectif), conventionIndividuelle: Boolean(r.convention_individuelle),
        rttCredites: Number(r.rtt_credites ?? 0), auteurLibelle: String(r.auteur_libelle), creeLe: String(r.cree_le),
      }));
    },
    async enregistrer(a) {
      const s = a.saisie;
      const { data, error } = await admin().rpc("enregistrer_temps_travail", {
        p_collab: a.idCollaborateur, p_regime: s.regime, p_date_effet: s.dateEffet, p_heures: s.heuresHebdo, p_plages: s.plages, p_cycle: s.cycle, p_jours_forfait: s.joursForfait,
        p_accord: s.accordCollectif, p_convention: s.conventionIndividuelle, p_rtt_credit: a.rttCredit, p_auteur: a.auteur, p_libelle: a.auteurLibelle,
      });
      if (error || !data || typeof data !== "object") throw erreurService(error, "rpc enregistrer_temps_travail");
      const r = data as { ok?: boolean; rtt_credites?: number };
      return { ok: r.ok === true, rttCredites: Number(r.rtt_credites ?? 0) };
    },
  };
}

export type ContexteTTServeur = { etat: "actif"; ctx: ContexteTT } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" };

/** Contexte : session, rôle et statut actif relus en base, vue relue côté serveur, date du jour à Paris (même source que les absences). */
export async function contexteTempsTravail(): Promise<ContexteTTServeur> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c.etat === "erreur" ? { etat: "erreur" } : { etat: c.etat };
  return { etat: "actif", ctx: { moi: c.ctx.moi, vue: c.ctx.vue, dateRef: c.ctx.dateRef, depot: creerDepot() } };
}

// ---------------------------------------------------------------------------
// Feuille de temps (RG-GTA-208 à 213)
// ---------------------------------------------------------------------------
import { ajouterJours, type DateIso } from "@/lib/absences/calendrier";
import type { ContexteFeuille, DepotFeuille, FeuilleLigne } from "./feuille-services";

const enFeuille = (r: Record<string, unknown>): FeuilleLigne => ({
  id: String(r.id), idCollaborateur: Number(r.id_collaborateur), semaine: String(r.semaine), statut: r.statut as FeuilleLigne["statut"],
  jours: (r.jours ?? {}) as FeuilleLigne["jours"], envoyeeLe: r.envoyee_le ? String(r.envoyee_le) : null, motif: r.motif ? String(r.motif) : null,
});
const COLS_FEUILLE = "id, id_collaborateur, semaine, statut, jours, envoyee_le, motif";

function creerDepotFeuille(): DepotFeuille {
  const base = creerDepot();
  return {
    async personne(id) {
      const p = await base.personne(id);
      if (!p) return null;
      const { data, error } = await admin().from("collaborateurs").select("id_manager, prenom, nom").eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "personne feuille");
      return { ...p, idManager: data?.id_manager ?? null, prenom: String(data?.prenom ?? ""), nom: String(data?.nom ?? "") };
    },
    historique: (id) => base.historique(id),
    async joursDeConge(id, debut, fin) {
      const { data, error } = await admin().from("demandes_absence").select("date_debut, date_fin, type_absence")
        .eq("id_collaborateur", id).eq("statut", "validee").neq("type_absence", "TELETRAVAIL").lte("date_debut", fin).gte("date_fin", debut).limit(200);
      if (error) throw erreurService(error, "conges feuille");
      const jours = new Set<DateIso>();
      for (const d of data ?? []) {
        for (let j = String(d.date_debut) as DateIso; j <= String(d.date_fin); j = ajouterJours(j, 1)) if (j >= debut && j <= fin) jours.add(j);
      }
      return [...jours];
    },
    async feuille(id, semaine) {
      const { data, error } = await admin().from("feuilles_temps").select(COLS_FEUILLE).eq("id_collaborateur", id).eq("semaine", semaine).maybeSingle();
      if (error) throw erreurService(error, "feuilles_temps");
      return data ? enFeuille(data) : null;
    },
    async feuillePar(id) {
      const { data, error } = await admin().from("feuilles_temps").select(COLS_FEUILLE).eq("id", id).maybeSingle();
      if (error) throw erreurService(error, "feuilles_temps");
      return data ? enFeuille(data) : null;
    },
    async enregistrer(a) {
      const { data, error } = await admin().rpc("ft_enregistrer", { p_collab: a.id, p_semaine: a.semaine, p_jours: a.jours, p_envoyer: a.envoyer });
      if (error || !data || typeof data !== "object") throw erreurService(error, "rpc ft_enregistrer");
      const r = data as { ok?: boolean; code?: string; statut?: FeuilleLigne["statut"] };
      return { ok: r.ok === true, code: r.code, statut: r.statut };
    },
    async aValider(idManager) {
      let q = admin().from("collaborateurs").select("id_collaborateur, prenom, nom");
      q = idManager === null ? q.is("id_manager", null) : q.eq("id_manager", idManager);
      const { data: equipe, error: e1 } = await q.limit(500);
      if (e1) throw erreurService(e1, "equipe feuille");
      const ids = (equipe ?? []).map((x) => x.id_collaborateur);
      if (!ids.length) return [];
      const { data, error } = await admin().from("feuilles_temps").select(COLS_FEUILLE).eq("statut", "envoyee").in("id_collaborateur", ids).order("semaine", { ascending: true }).limit(200);
      if (error) throw erreurService(error, "feuilles_temps");
      const noms = new Map((equipe ?? []).map((x) => [x.id_collaborateur, x] as const));
      return (data ?? []).map((r) => ({ ...enFeuille(r), prenom: String(noms.get(r.id_collaborateur)?.prenom ?? ""), nom: String(noms.get(r.id_collaborateur)?.nom ?? "") }));
    },
    async decider(a) {
      const { data, error } = await admin().rpc("ft_decider", { p_id: a.id, p_auteur: a.auteur, p_action: a.action, p_motif: a.motif });
      if (error || !data || typeof data !== "object") throw erreurService(error, "rpc ft_decider");
      const r = data as { ok?: boolean; code?: string };
      return { ok: r.ok === true, code: r.code };
    },
  };
}

export type ContexteFeuilleServeur = { etat: "actif"; ctx: ContexteFeuille } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" };

/** Contexte de la feuille de temps : session, rôle et statut actif relus en base, vue relue côté serveur, date du jour à Paris. */
export async function contexteFeuille(): Promise<ContexteFeuilleServeur> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c.etat === "erreur" ? { etat: "erreur" } : { etat: c.etat };
  return { etat: "actif", ctx: { moi: c.ctx.moi, vue: c.ctx.vue, dateRef: c.ctx.dateRef, depot: creerDepotFeuille() } };
}

// ---------------------------------------------------------------------------
// Signalements de charge, de repos ou de déconnexion (RG-GTA-214 à 217)
// ---------------------------------------------------------------------------
import type { ContexteSignalement, DepotSignalement, SignalementLigne } from "./signalements";

const enSignalement = (r: Record<string, unknown>): SignalementLigne => ({
  id: String(r.id), idCollaborateur: Number(r.id_collaborateur), nature: r.nature as SignalementLigne["nature"],
  message: r.message ? String(r.message) : null, statut: r.statut as SignalementLigne["statut"], creeLe: String(r.cree_le),
});
const COLS_SIG = "id, id_collaborateur, nature, message, statut, cree_le";

function creerDepotSignalement(): DepotSignalement {
  const f = creerDepotFeuille();
  return {
    personne: (id) => f.personne(id),
    async mes(id) {
      const { data, error } = await admin().from("signalements_temps").select(COLS_SIG).eq("id_collaborateur", id).order("cree_le", { ascending: false }).limit(20);
      if (error) throw erreurService(error, "signalements_temps");
      return (data ?? []).map(enSignalement);
    },
    async creer(a) {
      const { data, error } = await admin().rpc("st_creer", { p_collab: a.id, p_nature: a.nature, p_message: a.message });
      if (error || !data || typeof data !== "object") throw erreurService(error, "rpc st_creer");
      const r = data as { ok?: boolean; code?: string };
      return { ok: r.ok === true, code: r.code };
    },
    async signalement(id) {
      const { data, error } = await admin().from("signalements_temps").select(COLS_SIG).eq("id", id).maybeSingle();
      if (error) throw erreurService(error, "signalements_temps");
      return data ? enSignalement(data) : null;
    },
    async recus(idManager) {
      let q = admin().from("collaborateurs").select("id_collaborateur, prenom, nom");
      q = idManager === null ? q.is("id_manager", null) : q.eq("id_manager", idManager);
      const { data: equipe, error: e1 } = await q.limit(500);
      if (e1) throw erreurService(e1, "equipe signalements");
      const ids = (equipe ?? []).map((x) => x.id_collaborateur);
      if (!ids.length) return [];
      const { data, error } = await admin().from("signalements_temps").select(COLS_SIG).in("id_collaborateur", ids).order("cree_le", { ascending: false }).limit(100);
      if (error) throw erreurService(error, "signalements_temps");
      const noms = new Map((equipe ?? []).map((x) => [x.id_collaborateur, x] as const));
      return (data ?? []).map((r) => ({ ...enSignalement(r), prenom: String(noms.get(r.id_collaborateur)?.prenom ?? ""), nom: String(noms.get(r.id_collaborateur)?.nom ?? "") }));
    },
    async prendreEnCompte(a) {
      const { data, error } = await admin().rpc("st_prendre_en_compte", { p_id: a.id, p_auteur: a.auteur });
      if (error || !data || typeof data !== "object") throw erreurService(error, "rpc st_prendre_en_compte");
      const r = data as { ok?: boolean; code?: string };
      return { ok: r.ok === true, code: r.code };
    },
  };
}

export async function contexteSignalement(): Promise<{ etat: "actif"; ctx: ContexteSignalement } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" }> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c.etat === "erreur" ? { etat: "erreur" } : { etat: c.etat };
  return { etat: "actif", ctx: { moi: c.ctx.moi, vue: c.ctx.vue, dateRef: c.ctx.dateRef, depot: creerDepotSignalement() } };
}

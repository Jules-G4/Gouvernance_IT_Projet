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

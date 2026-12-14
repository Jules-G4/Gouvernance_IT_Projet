/**
 * Branchement des services d'absences (services.ts) sur Supabase et sur la session. SERVEUR UNIQUEMENT.
 *
 * D-049 : la clé « service_role » n'est utilisée qu'après les contrôles faits par les services (session valide,
 * rôle et statut actif relus en base, vue revalidée, droit sur la demande recalculé). Toute écriture passe par une
 * fonction de base qui change statut, solde et trace EN UNE SEULE opération (PA-07). La RLS interdit déjà toute écriture
 * directe d'un utilisateur connecté et toute lecture des demandes d'autrui par un manager (PA-06).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { etatVue } from "@/lib/collaborateurs/services";
import { dateDuJourParis } from "@/lib/import/outils";
import { lireSession } from "@/lib/session";
import { adminServeur } from "@/lib/supabase/admin";
import type { TypeAbsence } from "./regles";
import type { DelegationAbs, PersonneAbs } from "./valideur";
import type { ContexteAbs, DemandeLigne, DepotAbsences, Identite, LigneJournal, ResultatRpc } from "./services";
import { erreurService } from "@/lib/erreurs-base";

/** Espace de fichiers privé des arrêts maladie (migration 20261201000014) : jamais public, accès par le serveur seulement. */
const BUCKET_ARRETS = "arrets-maladie";
const PLAFOND = 5000;

function admin(): SupabaseClient {
  const a = adminServeur();
  if (!a) throw new Error("Clé de service absente");
  return a;
}

const COLONNES =
  "id, id_collaborateur, type_absence, date_debut, date_fin, debut_apres_midi, fin_a_midi, statut, duree, duree_decomptee, commentaire, indisponibilite, " +
  "motif_refus, commentaire_refus, motif_annulation, annulation_origine, decide_par, decide_pour_compte_de, decide_le, cree_le, envoyee_le, valideurs_connus, accord_manager_le";

interface LigneBase {
  id: string; id_collaborateur: number; type_absence: DemandeLigne["type"]; date_debut: string; date_fin: string;
  debut_apres_midi: boolean; fin_a_midi: boolean; statut: DemandeLigne["statut"]; duree: number | null; duree_decomptee: number | null;
  commentaire: string | null; indisponibilite: boolean; motif_refus: string | null; commentaire_refus: string | null;
  motif_annulation: string | null; annulation_origine: DemandeLigne["annulationOrigine"]; decide_par: number | null;
  decide_pour_compte_de: number | null; decide_le: string | null; cree_le: string; envoyee_le: string | null; valideurs_connus: number[] | null; accord_manager_le: string | null;
}

const enDemande = (r: LigneBase): DemandeLigne => ({
  id: r.id, idCollaborateur: r.id_collaborateur, type: r.type_absence, debut: r.date_debut, fin: r.date_fin,
  debutApresMidi: r.debut_apres_midi, finAMidi: r.fin_a_midi, statut: r.statut,
  duree: r.duree === null ? null : Number(r.duree), dureeDecomptee: r.duree_decomptee === null ? null : Number(r.duree_decomptee),
  commentaire: r.commentaire, indisponibilite: r.indisponibilite, motifRefus: r.motif_refus, commentaireRefus: r.commentaire_refus,
  motifAnnulation: r.motif_annulation, annulationOrigine: r.annulation_origine, decidePar: r.decide_par,
  decidePourCompteDe: r.decide_pour_compte_de, decideLe: r.decide_le, creeLe: r.cree_le, envoyeeLe: r.envoyee_le,
  valideursConnus: r.valideurs_connus ?? [],
  accordManagerLe: r.accord_manager_le ?? null,
});

const rpc = async (nom: string, args: Record<string, unknown>): Promise<ResultatRpc> => {
  const { data, error } = await admin().rpc(nom, args);
  if (error || !data || typeof data !== "object") throw erreurService(error, `rpc ${nom}`);
  return data as ResultatRpc;
};

function creerDepot(): DepotAbsences {
  return {
    async personnes() {
      const { data, error } = await admin()
        .from("collaborateurs")
        .select("id_collaborateur, id_manager, profil_acces, date_embauche, date_fin_contrat, code_service, type_contrat")
        .limit(PLAFOND);
      if (error) throw erreurService(error, "personnes");
      return (data ?? []).map((r): PersonneAbs => ({
        id: r.id_collaborateur, idManager: r.id_manager, profil: r.profil_acces, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat,
        codeService: r.code_service, typeContrat: r.type_contrat,
      }));
    },
    async identites(ids) {
      if (!ids.length) return [];
      const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom, intitule_poste").in("id_collaborateur", ids);
      if (error) throw erreurService(error, "identites");
      return (data ?? []).map((r): Identite => ({ id: r.id_collaborateur, nom: r.nom, prenom: r.prenom, poste: r.intitule_poste }));
    },
    async soldes(id) {
      const { data, error } = await admin().from("collaborateurs").select("solde_cp, solde_rtt, solde_cp_n1").eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "soldes");
      return { cpN1: Number(data?.solde_cp_n1 ?? 0), cp: data?.solde_cp === null || data?.solde_cp === undefined ? null : Number(data.solde_cp), rtt: data?.solde_rtt === null || data?.solde_rtt === undefined ? null : Number(data.solde_rtt) };
    },
    async soldesDe(ids) {
      const res = new Map<number, { cp: number | null; rtt: number | null }>();
      if (!ids.length) return res;
      const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, solde_cp, solde_rtt").in("id_collaborateur", ids).limit(PLAFOND);
      if (error) throw erreurService(error, "soldesDe");
      for (const r of data ?? []) res.set(r.id_collaborateur, { cp: r.solde_cp === null ? null : Number(r.solde_cp), rtt: r.solde_rtt === null ? null : Number(r.solde_rtt) });
      return res;
    },
    async demandesDe(id) {
      const { data, error } = await admin().from("demandes_absence").select(COLONNES).eq("id_collaborateur", id).limit(PLAFOND);
      if (error) throw erreurService(error, "demandesDe");
      return ((data ?? []) as unknown as LigneBase[]).map(enDemande);
    },
    async demande(id) {
      const { data, error } = await admin().from("demandes_absence").select(COLONNES).eq("id", id).maybeSingle();
      if (error) throw erreurService(error, "demande");
      return data ? enDemande(data as unknown as LigneBase) : null;
    },
    async demandesEnAttente() {
      const { data, error } = await admin().from("demandes_absence").select(COLONNES).eq("statut", "en_attente").limit(PLAFOND);
      if (error) throw erreurService(error, "enAttente");
      return ((data ?? []) as unknown as LigneBase[]).map(enDemande);
    },
    async valideesDans(ids, du, au) {
      let q = admin().from("demandes_absence").select(COLONNES).eq("statut", "validee").lte("date_debut", au).gte("date_fin", du);
      if (ids !== null) q = q.in("id_collaborateur", ids);
      const { data, error } = await q.limit(PLAFOND);
      if (error) throw erreurService(error, "validees");
      return ((data ?? []) as unknown as LigneBase[]).map(enDemande);
    },
    async demandesPourExport({ finApres, ids, statuts }) {
      const sures = statuts.filter((x) => x !== "brouillon"); // jamais un brouillon, quoi qu'on demande
      let q = admin().from("demandes_absence").select(COLONNES).in("statut", sures).gte("date_fin", finApres);
      if (ids !== null) q = q.in("id_collaborateur", ids);
      const { data, error } = await q.limit(PLAFOND + 1);
      if (error) throw erreurService(error, "demandesPourExport");
      return ((data ?? []) as unknown as LigneBase[]).map(enDemande);
    },
    async decisionsDe(auteur) {
      const { data, error } = await admin().from("demandes_absence").select(COLONNES).or(`decide_par.eq.${Number(auteur)},decide_pour_compte_de.eq.${Number(auteur)}`).limit(PLAFOND); // le désigné retrouve aussi ce que son délégataire a traité pour son compte (ANO-A-02)
      if (error) throw erreurService(error, "decisions");
      return ((data ?? []) as unknown as LigneBase[]).map(enDemande);
    },
    async delegations() {
      const { data, error } = await admin().from("delegations_absences").select("id, id_delegant, id_delegataire, date_debut, date_fin, revoquee_le").limit(PLAFOND);
      if (error) throw erreurService(error, "delegations");
      return (data ?? []).map((r): DelegationAbs => ({
        id: r.id, idDelegant: r.id_delegant, idDelegataire: r.id_delegataire, dateDebut: r.date_debut, dateFin: r.date_fin, revoqueeLe: r.revoquee_le,
      }));
    },
    async journalDe(id) {
      const { data, error } = await admin()
        .from("journal_absences")
        .select("id, cree_le, evenement, auteur_libelle, ancien_statut, nouveau_statut, duree, duree_decomptee, solde_type, solde_avant, solde_apres, motif, pour_compte_de, delegation_id, detail")
        .eq("demande_id", id)
        .order("id", { ascending: true })
        .limit(500);
      if (error) throw erreurService(error, "journal");
      return (data ?? []).map((r): LigneJournal => ({
        id: r.id, creeLe: r.cree_le, evenement: r.evenement, auteurLibelle: r.auteur_libelle, ancienStatut: r.ancien_statut, nouveauStatut: r.nouveau_statut,
        duree: r.duree === null ? null : Number(r.duree), dureeDecomptee: r.duree_decomptee === null ? null : Number(r.duree_decomptee),
        soldeType: r.solde_type, soldeAvant: r.solde_avant === null ? null : Number(r.solde_avant), soldeApres: r.solde_apres === null ? null : Number(r.solde_apres),
        motif: r.motif, pourCompteDe: r.pour_compte_de, delegationId: r.delegation_id, detail: r.detail,
      }));
    },
    async arretDe(idDemande) {
      const { data, error } = await admin().from("demandes_absence").select("arret_prolongation, arret_date_effet, arret_sortie_autorisee").eq("id", idDemande).maybeSingle();
      if (error) throw erreurService(error, "arret");
      if (!data || (data.arret_prolongation === null && data.arret_date_effet === null && data.arret_sortie_autorisee === null)) return null;
      return { prolongation: data.arret_prolongation, dateEffet: data.arret_date_effet ?? "", sortieAutorisee: data.arret_sortie_autorisee };
    },
    async arretFichierDe(idDemande) {
      const { data, error } = await admin().from("demandes_absence").select("arret_fichier, arret_fichier_nom, arret_depose_le, arret_verifie_le").eq("id", idDemande).maybeSingle();
      if (error) throw erreurService(error, "arret_fichier");
      return data && data.arret_fichier ? { nom: data.arret_fichier_nom, deposeLe: data.arret_depose_le, verifieLe: data.arret_verifie_le } : null;
    },
    async deposerArret({ idDemande, nom, octets, mime }) {
      const a = admin();
      const ancien = await a.from("demandes_absence").select("arret_fichier").eq("id", idDemande).maybeSingle();
      if (ancien.error) throw erreurService(ancien.error, "arret_fichier");
      const ext = mime === "application/pdf" ? "pdf" : mime === "image/png" ? "png" : "jpg";
      const chemin = `${idDemande}/${crypto.randomUUID()}.${ext}`; // nom aléatoire : le nom d'origine ne sert qu'à l'affichage
      const up = await a.storage.from(BUCKET_ARRETS).upload(chemin, octets, { contentType: mime, upsert: false });
      if (up.error) throw erreurService(up.error, "arret_stockage");
      const maj = await a.from("demandes_absence")
        .update({ arret_fichier: chemin, arret_fichier_nom: nom.replace(/[\\/]/g, "_").slice(0, 100), arret_depose_le: new Date().toISOString(), arret_verifie_le: null, arret_verifie_par: null })
        .eq("id", idDemande).eq("type_absence", "Maladie").select("id");
      if (maj.error || !maj.data?.length) { await a.storage.from(BUCKET_ARRETS).remove([chemin]); return false; } // pas de fichier orphelin
      const vieux = ancien.data?.arret_fichier;
      if (vieux) await a.storage.from(BUCKET_ARRETS).remove([vieux]); // l'ancien fichier est supprimé
      return true;
    },
    async adresseArret(idDemande) {
      const a = admin();
      const { data, error } = await a.from("demandes_absence").select("arret_fichier").eq("id", idDemande).maybeSingle();
      if (error) throw erreurService(error, "arret_fichier");
      if (!data?.arret_fichier) return null;
      const s = await a.storage.from(BUCKET_ARRETS).createSignedUrl(data.arret_fichier, 60);
      return s.error || !s.data ? null : s.data.signedUrl;
    },
    async verifierArret(idDemande, idRh) {
      const { data, error } = await admin().from("demandes_absence")
        .update({ arret_verifie_le: new Date().toISOString(), arret_verifie_par: idRh }).eq("id", idDemande).eq("type_absence", "Maladie").select("id");
      return !error && (data?.length ?? 0) > 0;
    },
    async periodesPaternite() {
      const { data, error } = await admin().from("demandes_absence").select("id, id_collaborateur, type_absence, date_debut, date_fin")
        .in("type_absence", ["PATERNITE", "NAISSANCE_ADOPTION"]).in("statut", ["en_attente", "validee"]).limit(PLAFOND);
      if (error) throw erreurService(error, "periodes_paternite");
      return (data ?? []).map((r) => ({ id: r.id as string, idCollaborateur: r.id_collaborateur as number, type: r.type_absence as TypeAbsence, debut: r.date_debut as string, fin: r.date_fin as string }));
    },
    async arretsMaladie() {
      const { data, error } = await admin().from("demandes_absence").select("id, id_collaborateur, date_debut, date_fin")
        .eq("type_absence", "Maladie").in("statut", ["en_attente", "validee"]).limit(PLAFOND);
      if (error) throw erreurService(error, "arrets_maladie");
      return (data ?? []).map((r) => ({ id: r.id as string, idCollaborateur: r.id_collaborateur as number, debut: r.date_debut as string, fin: r.date_fin as string }));
    },
    async arretsNonVerifies() {
      const { data, error } = await admin().from("demandes_absence").select("id, id_collaborateur, envoyee_le")
        .eq("type_absence", "Maladie").in("statut", ["en_attente", "validee"]).is("arret_verifie_le", null).limit(PLAFOND);
      if (error) throw erreurService(error, "arrets_non_verifies");
      return (data ?? []).map((r) => ({ id: r.id as string, idCollaborateur: r.id_collaborateur as number, envoyeeLe: (r.envoyee_le as string | null) ?? null }));
    },
    async enregistrerBrouillon(idCollaborateur, e, idBrouillon) {
      const valeurs = {
        type_absence: e.type, date_debut: e.debut, date_fin: e.fin, debut_apres_midi: e.debutApresMidi, fin_a_midi: e.finAMidi,
        commentaire: e.commentaire, duree: null as number | null,
        arret_prolongation: e.arret?.prolongation ?? null, arret_date_effet: e.arret?.dateEffet ? e.arret.dateEffet : null, arret_sortie_autorisee: e.arret?.sortieAutorisee ?? null,
      };
      if (idBrouillon) {
        const { data, error } = await admin()
          .from("demandes_absence").update(valeurs).eq("id", idBrouillon).eq("id_collaborateur", idCollaborateur).eq("statut", "brouillon").select("id").maybeSingle();
        if (error || !data) return { ok: false };
        return { ok: true, id: data.id };
      }
      const { data, error } = await admin().from("demandes_absence").insert({ ...valeurs, id_collaborateur: idCollaborateur, statut: "brouillon" }).select("id").single();
      if (error || !data) return { ok: false };
      return { ok: true, id: data.id };
    },
    async supprimerBrouillon(idCollaborateur, id) {
      const { data, error } = await admin().from("demandes_absence").delete().eq("id", id).eq("id_collaborateur", idCollaborateur).eq("statut", "brouillon").select("id");
      return !error && (data?.length ?? 0) > 0;
    },
    async envoyer(a) {
      const r = await rpc("envoyer_absence", {
        p_collab: a.idCollaborateur, p_auteur_libelle: a.auteurLibelle, p_type: a.entree.type, p_debut: a.entree.debut, p_fin: a.entree.fin,
        p_debut_pm: a.entree.debutApresMidi, p_fin_midi: a.entree.finAMidi, p_commentaire: a.entree.commentaire, p_duree: a.duree,
        p_statut: a.statut, p_brouillon: a.idBrouillon,
      });
      if (r.ok && a.valideurs.length) {
        // mémoire des valideurs de départ (RG-GTA-81) : sans conséquence si elle échoue
        await admin().from("demandes_absence").update({ valideurs_connus: a.valideurs }).eq("id", String(r.id));
      }
      if (r.ok && a.entree.arret) {
        // RG-GTA-165 : champs de l'arrêt (le contrôle d'obligation est fait par le service avant l'appel)
        await admin().from("demandes_absence").update({
          arret_prolongation: a.entree.arret.prolongation, arret_date_effet: a.entree.arret.dateEffet || null, arret_sortie_autorisee: a.entree.arret.sortieAutorisee,
        }).eq("id", String(r.id));
      }
      return r;
    },
    regulariser: (a) =>
      rpc("regulariser_absence", {
        p_collab: a.idCollaborateur, p_auteur: a.auteur, p_auteur_libelle: a.auteurLibelle, p_type: a.type, p_debut: a.debut, p_fin: a.fin,
        p_debut_pm: a.debutApresMidi, p_fin_midi: a.finAMidi, p_duree: a.duree, p_motif: a.motif,
      }),
    accorderTeletravail: (a) =>
      rpc("accorder_teletravail", { p_id: a.id, p_auteur: a.auteur, p_auteur_libelle: a.auteurLibelle, p_pour_compte: a.pourCompte, p_delegation: a.delegation }),
    decider: (a) =>
      rpc("decider_absence", {
        p_id: a.id, p_auteur: a.auteur, p_auteur_libelle: a.auteurLibelle, p_action: a.action, p_duree: a.duree, p_motif: a.motif,
        p_commentaire: a.commentaire, p_pour_compte: a.pourCompte, p_delegation: a.delegation,
      }),
    annuler: (a) => rpc("annuler_absence", { p_id: a.id, p_auteur: a.auteur, p_auteur_libelle: a.auteurLibelle, p_origine: a.origine, p_motif: a.motif }),
    creerDelegation: (a) =>
      rpc("creer_delegation", { p_delegant: a.delegant, p_delegataire: a.delegataire, p_debut: a.debut, p_fin: a.fin, p_auteur_libelle: a.auteurLibelle }),
    revoquerDelegation: (a) => rpc("revoquer_delegation", { p_id: a.id, p_auteur: a.auteur, p_auteur_libelle: a.auteurLibelle }),
    async enregistrerRegularisationRh(a) {
      const { data, error } = await admin().from("regularisations_rh").insert({
        id_collaborateur: a.idCollaborateur, code: a.code, date_effet: a.dateEffet, valeur: a.valeur, unite: a.unite, motif: a.motif, auteur_id: a.auteur, auteur_libelle: a.auteurLibelle,
      }).select("id").single();
      if (error || !data) throw erreurService(error, "regularisations_rh");
      return { id: String(data.id) };
    },
    async regularisationsRh(limite) {
      const { data, error } = await admin().from("regularisations_rh").select("id, id_collaborateur, code, date_effet, valeur, unite, motif, auteur_libelle, cree_le").order("cree_le", { ascending: false }).limit(limite);
      if (error) throw erreurService(error, "regularisations_rh");
      return (data ?? []).map((r) => ({ id: String(r.id), idCollaborateur: Number(r.id_collaborateur), code: String(r.code), dateEffet: String(r.date_effet), valeur: r.valeur === null ? null : Number(r.valeur), unite: String(r.unite), motif: String(r.motif), auteurLibelle: String(r.auteur_libelle), creeLe: String(r.cree_le) }));
    },
    async tracer(auteur, auteurLibelle, idDemande, raison) {
      // Une trace manquée ne doit jamais bloquer ni faire échouer le refus (aucun texte libre n'y est écrit)
      try {
        await admin().rpc("tracer_tentative_absence", { p_auteur: auteur, p_auteur_libelle: auteurLibelle, p_demande: idDemande, p_raison: raison });
      } catch {
        /* sans effet */
      }
    },
  };
}

export type ContexteAbsServeur = { etat: "actif"; ctx: ContexteAbs } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" };

/**
 * Contexte d'une demande : personne connectée ACTIVE (rôle relu en base), vue active relue côté serveur, date du jour à Paris.
 * Le navigateur n'envoie aucune de ces informations.
 */
/** D-389 : mémorisé pour la durée d'une requête (une page appelle ce contexte depuis plusieurs composants serveur : une seule lecture de session, de rôle et de vue). */
export const contexteAbsences = cache(async function contexteAbsences(): Promise<ContexteAbsServeur> {
  try {
    const s = await lireSession();
    if (s.etat !== "actif") return { etat: s.etat };
    const base = await contexteServeur();
    if (base.etat !== "actif") return { etat: base.etat };
    const v = await etatVue(base.ctx);
    return {
      etat: "actif",
      ctx: {
        moi: { id: s.moi.id, profil: s.moi.role, prenom: s.moi.prenom, nom: s.moi.nom },
        vue: v.vue,
        dateRef: dateDuJourParis(),
        depot: creerDepot(),
      },
    };
  } catch {
    return { etat: "erreur" };
  }
});

/**
 * Branchement du bloc « Temps de travail » sur Supabase et sur la session (RG-GTA-203 à 207). SERVEUR UNIQUEMENT.
 * La clé de service n'est utilisée qu'après les contrôles de services.ts. L'écriture passe par la fonction SQL enregistrer_temps_travail.
 */
import { feuillesAValider } from "./feuille-services";
import { signalementsRecus } from "./signalements";
import type { SupabaseClient } from "@supabase/supabase-js";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { managerDirectActif, managerInactif, type PersonneAbs } from "@/lib/absences/valideur";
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

/** RG-GTA-225 : toutes les personnes avec leur manager de la fiche ; sert à déterminer le destinataire effectif (manager actif, sinon RH). */
async function chargerStructure(): Promise<Map<number, PersonneAbs & { prenom: string; nom: string }>> {
  const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, id_manager, profil_acces, date_embauche, date_fin_contrat, code_service, type_contrat, prenom, nom").limit(1000);
  if (error) throw erreurService(error, "structure");
  return new Map((data ?? []).map((r) => [r.id_collaborateur, {
    id: r.id_collaborateur, idManager: r.id_manager, profil: r.profil_acces, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat,
    codeService: r.code_service, typeContrat: r.type_contrat, prenom: String(r.prenom ?? ""), nom: String(r.nom ?? ""),
  }]));
}
const aujourdhuiIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }) as DateIso;
/** Destinataire effectif d'une personne : son manager s'il peut décider ce jour, sinon null (= RH). */
const destinataire = (m: Map<number, PersonneAbs>, id: number) => { const p = m.get(id); return p ? managerDirectActif(p, m, aujourdhuiIso()) : null; };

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
      const m = await chargerStructure();
      const x = m.get(id);
      const dest = destinataire(m, id);
      const d = dest !== null ? m.get(dest) : undefined;
      const inactif = x ? managerInactif(x, m, aujourdhuiIso()) : false;
      return { ...p, idManager: dest, prenom: x?.prenom ?? "", nom: x?.nom ?? "", destinataire: d ? `${d.prenom} ${d.nom}` : `le service RH${inactif ? " (ton manager n'est plus actif)" : ""}` };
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
      const m = await chargerStructure();
      const ids = [...m.values()].filter((x) => destinataire(m, x.id) === idManager).map((x) => x.id);
      if (!ids.length) return [];
      const { data, error } = await admin().from("feuilles_temps").select(COLS_FEUILLE).eq("statut", "envoyee").in("id_collaborateur", ids).order("semaine", { ascending: true }).limit(200);
      if (error) throw erreurService(error, "feuilles_temps");
      return (data ?? []).map((r) => ({ ...enFeuille(r), prenom: m.get(r.id_collaborateur)?.prenom ?? "", nom: m.get(r.id_collaborateur)?.nom ?? "", managerInactif: managerInactif(m.get(r.id_collaborateur)!, m, aujourdhuiIso()) }));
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
      const m = await chargerStructure();
      const equipe = [...m.values()].filter((x) => destinataire(m, x.id) === idManager);
      const ids = equipe.map((x) => x.id);
      if (!ids.length) return [];
      const { data, error } = await admin().from("signalements_temps").select(COLS_SIG).in("id_collaborateur", ids).order("cree_le", { ascending: false }).limit(100);
      if (error) throw erreurService(error, "signalements_temps");
      return (data ?? []).map((r) => ({ ...enSignalement(r), prenom: m.get(r.id_collaborateur)?.prenom ?? "", nom: m.get(r.id_collaborateur)?.nom ?? "", managerInactif: managerInactif(m.get(r.id_collaborateur)!, m, aujourdhuiIso()) }));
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

// ---------------------------------------------------------------------------
// « L'équipe » du RH (RG-GTA-222)
// ---------------------------------------------------------------------------
import type { ContexteEquipe, DepotEquipe } from "./equipe";

function creerDepotEquipe(): DepotEquipe {
  return {
    async personnes() {
      const { data, error } = await admin().from("collaborateurs")
        .select("id_collaborateur, prenom, nom, intitule_poste, niveau_classification, taux_temps_travail, solde_cp, solde_rtt, date_fin_contrat").limit(1000);
      if (error) throw erreurService(error, "equipe");
      const auj = new Date().toISOString().slice(0, 10);
      return (data ?? []).filter((r) => !r.date_fin_contrat || String(r.date_fin_contrat) >= auj).map((r) => ({
        id: r.id_collaborateur, prenom: String(r.prenom ?? ""), nom: String(r.nom ?? ""), poste: String(r.intitule_poste ?? ""),
        niveauClassification: r.niveau_classification ?? null, taux: Number(r.taux_temps_travail ?? 1), actif: true,
        soldeCp: r.solde_cp === null || r.solde_cp === undefined ? null : Number(r.solde_cp),
        soldeRtt: r.solde_rtt === null || r.solde_rtt === undefined ? null : Number(r.solde_rtt),
      }));
    },
    async historiques() {
      const { data, error } = await admin().from("temps_travail")
        .select("id, id_collaborateur, regime, date_effet, heures_hebdo, plages, cycle, jours_forfait, accord_collectif, convention_individuelle, rtt_credites, auteur_libelle, cree_le").limit(5000);
      if (error) throw erreurService(error, "temps_travail equipe");
      const m = new Map<number, LigneTT[]>();
      for (const r of data ?? []) {
        const l: LigneTT = {
          id: String(r.id), regime: r.regime, dateEffet: String(r.date_effet), heuresHebdo: r.heures_hebdo === null ? null : Number(r.heures_hebdo), plages: r.plages ?? null,
          cycle: r.cycle ?? null, joursForfait: r.jours_forfait ?? null, accordCollectif: Boolean(r.accord_collectif), conventionIndividuelle: Boolean(r.convention_individuelle),
          rttCredites: Number(r.rtt_credites ?? 0), auteurLibelle: String(r.auteur_libelle), creeLe: String(r.cree_le),
        };
        m.set(r.id_collaborateur, [...(m.get(r.id_collaborateur) ?? []), l]);
      }
      for (const [k, v] of m) m.set(k, v.sort((a, b) => (a.dateEffet === b.dateEffet ? (a.creeLe < b.creeLe ? 1 : -1) : a.dateEffet < b.dateEffet ? 1 : -1)));
      return m;
    },
    async prochainesAbsences(depuis) {
      const { data, error } = await admin().from("demandes_absence").select("id_collaborateur, date_debut, date_fin")
        .eq("statut", "validee").neq("type_absence", "TELETRAVAIL").gte("date_fin", depuis).order("date_debut", { ascending: true }).limit(5000);
      if (error) throw erreurService(error, "prochaines absences");
      const m = new Map<number, DateIso>();
      for (const r of data ?? []) {
        const d = (String(r.date_debut) < depuis ? depuis : String(r.date_debut)) as DateIso;
        if (!m.has(r.id_collaborateur) || d < m.get(r.id_collaborateur)!) m.set(r.id_collaborateur, d);
      }
      return m;
    },
  };
}

export async function contexteEquipe(): Promise<{ etat: "actif"; ctx: ContexteEquipe } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" }> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c.etat === "erreur" ? { etat: "erreur" } : { etat: c.etat };
  return { etat: "actif", ctx: { moi: c.ctx.moi, vue: c.ctx.vue, dateRef: c.ctx.dateRef, depot: creerDepotEquipe() } };
}

// ---------------------------------------------------------------------------
// Compteur N+1 (RG-GTA-226)
// ---------------------------------------------------------------------------
import type { ContexteN1, DepotN1 } from "./n1";

function creerDepotN1(): DepotN1 {
  return {
    async actif(id) {
      const { data, error } = await admin().from("collaborateurs").select("date_fin_contrat").eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "actif n1");
      return Boolean(data) && (!data!.date_fin_contrat || String(data!.date_fin_contrat) >= aujourdhuiIso());
    },
    async lire(id) {
      const { data, error } = await admin().from("collaborateurs").select("solde_cp_n1").eq("id_collaborateur", id).maybeSingle();
      if (error) throw erreurService(error, "n1");
      return data ? Number(data.solde_cp_n1 ?? 0) : null;
    },
    async regler(a) {
      const { data, error } = await admin().rpc("regler_solde_n1", { p_collab: a.id, p_valeur: a.valeur, p_auteur: a.auteur, p_libelle: a.auteurLibelle, p_motif: a.motif });
      if (error || !data || typeof data !== "object") throw erreurService(error, "rpc regler_solde_n1");
      const r = data as { ok?: boolean; code?: string };
      return { ok: r.ok === true, code: r.code };
    },
  };
}

export async function contexteN1(): Promise<{ etat: "actif"; ctx: ContexteN1 } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" }> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c.etat === "erreur" ? { etat: "erreur" } : { etat: c.etat };
  return { etat: "actif", ctx: { moi: c.ctx.moi, vue: c.ctx.vue, dateRef: c.ctx.dateRef, depot: creerDepotN1() } };
}


/**
 * RG-GTA-244 : une absence validée (hors télétravail) qui tombe sur un jour déjà déclaré d'une feuille envoyée ou validée renvoie cette feuille
 * « à corriger » avec un motif lisible : la personne la reçoit sur sa feuille et dans « Mes absences ». Serveur seulement ; ne lève jamais d'erreur
 * (la décision sur l'absence est déjà prise). Retourne le nombre de feuilles rouvertes.
 */
export async function rouvrirFeuillesPourDemande(idDemande: string): Promise<number> {
  try {
    const { data } = await admin().from("demandes_absence").select("id_collaborateur, date_debut, date_fin, statut, type_absence").eq("id", idDemande).maybeSingle();
    if (!data || data.statut !== "validee" || data.type_absence === "TELETRAVAIL") return 0;
    const fr = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
    const motif = `Une absence validée (${fr(String(data.date_debut))} au ${fr(String(data.date_fin))}) change ta feuille : vérifie-la et renvoie-la.`;
    const { data: n } = await admin().rpc("ft_rouvrir_pour_absence", { p_collab: data.id_collaborateur, p_debut: data.date_debut, p_fin: data.date_fin, p_motif: motif });
    return typeof n === "number" ? n : 0;
  } catch {
    return 0;
  }
}

/** RG-GTA-260 : mes feuilles validées récemment ou à corriger, pour la cloche (ne lève jamais). */
export async function mesFeuillesPourCloche(idCollaborateur: number): Promise<{ id: string; semaine: string; statut: "validee" | "a_corriger"; decideLe: string | null; motif: string | null }[]> {
  try {
    const { data } = await admin().from("feuilles_temps").select("id, semaine, statut, decide_le, motif").eq("id_collaborateur", idCollaborateur).in("statut", ["validee", "a_corriger"]).order("semaine", { ascending: false }).limit(6);
    return (data ?? []).map((r) => ({ id: String(r.id), semaine: String(r.semaine), statut: r.statut as "validee" | "a_corriger", decideLe: r.decide_le ? String(r.decide_le) : null, motif: r.motif ? String(r.motif) : null }));
  } catch {
    return [];
  }
}

/** RG-GTA-244 : semaines de MES feuilles « à corriger » (3 au plus), pour le bandeau de « Mes absences ». */
export async function mesFeuillesACorriger(idCollaborateur: number): Promise<string[]> {
  try {
    const { data } = await admin().from("feuilles_temps").select("semaine").eq("id_collaborateur", idCollaborateur).eq("statut", "a_corriger").order("semaine", { ascending: false }).limit(3);
    return (data ?? []).map((r) => String(r.semaine));
  } catch {
    return [];
  }
}


/**
 * RG-GTA-250 : un seul compteur « À traiter » (menu, onglet, accueil) = demandes + arrêts à vérifier + feuilles + signalements.
 * Renvoie le nombre de feuilles à valider et de signalements nouveaux de la personne connectée (0 si ni manager ni RH). Ne lève jamais d'erreur.
 */
export async function compterFeuillesEtSignalements(): Promise<number> {
  try {
    const [cf, cs] = await Promise.all([contexteFeuille(), contexteSignalement()]);
    const [f, g] = await Promise.all([
      cf.etat === "actif" ? feuillesAValider(cf.ctx).catch(() => null) : null,
      cs.etat === "actif" ? signalementsRecus(cs.ctx).catch(() => null) : null,
    ]);
    return (f && f.statut === "ok" ? f.feuilles.length : 0) + (g && g.statut === "ok" ? g.lignes.filter((l) => l.statut === "nouveau").length : 0);
  } catch {
    return 0;
  }
}

/**
 * Onboarding (RG-REC-28 à 34, 42 à 48). Droit PAR OFFRE relu depuis la fiche d'onboarding (onboarding → candidature → offre) AVANT toute lecture.
 * Création du collaborateur (D-071) : RH_ADMIN ACTIF en vue RH uniquement, revérifié en base AVANT d'utiliser la clé de service (D-049) ;
 * 1015 (freelance) exclu (QRB-13). Le profil est toujours COLLABORATEUR ; identifiant, manager, contrat, service, date d'embauche viennent du serveur.
 */
import { lireSuiviIntegration, type SuiviIntegrationVue } from "./suivi-integration";
import { salaireDepuisGrilles } from "./negociation-salaire";
import { vigilanceIntegration } from "./vigilance-regles";
import { randomBytes } from "node:crypto";
import { DOMAINE_EMAIL_AUTO, genererEmailAuto, racineEmailAuto } from "./creation";
import { estDateIso } from "@/lib/absences/calendrier";
import { estActifLe } from "@/lib/absences/valideur";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";
import type { PiecesCockpit, TacheCockpit } from "./onboarding-cockpit-regles";
import { compteurPieces, piecesObligatoires, type StatutPiece, type TypeJustificatif } from "./arrivee-regles";
import { bloqueePar as dependance, echeanceTache, etatEcheance, PHASE_TACHE, tachesEnRetard, type EtatEcheance, type PhaseOnboarding } from "./onboarding-echeances";
import { admin, droitSurOffre, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { controlerCreation, lireSaisieCreation } from "./creation";
import {
  accesCandidats, avancement, categorieDuNiveau, nomFichierOnboarding, nomMajuscules, periodeEssai, TACHES, tacheSixApplicable, type PeriodeEssai,
} from "./regles";

export const ID_FREELANCE_RH = 1015;

export interface TacheVue { numero: number; libelle: string; cochee: boolean; quand: string | null; par: string | null; responsable: string; etat: "normal" | "a_venir" | "sans_objet"; peutBasculer: boolean;
  /** RG-REC-121 (D-283) : phase et échéance calculées depuis l'arrivée. */ phase: PhaseOnboarding; echeance: string | null; etatEcheance: EtatEcheance;
  /** D-681 : dépendance (ex. « contrat signé à valider par le RH »), null si aucune. */ bloqueePar: string | null }
export interface OnboardingVue {
  id: string; nom: string; prenom: string; poste: string; service: string; contrat: string; niveau: string; categorie: string | null;
  manager: string | null; arrivee: string; integreLe: string;
  essai: PeriodeEssai; taches: TacheVue[]; avancement: { faites: number; total: number; pourcent: number };
  collaborateur: { cree: false; peutCreer: boolean } | { cree: true; id: number | null; le: string; par: string | null }
    /** Candidat interne (RG-INT-13) : aucune création ; identifiant et lien de fiche réservés au RH (NC-2) ; « À faire par le RH » (valeurs de l'offre) pour le RH seulement. */
    | { cree: false; interne: true; id: number | null; inactif: boolean; aFaire: { intitule: string; service: string; contrat: string; niveau: string; manager: string | null } | null };
  /** RH seulement, et seulement tant que c'est possible (RG-REC-28 pt 4). */ peutCorrigerArrivee: boolean;
  nomPdf: string; offreId: string; /** D-681 : date du jour (Paris) relue par le serveur, pour la frise. */ dateRef: string;
  /** D-291 (RG-REC-124) : suivi 30-60-90 (jalons, réponses au questionnaire) ; RH seulement (D-248). */ suivi: SuiviIntegrationVue;
}

export type Ligne = {
  ob: { id: string; candidature_id: string; date_arrivee: string; integre_le: string; niveau_retenu: string | null; id_collaborateur: number | null; collaborateur_cree_le: string | null; collaborateur_cree_par_libelle: string | null };
  carte: { id: string; nom: string; prenom: string; offre_id: string; source: string; collaborateur_id: number | null };
  offre: { id: string; intitule: string; code_service: string; type_contrat: string; niveau_classification: string; id_manager: number | null };
  acces: "rh" | "manager";
};

/** Charge la fiche ET contrôle le droit, dans cet ordre. null = refus neutre (tracé). */
export async function charger(ctx: CtxRec, onboardingId: unknown, action: string): Promise<Ligne | null> {
  if (!idOpaque(onboardingId)) { await tracerRefus(ctx, action, null, null); return null; }
  const a = admin();
  const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, integre_le, niveau_retenu, id_collaborateur, collaborateur_cree_le, collaborateur_cree_par_libelle").eq("id", onboardingId).maybeSingle();
  if (ob.error) throw new Error("onboarding");
  if (!ob.data) { await tracerRefus(ctx, action, null, null); return null; }
  const c = await a.from("candidatures").select("id, nom, prenom, offre_id, source, collaborateur_id").eq("id", ob.data.candidature_id).single();
  if (c.error || !c.data) throw new Error("carte");
  // Le droit (relu en base) et la lecture de l'offre sont indépendants : un seul aller-retour d'attente au lieu de deux. Le résultat n'est utilisé qu'après le droit.
  const [d, o] = await Promise.all([
    droitSurOffre(ctx, c.data.offre_id, action),
    a.from("offres_emploi").select("id, intitule, code_service, type_contrat, niveau_classification, id_manager").eq("id", c.data.offre_id).single(),
  ]);
  if (!d) return null;
  if (o.error || !o.data) throw new Error("offre");
  return { ob: ob.data, carte: c.data, offre: o.data, acces: d.acces };
}

const niveauEffectif = (l: Ligne) => l.ob.niveau_retenu ?? l.offre.niveau_classification;
const aujourdhuiAtteint = (arrivee: string, ref: string) => arrivee <= ref;

export async function ficheOnboarding(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; fiche: OnboardingVue } | Refus> {
  const l = await charger(ctx, onboardingId, "onboarding_page");
  if (!l) return refuse;
  const a = admin();
  const cat = categorieDuNiveau(niveauEffectif(l));
  const essai = periodeEssai(l.ob.date_arrivee, cat, l.offre.type_contrat);
  // Tâches et manager lus ensemble (indépendants l'un de l'autre)
  const [t, m, suivi, dos, cj] = await Promise.all([
    a.from("taches_onboarding").select("numero, cochee, coche_le, coche_par_libelle").eq("onboarding_id", l.ob.id).order("numero", { ascending: true }),
    l.offre.id_manager !== null ? a.from("collaborateurs").select("nom, prenom").eq("id_collaborateur", l.offre.id_manager).maybeSingle() : Promise.resolve(null),
    lireSuiviIntegration(l.ob.id, l.ob.date_arrivee, ctx.dateRef, { finEssai: essai.genre === "date" ? essai.fin : null, interne: l.carte.source === "Interne" }),
    a.from("onboardings").select("dossier_statut").eq("id", l.ob.id).maybeSingle(),
    a.from("onboarding_justificatifs").select("statut").eq("onboarding_id", l.ob.id).eq("type", "contrat").maybeSingle(),
  ]);
  if (t.error) throw new Error("taches");
  const dossierDep = { cree: l.ob.id_collaborateur !== null && !dos.error, dpaeFaite: !dos.error && dos.data?.dossier_statut === "dpae_faite", contrat: (cj.error || !cj.data ? "absent" : cj.data.statut) as "absent" | "deposee" | "validee" | "refusee" };
  let manager: string | null = null;
  if (m) {
    if (m.error) throw new Error("manager");
    manager = m.data ? `${m.data.prenom} ${m.data.nom}` : null;
  }
  const rh = l.acces === "rh";
  const taches: TacheVue[] = TACHES.map((def) => {
    const x = (t.data ?? []).find((y) => y.numero === def.numero);
    const sansObjet = def.numero === 6 && (!tacheSixApplicable(essai) || l.carte.source === "Interne"); // D-391 : mobilité interne = pas de période d'essai, donc pas de tâche « Fin de période d'essai »
    const aVenir = def.numero === 6 && essai.genre === "date" && ctx.dateRef < essai.fin && !x?.cochee;
    return {
      numero: def.numero, libelle: def.libelle, cochee: !!x?.cochee, quand: x?.coche_le ?? null, par: x?.coche_par_libelle ?? null,
      responsable: def.rh ? "Service RH" : "Manager",
      etat: sansObjet ? "sans_objet" : aVenir ? "a_venir" : "normal",
      peutBasculer: !sansObjet && !aVenir && (rh || !def.rh),
      phase: PHASE_TACHE[def.numero], echeance: sansObjet ? null : echeanceTache(def.numero, l.ob.date_arrivee, essai),
      bloqueePar: sansObjet ? null : dependance(def.numero, dossierDep),
      etatEcheance: sansObjet ? "sans_echeance" : etatEcheance(echeanceTache(def.numero, l.ob.date_arrivee, essai), !!x?.cochee, ctx.dateRef),
    };
  });
  const av = avancement(taches.map((x) => x.cochee), essai.genre !== "date" || l.carte.source === "Interne");
  const cree = l.ob.id_collaborateur !== null;
  const interne = l.carte.source === "Interne";
  let inactif = false;
  if (interne && l.carte.collaborateur_id !== null) {
    const p = await a.from("collaborateurs").select("date_embauche, date_fin_contrat").eq("id_collaborateur", l.carte.collaborateur_id).maybeSingle();
    if (p.error) throw new Error("interne");
    inactif = !p.data || !estActifLe({ dateEmbauche: p.data.date_embauche, dateFin: p.data.date_fin_contrat }, ctx.dateRef);
  }
  return {
    statut: "ok",
    fiche: {
      id: l.ob.id, nom: l.carte.nom, prenom: l.carte.prenom, poste: l.offre.intitule, service: l.offre.code_service, contrat: l.offre.type_contrat,
      niveau: niveauEffectif(l), categorie: cat, manager, arrivee: l.ob.date_arrivee, integreLe: l.ob.integre_le, essai, taches, avancement: av,
      collaborateur: interne
        ? { cree: false, interne: true, id: rh ? l.carte.collaborateur_id : null, inactif: rh ? inactif : false, aFaire: rh ? { intitule: l.offre.intitule, service: l.offre.code_service, contrat: l.offre.type_contrat, niveau: niveauEffectif(l), manager } : null }
        : cree
        ? { cree: true, id: rh ? l.ob.id_collaborateur : null, le: l.ob.collaborateur_cree_le ?? "", par: rh ? l.ob.collaborateur_cree_par_libelle : null }
        : { cree: false, peutCreer: rh && ctx.moi.id !== ID_FREELANCE_RH },
      peutCorrigerArrivee: rh && (!cree || !aujourdhuiAtteint(l.ob.date_arrivee, ctx.dateRef)) && l.ob.date_arrivee >= ctx.dateRef,
      nomPdf: nomFichierOnboarding(l.carte.nom, l.carte.prenom, l.ob.date_arrivee), offreId: l.offre.id, suivi, dateRef: ctx.dateRef,
    },
  };
}

// ---------------------------------------------------------------------------
// Liste des onboardings (retour de recette du 19/11/2026) : mêmes droits que la fiche, par offre
// ---------------------------------------------------------------------------
export interface LigneOnboarding {
  id: string; prenom: string; nom: string; poste: string; arrivee: string;
  faites: number; total: number; pourcent: number;
  statut: "collaborateur_cree" | "arrivee_a_venir" | "en_cours"; statutLibelle: string;
  /** RG-REC-121 (D-283) : tâches en retard et prochaine tâche à faire (la plus proche échéance non cochée). */
  enRetard: number; prochaine: { libelle: string; echeance: string } | null;
  /** RG-REC-127 (D-294) : raisons de vigilance d'intégration ; vide = rien à signaler. */
  vigilance: string[];
  /** D-681 : données du cockpit (tâches avec responsable et échéance, pièces à collecter). */
  taches: TacheCockpit[]; pieces: PiecesCockpit | null; collaborateurCree: boolean; sejour: boolean;
}
/** D-371 : liste triée par date d'arrivée (la plus proche d'abord) ; les dossiers dont le collaborateur est créé passent après. */
export function trierOnboardings<T extends { statut: string; arrivee: string }>(l: T[]): T[] {
  const rang = (x: T) => (x.statut === "collaborateur_cree" ? 1 : 0);
  return [...l].sort((a, b) => rang(a) - rang(b) || a.arrivee.localeCompare(b.arrivee));
}
export const LIBELLE_STATUT_ONBOARDING: Record<LigneOnboarding["statut"], string> = {
  collaborateur_cree: "Collaborateur créé", arrivee_a_venir: "Arrivée à venir", en_cours: "En cours",
};

/** RH_ADMIN en vue RH : tous les onboardings ; manager en vue manager : ceux de ses offres (hors brouillon). Le droit est relu par offre, comme pour la fiche. Autres : refus tracé. */
export async function listeOnboardings(ctx: CtxRec, seulementMesOffres = false): Promise<{ statut: "ok"; lignes: LigneOnboarding[] } | Refus> {
  // D-248 : l'onboarding est réservé au RH (RH_ADMIN en vue RH) ; le manager n'y a plus accès
  if (!ctx.estRh) { await tracerRefus(ctx, "onboarding_liste", null, null); return refuse; }
  const a = admin();
  const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, integre_le, niveau_retenu, id_collaborateur, dossier_statut").order("integre_le", { ascending: false }).limit(500);
  if (ob.error) throw new Error("onboardings");
  const obs = ob.data ?? [];
  if (obs.length === 0) return { statut: "ok", lignes: [] };
  const cs = await a.from("candidatures").select("id, nom, prenom, offre_id, source").in("id", obs.map((x) => x.candidature_id)).limit(1000);
  if (cs.error) throw new Error("candidatures");
  const offreIds = [...new Set((cs.data ?? []).map((c) => c.offre_id))];
  const obIds = obs.map((x) => x.id);
  const [of, ts, qs, ps, js] = await Promise.all([
    a.from("offres_emploi").select("id, intitule, type_contrat, niveau_classification, id_manager, statut, cree_par").in("id", offreIds).limit(1000),
    a.from("taches_onboarding").select("onboarding_id, numero, cochee").in("onboarding_id", obIds).limit(5000),
    a.from("onboarding_questionnaires").select("onboarding_id, reponses").in("onboarding_id", obIds).limit(1000),
    a.from("onboarding_points").select("onboarding_id, jalon").eq("jalon", "j60").in("onboarding_id", obIds).limit(1000),
    a.from("onboarding_justificatifs").select("onboarding_id, type, statut").in("onboarding_id", obIds).limit(5000),
  ]);
  if (of.error || ts.error || qs.error || ps.error) throw new Error("liste onboarding");
  const lignes: LigneOnboarding[] = [];
  for (const x of obs) {
    const c = (cs.data ?? []).find((y) => y.id === x.candidature_id);
    const o = c ? (of.data ?? []).find((y) => y.id === c.offre_id) : undefined;
    if (!c || !o) continue;
    if (!accesCandidats({ id: ctx.moi.id, profil: ctx.moi.profil }, ctx.vue, { idManager: o.id_manager, statut: o.statut })) continue; // même contrôle que la fiche
    if (seulementMesOffres && ctx.estRh && o.cree_par !== ctx.moi.id) continue; // D-214 : compteur de l'accueil = les offres que je gère
    const essai = periodeEssai(x.date_arrivee, categorieDuNiveau(x.niveau_retenu ?? o.niveau_classification), o.type_contrat);
    const mes = (ts.data ?? []).filter((y) => y.onboarding_id === x.id).sort((p, q) => p.numero - q.numero);
    const av = avancement(TACHES.map((def) => !!mes.find((y) => y.numero === def.numero)?.cochee), essai.genre !== "date" || c.source === "Interne");
    const statut = x.id_collaborateur !== null ? "collaborateur_cree" : x.date_arrivee > ctx.dateRef ? "arrivee_a_venir" : "en_cours";
    const echeances = TACHES.map((def) => ({
      libelle: def.libelle, cochee: !!mes.find((y) => y.numero === def.numero)?.cochee,
      etat: def.numero === 6 && (!tacheSixApplicable(essai) || c.source === "Interne") ? "sans_objet" : "normal", echeance: echeanceTache(def.numero, x.date_arrivee, essai),
    }));
    const prochaine = echeances.filter((t) => !t.cochee && t.etat !== "sans_objet" && t.echeance).sort((p, q) => p.echeance!.localeCompare(q.echeance!))[0];
    const sejour = ((js.data ?? []) as { onboarding_id: string; type: string }[]).some((y) => y.onboarding_id === x.id && y.type === "sejour");
    const oblig = piecesObligatoires(sejour);
    const dep = ((js.error ? [] : js.data ?? []) as { onboarding_id: string; type: TypeJustificatif; statut: StatutPiece }[]).filter((y) => y.onboarding_id === x.id);
    const pc = compteurPieces(oblig, dep.map((y) => ({ type: y.type, statut: y.statut })));
    const taches: TacheCockpit[] = TACHES.map((def, i) => ({ libelle: def.libelle, responsable: def.rh ? "Service RH" : "Manager", echeance: echeances[i].echeance, cochee: echeances[i].cochee, sansObjet: echeances[i].etat === "sans_objet" }));
    lignes.push({
      taches, collaborateurCree: x.id_collaborateur !== null, sejour,
      pieces: x.id_collaborateur !== null && !js.error && x.dossier_statut !== "dpae_faite" ? { ...pc, aVerifier: dep.filter((y) => y.statut === "deposee").length } : null,
      id: x.id, prenom: c.prenom, nom: c.nom, poste: o.intitule, arrivee: x.date_arrivee, ...av, statut, statutLibelle: LIBELLE_STATUT_ONBOARDING[statut],
      enRetard: statut === "collaborateur_cree" && av.pourcent === 100 ? 0 : tachesEnRetard(echeances, ctx.dateRef),
      prochaine: prochaine ? { libelle: prochaine.libelle, echeance: prochaine.echeance! } : null,
      vigilance: vigilanceIntegration({
        arrivee: x.date_arrivee, dateRef: ctx.dateRef, finEssai: essai.genre === "date" ? essai.fin : null, interne: c.source === "Interne",
        reponses: ((qs.data ?? []).find((q) => q.onboarding_id === x.id)?.reponses as number[] | undefined) ?? null, j60Fait: (ps.data ?? []).some((p) => p.onboarding_id === x.id),
      }),
    });
  }
  return { statut: "ok", lignes: trierOnboardings(lignes) };
}

export async function cocherTache(ctx: CtxRec, onboardingId: unknown, numero: unknown, cochee: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await charger(ctx, onboardingId, "onboarding_ecriture");
  if (!l) return refuse;
  if (typeof numero !== "number" || !Number.isInteger(numero) || numero < 1 || numero > 6 || typeof cochee !== "boolean") return echec("REC_ERREUR");
  const essai = periodeEssai(l.ob.date_arrivee, categorieDuNiveau(niveauEffectif(l)), l.offre.type_contrat);
  if (numero === 6 && !tacheSixApplicable(essai)) return echec("REC_TACHE_SANS_OBJET");
  const r = await rpc("rec_cocher_tache", {
    p_onboarding: l.ob.id, p_numero: numero, p_cochee: cochee, p_est_rh: l.acces === "rh", p_date_min: numero === 6 && essai.genre === "date" ? essai.fin : null,
    p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
  });
  if (!r.ok && r.code === "REC_TACHE_RESERVEE_RH") await tracerRefus(ctx, "onboarding_tache_rh", l.offre.id, l.carte.id);
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** D-265 : le compte d'un futur collaborateur n'est plus bloqué avant l'arrivée (l'accès est limité à « Mon arrivée » par le contrôle de session) ; on s'assure seulement qu'il n'est pas resté bloqué. */
async function synchroniserCompte(authId: string, _arrivee: string, _ref: string) {
  const a = adminServeur();
  if (!a) throw new Error("Clé de service absente");
  const { error } = await a.auth.admin.updateUserById(authId, { ban_duration: "none" });
  if (error) throw new Error("compte");
}

export async function corrigerArrivee(ctx: CtxRec, onboardingId: unknown, date: unknown): Promise<{ statut: "ok"; fin: PeriodeEssai } | Refus | Echec> {
  const l = await charger(ctx, onboardingId, "onboarding_ecriture");
  if (!l || l.acces !== "rh") { if (l) await tracerRefus(ctx, "onboarding_arrivee", l.offre.id, l.carte.id); return refuse; }
  if (typeof date !== "string" || !estDateIso(date)) return echec("REC_ARRIVEE_MANQUANTE");
  const r = await rpc("rec_corriger_arrivee", { p_onboarding: l.ob.id, p_date: date, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return echec(r.code);
  if (typeof r.collaborateur === "number") {
    const c = await admin().from("collaborateurs").select("auth_user_id").eq("id_collaborateur", r.collaborateur).maybeSingle();
    if (c.data?.auth_user_id) await synchroniserCompte(c.data.auth_user_id, date, ctx.dateRef);
  }
  return { statut: "ok", fin: periodeEssai(date, categorieDuNiveau(niveauEffectif(l)), l.offre.type_contrat) };
}

// ---------------------------------------------------------------------------
// Créer le collaborateur (D-071)
// ---------------------------------------------------------------------------
/** D-566 : première adresse libre (collaborateurs, casse ignorée, + adresses déjà refusées par le service de comptes). */
async function emailAutoLibre(prenom: string, nom: string, supplement: ReadonlySet<string>): Promise<string> {
  const racine = racineEmailAuto(prenom, nom);
  const prises = await admin().from("collaborateurs").select("email").ilike("email", `${racine.replace(/[\\%_]/g, "\\$&")}%@${DOMAINE_EMAIL_AUTO}`).limit(1000);
  if (prises.error) throw new Error("email");
  return genererEmailAuto(prenom, nom, new Set([...(prises.data ?? []).map((x) => String(x.email).toLowerCase()), ...supplement]));
}

/** D-568 : compétences proposées à la création = déclarées par le candidat + détectées dans son CV (RG-FIL-19), sans doublon (casse ignorée), 20 au plus ; modifiables avant validation. */
export function fusionnerCompetences(declarees: readonly string[], cv: readonly string[]): string[] {
  const vus = new Set<string>();
  const res: string[] = [];
  for (const x of [...declarees, ...cv]) {
    const c = typeof x === "string" ? x.trim() : "";
    if (c && !vus.has(c.toLowerCase())) { vus.add(c.toLowerCase()); res.push(c); }
  }
  return res.slice(0, 20);
}

export interface FormulaireCreation {
  /** D-566 : adresse professionnelle prévue (aperçu, grisée) ; recalculée et confirmée par le serveur à la création. */ emailPrevu: string;
  onboardingId: string; nom: string; prenom: string; email: string; arrivee: string; contrat: string; service: string; niveau: string;
  intitule: string; competences: string; managerId: number | null; managerNom: string | null; managerInactif: boolean;
  managers: { id: number; nom: string; prenom: string }[]; soldesForces: boolean;
  /** D-420 (RG-REC-152) : salaire brut mensuel repris de la grille (« Négociation de salaire »), suggestion modifiable ; null si rien. */ salaireSuggere: string | null;
}

/** RH_ADMIN ACTIF en vue RH, relu en base, hors 1015 : même contrôle pour afficher le formulaire et pour créer. */
async function peutCreer(ctx: CtxRec): Promise<boolean> {
  if (!ctx.estRh || ctx.moi.id === ID_FREELANCE_RH) return false;
  const { data, error } = await admin().from("collaborateurs").select("profil_acces, date_embauche, date_fin_contrat").eq("id_collaborateur", ctx.moi.id).maybeSingle();
  if (error) throw new Error("rh");
  return !!data && data.profil_acces === "RH_ADMIN" && estActifLe({ dateEmbauche: data.date_embauche, dateFin: data.date_fin_contrat }, ctx.dateRef);
}

export async function formulaireCreation(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; formulaire: FormulaireCreation } | Refus> {
  const l = await charger(ctx, onboardingId, "collaborateur_creation");
  if (!l || l.acces !== "rh" || !(await peutCreer(ctx)) || l.ob.id_collaborateur !== null) { if (l) await tracerRefus(ctx, "collaborateur_creation", l.offre.id, l.carte.id); return refuse; }
  const a = admin();
  const c = await a.from("candidatures").select("email, competences, competences_cv, colonne").eq("id", l.carte.id).single();
  if (c.error || !c.data || c.data.colonne !== "Intégré") return refuse;
  const m = await a.from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").eq("profil_acces", "MANAGER").limit(500);
  if (m.error) throw new Error("managers");
  const actifs = (m.data ?? []).filter((x) => estActifLe({ dateEmbauche: x.date_embauche, dateFin: x.date_fin_contrat }, ctx.dateRef));
  const prop = actifs.find((x) => x.id_collaborateur === l.offre.id_manager);
  // D-420 (RG-REC-152) : salaire suggéré = note « Négociation de salaire » de la dernière grille terminée de cette candidature (lecture seule, aucune erreur bloquante)
  const ent = await a.from("entretiens_recrutement").select("id").eq("candidature_id", l.carte.id).limit(50);
  const ids = ((ent.data ?? []) as { id: string }[]).map((x) => x.id);
  const gr = ids.length ? await a.from("grilles_entretien").select("criteres, terminee_le").in("entretien_id", ids) : null;
  const terminees = gr && !gr.error ? ((gr.data ?? []) as { criteres: unknown; terminee_le: string | null }[]).filter((x) => x.terminee_le).sort((x, y) => String(y.terminee_le).localeCompare(String(x.terminee_le))) : [];
  const salaireSuggere = terminees.length ? salaireDepuisGrilles(terminees.map((x) => ({ criteres: Array.isArray(x.criteres) ? (x.criteres as { libelle?: unknown; note?: unknown }[]) : [] }))) : null;
  return {
    statut: "ok",
    formulaire: {
      onboardingId: l.ob.id, nom: nomMajuscules(l.carte.nom), prenom: l.carte.prenom, email: c.data.email, arrivee: l.ob.date_arrivee, contrat: l.offre.type_contrat, service: l.offre.code_service,
      niveau: l.offre.niveau_classification, intitule: l.offre.intitule, competences: fusionnerCompetences((c.data.competences ?? []) as string[], (c.data.competences_cv ?? []) as string[]).join("|"),
      managerId: prop ? prop.id_collaborateur : null, managerNom: prop ? `${prop.prenom} ${prop.nom}` : null, managerInactif: !prop,
      managers: actifs.map((x) => ({ id: x.id_collaborateur, nom: x.nom, prenom: x.prenom })).sort((x, y) => x.nom.localeCompare(y.nom, "fr")),
      soldesForces: l.offre.type_contrat === "Stage" || l.offre.type_contrat === "Freelance", salaireSuggere,
      emailPrevu: await emailAutoLibre(l.carte.prenom, l.carte.nom, new Set()),
    },
  };
}

export type ReponseCreation = { statut: "ok"; id: number; actif: boolean; arrivee: string; avertissements: string[] } | Refus | Echec;

export async function creerCollaborateur(ctx: CtxRec, onboardingId: unknown, brut: Record<string, unknown>): Promise<ReponseCreation> {
  // 1. droits, AVANT toute utilisation de la clé de service pour créer un compte
  const l = await charger(ctx, onboardingId, "collaborateur_creation");
  if (!l) return refuse;
  if (l.acces !== "rh" || !(await peutCreer(ctx))) { await tracerRefus(ctx, "collaborateur_creation", l.offre.id, l.carte.id); return refuse; }
  if (l.ob.id_collaborateur !== null) return echec("REC_DEJA_CREE", { message: `Un collaborateur a déjà été créé pour cette candidature (identifiant ${l.ob.id_collaborateur}). Rien n'a été dupliqué.` });
  const c = await admin().from("candidatures").select("colonne, source, collaborateur_id").eq("id", l.carte.id).single();
  if (c.error || !c.data || c.data.colonne !== "Intégré") return echec("REC_NON_INTEGRE");
  // RG-INT-13 point 2 : un candidat interne est déjà collaborateur : aucune création, aucun nouveau compte (refus tracé)
  if (c.data.source === "Interne") {
    await tracerRefus(ctx, "collaborateur_creation_interne", l.offre.id, l.carte.id);
    return echec("INT_DEJA_COLLABORATEUR");
  }
  // 2. saisie : tout est contrôlé, rien n'est repris du navigateur hors les valeurs du formulaire
  const s = lireSaisieCreation(brut);
  s.email = ""; // D-566 : l'adresse professionnelle est TOUJOURS calculée ici ; la valeur du navigateur n'est jamais reprise
  const soldesForces = l.offre.type_contrat === "Stage" || l.offre.type_contrat === "Freelance";
  const ctl = controlerCreation(s, { arrivee: l.ob.date_arrivee, typeContrat: l.offre.type_contrat, soldesForces });
  // 3. manager : celui de l'offre s'il est actif ; sinon un autre choisi, ou « aucun » confirmé
  const m = await admin().from("collaborateurs").select("id_collaborateur, profil_acces, date_embauche, date_fin_contrat").eq("profil_acces", "MANAGER").limit(500);
  if (m.error) throw new Error("managers");
  const actifs = new Set((m.data ?? []).filter((x) => estActifLe({ dateEmbauche: x.date_embauche, dateFin: x.date_fin_contrat }, ctx.dateRef)).map((x) => x.id_collaborateur as number));
  let idManager: number | null = l.offre.id_manager !== null && actifs.has(l.offre.id_manager) ? l.offre.id_manager : null;
  if (idManager === null) {
    const choisi = /^\d{1,6}$/.test(s.idManager) ? Number(s.idManager) : null;
    if (choisi !== null && actifs.has(choisi)) idManager = choisi;
    else if (!s.confirmeSansManager) ctl.erreurs.idManager = "Le manager de l'offre n'est plus actif. Choisis un autre manager.";
  }
  // RG-REC-50 : refus du SMIC journalisé comme accès refusé (code d'action seul, jamais le montant saisi)
  if (ctl.smicRefuse) await tracerRefus(ctx, "collaborateur_creation_smic", l.offre.id, l.carte.id);
  if (Object.keys(ctl.erreurs).length || !ctl.valeurs) return echec("REC_VALIDATION", { champs: ctl.erreurs });
  const v = ctl.valeurs;
  // D-190, D-566 : adresse automatique (initiale + nom @entreprise.fr, suffixe si prise), recalculée ICI au moment de la création
  const prisesConcurrence = new Set<string>();
  v.email = await emailAutoLibre(v.prenom, v.nom, prisesConcurrence);
  // 4. e-mail unique parmi les collaborateurs, actifs ou inactifs, casse ignorée
  const dup = await admin().from("collaborateurs").select("id_collaborateur").ilike("email", v.email.replace(/[\\%_]/g, "\\$&")).limit(1);
  if (dup.error) throw new Error("email");
  if ((dup.data ?? []).length) return echec("REC_EMAIL_PRIS", { champs: { email: "Cet e-mail est déjà utilisé par un collaborateur. Saisis une autre adresse." } });
  // 5. compte de connexion, puis fiche et lien en UNE opération ; si la fiche échoue, le compte est supprimé (atomicité)
  const a = adminServeur();
  // D-265 : arrivée à venir → mot de passe ALÉATOIRE inconnu (la personne choisit le sien via le lien et le code) et compte non bloqué ;
  // arrivée atteinte → mot de passe de démonstration comme avant (accès normaux immédiats).
  const futur = l.ob.date_arrivee > ctx.dateRef;
  const mdp = futur ? `${randomBytes(24).toString("base64url")}Aa1!` : motDePasseDemo();
  if (!a || !mdp) return echec("REC_COMPTE");
  // D-566 : adresse prise entre l'aperçu et la création (concurrence) : on passe au numéro suivant, jamais d'erreur pour un doublon
  let cree = await a.auth.admin.createUser({ email: v.email, password: mdp, email_confirm: true });
  for (let essai = 0; essai < 5 && cree.error && /already|exist|registered|duplicate/i.test(cree.error.message ?? ""); essai++) {
    prisesConcurrence.add(v.email.toLowerCase());
    v.email = await emailAutoLibre(v.prenom, v.nom, prisesConcurrence);
    cree = await a.auth.admin.createUser({ email: v.email, password: mdp, email_confirm: true });
  }
  if (cree.error || !cree.data.user) return echec("REC_COMPTE");
  const authId = cree.data.user.id;
  try {
    const r = await rpc("rec_creer_collaborateur", {
      p_onboarding: l.ob.id, p_auth: authId, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
      p_v: { ...v, salaire: v.salaire, id_manager: idManager === null ? "" : String(idManager) },
    });
    if (!r.ok) {
      await a.auth.admin.deleteUser(authId);
      if (r.code === "REC_DEJA_CREE") return echec("REC_DEJA_CREE", { message: `Un collaborateur a déjà été créé pour cette candidature (identifiant ${r.id}). Rien n'a été dupliqué.` });
      return echec(r.code);
    }
    return { statut: "ok", id: Number(r.id), actif: l.ob.date_arrivee <= ctx.dateRef, arrivee: l.ob.date_arrivee, avertissements: ctl.avertissements };
  } catch {
    await a.auth.admin.deleteUser(authId);
    return echec("REC_COMPTE");
  }
}

/** Données du PDF (RG-REC-33) : RH_ADMIN et manager rattaché ; chaque export est tracé. Jamais d'e-mail, de téléphone, de CV, de note ni de motif. */
export async function donneesPdf(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; fiche: OnboardingVue; identifiant: number | null } | Refus> {
  const r = await ficheOnboarding(ctx, onboardingId);
  if (r.statut !== "ok") return r;
  const ob = await admin().from("onboardings").select("id_collaborateur, candidature_id").eq("id", r.fiche.id).single();
  if (ob.error || !ob.data) throw new Error("onboarding");
  const trace = await admin().rpc("rec_tracer", { p_evenement: "export_pdf", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: r.fiche.offreId, p_carte: ob.data.candidature_id, p_detail: ctx.estRh ? "RH_ADMIN" : "MANAGER" });
  if (trace.error) throw new Error("trace"); // pas de PDF sans trace
  return { statut: "ok", fiche: r.fiche, identifiant: ob.data.id_collaborateur };
}

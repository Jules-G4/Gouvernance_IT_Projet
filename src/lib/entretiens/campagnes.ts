/**
 * Campagnes (RG-ENT-01 à 04, 12) : RH_ADMIN en vue RH SEULEMENT, contrôlé avant toute lecture ou écriture.
 * Les évaluateurs sont calculés ici (règle du valideur d'absence, freelance remplacé) puis re-contrôlés par la base.
 */
import { modelesAttribues, resumeAttribution } from "./formulaires";
import { estDateIso } from "@/lib/absences/calendrier";
import { estActifLe } from "@/lib/absences/valideur";
import { admin, echec, limiter, nomDe, organisation, refuse, rpc, synchroniser, tracerRefus, idOpaque, type CtxRec, type Echec, type Refus } from "./contexte";
import {
  calculerEvaluateurs, COMPLEMENT_MAX, estRetardataire, etatCampagne, frise, joursSansAction, prochaineEtape, type PassageEtape, LIBELLE_ETAT_CAMPAGNE, LIBELLE_MOTIF, LIBELLE_STATUT, LIBELLE_TYPE, MOTIFS_ANNULATION, pourcentComplete, TYPES_CAMPAGNE,
  type EtatCampagne, type MotifAnnulation, type StatutEntretien, type TypeCampagne,
} from "./regles";

const CODES_SERVICE = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"];
const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"];

export interface CampagneVue {
  id: string; nom: string; type: TypeCampagne; typeLibelle: string; dateDebut: string; dateCloture: string; population: string;
  /** Vrai dès que la campagne a été lancée (même si elle a été annulée ensuite). */
  lancee: boolean;
  etat: EtatCampagne; etatLibelle: string;
  /** Valeurs d'origine du formulaire de modification (RG-ENT-21). */
  populationType: "tous" | "service" | "contrat"; populationValeur: string | null;
  /** E-01a (RG-ENT-35) : phrase de résumé « N entretiens : N avec le modèle X », seulement pour une campagne annuelle pas encore lancée. */
  attribution?: string;
  total: number; signes: number; annules: number; pourcent: number; retardataires: number; repartition: Record<string, number>;
}
/**
 * Ligne du suivi (RG-ENT-28 à 30) : jamais de contenu d'entretien. `estMoi` : la ligne de la personne connectée reste affichée, sans lien (RG-ENT-28).
 * `prochaineEtape`, `joursSansAction` et `frise` : calculés par le serveur (RG-ENT-29).
 */
export interface LigneSuivi {
  id: string; evalue: string; evalueId: number; service: string; inactif: boolean; estMoi: boolean; evaluateur: string; evaluateurId: number;
  statut: StatutEntretien; statutLibelle: string; enRetard: boolean; prochaineEtape: string | null; joursSansAction: number | null;
  derniereAction: string | null; frise: PassageEtape[];
}
export interface ManagerIncomplet { id: number; nom: string; restants: number; total: number }
/** Nombres rappelés par la confirmation (RG-ENT-22) : calculés par la base, jamais crus sur la requête. */
export interface Comptage { total: number; commences: number; signes: number }
export interface AnnulationVue { le: string; motif: MotifAnnulation; motifLibelle: string; complement: string | null }
export interface SuiviVue {
  campagne: CampagneVue; lignes: LigneSuivi[]; managersIncomplets: ManagerIncomplet[];
  comptage: Comptage; peutSupprimer: boolean; peutAnnuler: boolean;
  /** Motif et complément : lisibles du seul RH_ADMIN (cette page lui est réservée) ; jamais dans une autre vue. */
  annulation: AnnulationVue | null;
}

async function autoriseRh(ctx: CtxRec, action: string): Promise<boolean> {
  if (ctx.estRh) return true;
  await tracerRefus(ctx, action, null);
  return false;
}

const libellePopulation = (t: string, v: string | null) => (t === "tous" ? "Tous les collaborateurs" : t === "service" ? `Service ${v}` : `Contrat ${v}`);

interface LigneCampagne { id: string; nom: string; type_campagne: TypeCampagne; date_debut: string; date_cloture: string; population_type: string; population_valeur: string | null; statut: string; annulee_le?: string | null; motif_annulation?: string | null; complement_annulation?: string | null }

function resume(c: LigneCampagne, entretiens: { statut: StatutEntretien }[], jour: string): CampagneVue {
  const etat = etatCampagne(c.statut, c.date_cloture, jour);
  const statuts = entretiens.map((e) => e.statut);
  const repartition: Record<string, number> = {};
  for (const s of statuts) repartition[s] = (repartition[s] ?? 0) + 1;
  return {
    id: c.id, nom: c.nom, type: c.type_campagne, typeLibelle: LIBELLE_TYPE[c.type_campagne], dateDebut: c.date_debut, dateCloture: c.date_cloture,
    population: libellePopulation(c.population_type, c.population_valeur), lancee: c.statut === "lancee" || c.statut === "annulee",
    etat, etatLibelle: LIBELLE_ETAT_CAMPAGNE[etat], populationType: c.population_type as CampagneVue["populationType"], populationValeur: c.population_valeur,
    total: statuts.filter((s) => s !== "non_realise_depart" && s !== "annule").length, annules: statuts.filter((s) => s === "annule").length,
    signes: statuts.filter((s) => s === "signe").length, pourcent: pourcentComplete(statuts), repartition,
    retardataires: statuts.filter((s) => estRetardataire(s, c.date_cloture, jour)).length,
  };
}

export async function listeCampagnes(ctx: CtxRec): Promise<{ statut: "ok"; campagnes: CampagneVue[] } | Refus> {
  if (!(await autoriseRh(ctx, "campagnes_liste"))) return refuse;
  const a = admin();
  await synchroniser(ctx, await organisation());
  const c = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut").order("date_debut", { ascending: false }).limit(200);
  if (c.error) throw new Error("campagnes");
  const e = await a.from("entretiens").select("campagne_id, statut").limit(20000);
  if (e.error) throw new Error("entretiens");
  const parCampagne = new Map<string, { statut: StatutEntretien }[]>();
  for (const x of e.data ?? []) parCampagne.set(x.campagne_id, [...(parCampagne.get(x.campagne_id) ?? []), { statut: x.statut }]);
  const campagnes = (c.data ?? []).map((x) => resume(x as LigneCampagne, parCampagne.get(x.id) ?? [], ctx.dateRef));
  for (const k of campagnes) {
    if (k.type !== "annuel" || k.lancee) continue;
    try {
      const r = await resumeAttribution(ctx, { type: k.populationType, valeur: k.populationValeur }, ctx.dateRef);
      k.attribution = r.manquantes.length
        ? `Aucun modèle actif pour : ${r.manquantes.join(", ")}. Active un modèle dans « Formulaires » avant de lancer.`
        : `${r.total} entretien${r.total > 1 ? "s" : ""} : ${r.parModele.map((m) => `${m.nombre} avec le modèle « ${m.modele} »`).join(", ")}.`;
    } catch { /* migration des modèles pas encore appliquée : pas de résumé */ }
  }
  return { statut: "ok", campagnes };
}

export type SaisieCampagne = { nom?: unknown; type?: unknown; debut?: unknown; cloture?: unknown; population?: unknown; valeur?: unknown };

/** Contrôles de format communs à la création et à la modification (la base refait les contrôles de fond). `partiel` : seuls les champs fournis sont vérifiés. */
function validerSaisie(brut: SaisieCampagne, partiel: boolean): { champs: Record<string, string>; v: Record<string, unknown> } {
  const champs: Record<string, string> = {};
  const v: Record<string, unknown> = {};
  const a = (cle: keyof SaisieCampagne) => !partiel || cle in brut;
  if (a("nom")) {
    const nom = typeof brut.nom === "string" ? brut.nom.trim() : "";
    if (!nom) champs.nom = "Saisis le nom de la campagne.";
    else if (nom.length > 100) champs.nom = "Le nom fait 100 caractères au plus.";
    v.nom = nom;
  }
  if (a("type")) {
    if (typeof brut.type !== "string" || !(TYPES_CAMPAGNE as readonly string[]).includes(brut.type)) champs.type = "Choisis le type de campagne.";
    v.type_campagne = brut.type;
  }
  const debut = typeof brut.debut === "string" ? brut.debut : "";
  const cloture = typeof brut.cloture === "string" ? brut.cloture : "";
  if (a("debut")) { if (!estDateIso(debut)) champs.debut = "Choisis une date de début valide."; v.date_debut = debut; }
  if (a("cloture")) {
    if (!estDateIso(cloture)) champs.cloture = "Choisis une date de clôture valide.";
    else if (!partiel && estDateIso(debut) && cloture <= debut) champs.cloture = "La date de clôture doit être après la date de début.";
    v.date_cloture = cloture;
  }
  if (a("population") || a("valeur")) {
    const pop = brut.population === "service" || brut.population === "contrat" ? brut.population : "tous";
    const valeur = pop === "tous" ? null : typeof brut.valeur === "string" ? brut.valeur : "";
    if (pop === "service" && !CODES_SERVICE.includes(valeur ?? "")) champs.valeur = "Choisis un service de la liste.";
    if (pop === "contrat" && !CONTRATS.includes(valeur ?? "")) champs.valeur = "Choisis un type de contrat de la liste.";
    v.population_type = pop; v.population_valeur = valeur;
  }
  return { champs, v };
}

export async function creerCampagne(ctx: CtxRec, brut: SaisieCampagne): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_creer"))) return refuse;
  const { champs, v } = validerSaisie(brut, false);
  if (Object.keys(champs).length) return echec("ENT_VALIDATION", { champs });
  const r = await rpc("ent_creer_campagne", { p_v: v, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_creer", null), refuse) : echec(r.code);
  return { statut: "ok", id: String(r.id) };
}

/**
 * RG-ENT-21 : modifier une campagne (RH_ADMIN, vue RH). Le navigateur n'envoie que les champs qu'il change ; l'état (brouillon, lancée, annulée),
 * ce qui reste modifiable et la date du jour sont décidés ICI et par la base, jamais par la requête.
 */
export async function modifierCampagne(ctx: CtxRec, id: unknown, brut: SaisieCampagne): Promise<{ statut: "ok"; modifications: number; rouverte: boolean } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_modifier"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_modifier", null); return refuse; }
  const { champs, v } = validerSaisie(brut, true);
  if (Object.keys(champs).length) return echec("ENT_VALIDATION", { champs });
  const r = await rpc("ent_modifier_campagne", { p_id: id, p_v: v, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_modifier", null), refuse) : echec(r.code);
  return { statut: "ok", modifications: Number(r.modifications), rouverte: r.rouverte === true };
}

async function modelesAttribuesOuVide(): Promise<Record<string, string>> {
  try { return await modelesAttribues(); } catch { return {}; }
}

export async function lancerCampagne(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; entretiens: number } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_lancer"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_lancer", null); return refuse; }
  const o = await organisation();
  const evaluateurs = calculerEvaluateurs(o.personnes, ctx.dateRef);
  // E-01a (RG-ENT-35) : attribution des modèles de formulaire. Si la migration des modèles n'est pas encore appliquée, on lance comme avant.
  const avecModeles = await admin().rpc("ent_lancer_avec_modeles", { p_id: id, p_evaluateurs: evaluateurs, p_modeles: await modelesAttribuesOuVide(), p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  const absente = !!avecModeles.error && ["PGRST202", "42883", "PGRST205", "42P01"].includes(avecModeles.error.code ?? "");
  if (avecModeles.error && !absente) throw new Error("rpc ent_lancer_avec_modeles");
  const r = absente ? await rpc("ent_lancer_campagne", { p_id: id, p_evaluateurs: evaluateurs, p_auteur: ctx.moi.id, p_libelle: ctx.libelle })
    : (avecModeles.data as { ok: true; entretiens?: unknown } | { ok: false; code: string; valeur?: unknown });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_lancer", null), refuse) : echec(r.code, { valeur: "valeur" in r ? r.valeur : undefined });
  return { statut: "ok", entretiens: Number(r.entretiens) };
}

export async function suiviCampagne(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; suivi: SuiviVue } | Refus> {
  if (!(await autoriseRh(ctx, "campagne_suivi"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_suivi", null); return refuse; }
  const a = admin();
  const o = await organisation();
  await synchroniser(ctx, o);
  const BASE = "id, nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut";
  let c = await a.from("campagnes_entretien").select(`${BASE}, annulee_le, motif_annulation, complement_annulation`).eq("id", id).maybeSingle();
  // Retour d'Elsa PAYAN (point 3) : si la migration des campagnes annulables n'est pas encore rejouée (colonnes absentes), le suivi s'ouvre quand même, sans bloc « annulation »
  if (c.error && ["42703", "PGRST204", "PGRST205"].includes(c.error.code ?? "")) c = await a.from("campagnes_entretien").select(BASE).eq("id", id).maybeSingle();
  if (c.error) throw new Error("campagne");
  const camp = c.data as LigneCampagne | null;
  if (!camp) { await tracerRefus(ctx, "campagne_suivi", null); return refuse; }
  const e = await a.from("entretiens").select("id, id_evalue, id_evaluateur, statut, cree_le, modifie_le, soumis_le, vu_le, finalise_le").eq("campagne_id", id).limit(5000);
  if (e.error) throw new Error("entretiens");
  // Passage « En cours » : premier enregistrement du journal (aucune migration)
  const jn = await a.from("journal_entretiens").select("entretien_id, cree_le").eq("campagne_id", id).eq("evenement", "entretien_enregistre").order("cree_le", { ascending: true }).limit(20000);
  const premier = new Map<string, string>();
  for (const x of jn.data ?? []) if (x.entretien_id && !premier.has(x.entretien_id)) premier.set(x.entretien_id, x.cree_le);
  const lignes: LigneSuivi[] = (e.data ?? []).map((x): LigneSuivi => {
    const p = o.personnes.get(x.id_evalue);
    return {
      id: x.id, evalue: nomDe(o, x.id_evalue), evalueId: x.id_evalue, service: o.identites.get(x.id_evalue)?.service ?? "",
      inactif: p ? !estActifLe(p, ctx.dateRef) : false, estMoi: x.id_evalue === ctx.moi.id,
      evaluateur: nomDe(o, x.id_evaluateur), evaluateurId: x.id_evaluateur, statut: x.statut,
      statutLibelle: LIBELLE_STATUT[x.statut as StatutEntretien], enRetard: estRetardataire(x.statut, camp.date_cloture, ctx.dateRef),
      prochaineEtape: camp.statut === "annulee" ? null : prochaineEtape(x.statut, !!x.vu_le, o.personnes.get(x.id_evaluateur)?.profil === "MANAGER"),
      joursSansAction: camp.statut === "annulee" ? null : joursSansAction(x.statut, x.modifie_le, ctx.dateRef),
      derniereAction: x.modifie_le ? String(x.modifie_le).slice(0, 10) : null,
      frise: frise({ creeLe: x.cree_le, premierEnregistrement: premier.get(x.id) ?? null, soumisLe: x.soumis_le, vuLe: x.vu_le, finaliseLe: x.finalise_le }),
    };
  }).sort((p, q) => p.evalue.localeCompare(q.evalue, "fr"));
  const parManager = new Map<number, { restants: number; total: number }>();
  for (const l of lignes) {
    if (l.statut === "non_realise_depart" || l.statut === "annule") continue;
    const m = parManager.get(l.evaluateurId) ?? { restants: 0, total: 0 };
    m.total++; if (l.statut !== "signe") m.restants++;
    parManager.set(l.evaluateurId, m);
  }
  const managersIncomplets = [...parManager.entries()].filter(([, v]) => v.restants > 0)
    .map(([idm, v]) => ({ id: idm, nom: nomDe(o, idm), ...v })).sort((p, q) => q.restants - p.restants || p.nom.localeCompare(q.nom, "fr"));
  const comptage: Comptage = {
    total: lignes.length, commences: lignes.filter((l) => l.statut !== "brouillon").length, signes: lignes.filter((l) => l.statut === "signe").length,
  };
  const campagne = resume(camp, lignes, ctx.dateRef);
  const motif = (MOTIFS_ANNULATION as readonly string[]).includes(camp.motif_annulation ?? "") ? (camp.motif_annulation as MotifAnnulation) : null;
  return {
    statut: "ok",
    suivi: {
      campagne, lignes, managersIncomplets, comptage,
      peutSupprimer: campagne.etat !== "annulee" && comptage.commences === 0,
      peutAnnuler: campagne.etat !== "annulee" && campagne.lancee,
      annulation: camp.statut === "annulee" && motif ? { le: camp.annulee_le ?? "", motif, motifLibelle: LIBELLE_MOTIF[motif], complement: camp.complement_annulation ?? null } : null,
    },
  };
}

// ---------------------------------------------------------------------------
// RG-ENT-22 : suppression ou annulation (RH_ADMIN, vue RH), après confirmation recalculée par la base
// ---------------------------------------------------------------------------
/** Confirmation reçue : les trois nombres affichés à l'écran. La base les compare à ses propres comptes (un chiffre falsifié est refusé). */
function lireConfirmation(brut: unknown): Comptage | null {
  if (typeof brut !== "object" || brut === null) return null;
  const c = brut as Record<string, unknown>;
  const n = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 100000 ? x : null);
  const total = n(c.total), commences = n(c.commences), signes = n(c.signes);
  return total === null || commences === null || signes === null ? null : { total, commences, signes };
}

export async function supprimerCampagne(ctx: CtxRec, id: unknown, confirmation: unknown): Promise<{ statut: "ok"; entretiens: number } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_supprimer"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_supprimer", null); return refuse; }
  if (!(await limiter(ctx, "campagne_action", 10))) return echec("ENT_TROP_DE_DEMANDES");
  const conf = lireConfirmation(confirmation);
  if (!conf) return echec("ENT_CONFIRMATION");
  const r = await rpc("ent_supprimer_campagne", { p_id: id, p_confirmation: conf, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_supprimer", null), refuse) : echec(r.code);
  return { statut: "ok", entretiens: Number(r.entretiens) };
}

export async function annulerCampagne(
  ctx: CtxRec, id: unknown, saisie: { motif?: unknown; complement?: unknown; confirmation?: unknown },
): Promise<{ statut: "ok"; annules: number; signes: number } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_annuler"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_annuler", null); return refuse; }
  if (!(await limiter(ctx, "campagne_action", 10))) return echec("ENT_TROP_DE_DEMANDES");
  if (typeof saisie.motif !== "string" || !(MOTIFS_ANNULATION as readonly string[]).includes(saisie.motif)) return echec("ENT_VALIDATION", { champs: { motif: "Choisis un motif dans la liste." } });
  const complement = typeof saisie.complement === "string" ? saisie.complement.trim() : saisie.complement == null ? "" : null;
  if (complement === null || complement.length > COMPLEMENT_MAX) return echec("ENT_VALIDATION", { champs: { complement: `Le complément fait ${COMPLEMENT_MAX} caractères au plus.` } });
  const conf = lireConfirmation(saisie.confirmation);
  if (!conf) return echec("ENT_CONFIRMATION");
  const r = await rpc("ent_annuler_campagne", { p_id: id, p_motif: saisie.motif, p_complement: complement || null, p_confirmation: conf, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_annuler", null), refuse) : echec(r.code);
  return { statut: "ok", annules: Number(r.annules), signes: Number(r.signes) };
}

/**
 * RG-ENT-24 : relancer les évaluateurs en retard (RH_ADMIN, vue RH). Une relance par évaluateur (pas par entretien), avec le nombre d'entretiens
 * non signés ; au plus une par évaluateur, par campagne et par jour. Aucun courriel. Les évaluateurs et les nombres sont calculés par la base.
 */
export async function relancerEvaluateurs(ctx: CtxRec, id: unknown, evaluateurs?: unknown): Promise<{ statut: "ok"; envoyees: number; deja: number } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_relancer"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_relancer", null); return refuse; }
  if (!(await limiter(ctx, "campagne_relancer", 10))) return echec("ENT_TROP_DE_DEMANDES");
  // C-04 (RG-ENT-60) : sélection facultative ; le serveur ne relance que des évaluateurs de CETTE campagne, en retard
  const choix = Array.isArray(evaluateurs) && evaluateurs.every((x) => Number.isInteger(x)) ? (evaluateurs as number[]) : null;
  if (evaluateurs !== undefined && (choix === null || choix.length === 0)) { await tracerRefus(ctx, "campagne_relancer", null); return refuse; }
  const r = choix
    ? await rpc("ent_relancer_evaluateurs_selection", { p_campagne: id, p_jour: ctx.dateRef, p_evaluateurs: choix, p_auteur: ctx.moi.id, p_libelle: ctx.libelle })
    : await rpc("ent_relancer_evaluateurs", { p_campagne: id, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_relancer", null), refuse) : echec(r.code);
  return { statut: "ok", envoyees: Number(r.envoyees), deja: Number(r.deja) };
}

/**
 * D-496, RG-ENT-24 (précision, Pilotage des entretiens) : relancer UN évaluateur depuis « À relancer en premier ». Le serveur retrouve lui-même les campagnes lancées dont la clôture
 * est dépassée et où cet évaluateur a des entretiens non signés (le navigateur n'envoie que son identifiant), puis réutilise la relance par évaluateur : une par campagne et par jour.
 */
export async function relancerUnEvaluateur(ctx: CtxRec, evaluateur: unknown): Promise<{ statut: "ok"; envoyees: number; deja: number } | { statut: "aucune" } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_relancer"))) return refuse;
  if (typeof evaluateur !== "number" || !Number.isInteger(evaluateur) || evaluateur <= 0) { await tracerRefus(ctx, "campagne_relancer", null); return refuse; }
  if (!(await limiter(ctx, "campagne_relancer", 10))) return echec("ENT_TROP_DE_DEMANDES");
  const a = admin();
  const e = await a.from("entretiens").select("campagne_id").eq("id_evaluateur", evaluateur).in("statut", ["brouillon", "en_cours", "soumis"]).limit(5000);
  if (e.error) return echec("ENT_ERREUR");
  const ids = [...new Set((e.data ?? []).map((x) => x.campagne_id as string))];
  if (ids.length === 0) return { statut: "aucune" };
  const c = await a.from("campagnes_entretien").select("id, statut, date_cloture").in("id", ids).limit(200);
  if (c.error) return echec("ENT_ERREUR");
  let envoyees = 0, deja = 0, tentees = 0;
  for (const k of (c.data ?? []).filter((x) => x.statut === "lancee" && String(x.date_cloture).slice(0, 10) < ctx.dateRef)) {
    const r = await rpc("ent_relancer_evaluateurs_selection", { p_campagne: k.id, p_jour: ctx.dateRef, p_evaluateurs: [evaluateur], p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
    if (!r.ok) { if (r.code === "ENT_RESERVE_RH") { await tracerRefus(ctx, "campagne_relancer", null); return refuse; } continue; }
    tentees++; envoyees += Number(r.envoyees); deja += Number(r.deja);
  }
  return tentees === 0 ? { statut: "aucune" } : { statut: "ok", envoyees, deja };
}

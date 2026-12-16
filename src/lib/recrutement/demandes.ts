/**
 * D-244 (M5) : demande de recrutement du manager (écart au CDC §7.1, validé par Elsa PAYAN le 04/12/2026). SERVEUR UNIQUEMENT.
 * RG-REC-DEM-01 à 04 : le manager (vue manager) dépose, voit et annule SES demandes ; le RH (vue RH) voit toutes les demandes, accepte ou refuse
 * (motif obligatoire au refus) ; à l'acceptation l'offre est créée en brouillon avec les infos du manager (D-249), le RH la complète. Tout autre rôle ou vue reçoit le même refus neutre, tracé.
 * Le navigateur n'envoie que ses choix : l'auteur, le statut et les dates viennent du serveur ; écriture = fonction SQL (statut + trace en une opération).
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { CODES_SERVICE, TYPES_CONTRAT } from "./regles";
import { lireSaisieCdd, motifCdd, validerCdd, type ValeursCdd } from "./cdd-regles";
import { nomsSalaries, salarieAutorise } from "./salaries-remplacables";
import { managersReservesAutres, rhPeutTraiter } from "./demandes-referent";
import { validerProposition, type PropositionOffre } from "./demande-proposition-regles";

import type { StatutDemande } from "./libelles-demandes";
export { LIBELLE_STATUT_DEMANDE, type StatutDemande } from "./libelles-demandes";

export interface DemandeVue {
  id: string; intitule: string; codeService: string | null; nbPostes: number; typeContrat: string | null; justification: string;
  statut: StatutDemande; motifDecision: string | null; creeLe: string;
  /** D-327 : motif légal, dates et précision du CDD (manager auteur et RH seulement), sinon absent. */ cdd?: CddVue | null;
  /** D-249 : offre (brouillon) créée à l'acceptation, à compléter par le RH. */ offreId: string | null; offreStatut: string | null;
  /** RH seulement : le manager qui a déposé la demande. */ managerNom: string | null;
  /** D-424 : offre rédigée par le manager (profil, compétences, questions), visible du manager auteur et du RH. */ proposition: PropositionOffre | null;
}
export interface CddVue { motif: string; dateDebut: string; dateFin: string | null; precision: string | null; /** D-428 : salarié remplacé (identifiant, nom) pour un motif de remplacement. */ salarieId?: number | null; salarieNom?: string | null }
export interface SaisieDemande { intitule: string; codeService: string; nbPostes: string; typeContrat: string; justification: string }

const estManager = (ctx: CtxRec) => ctx.moi.profil === "MANAGER" && ctx.vue === "manager";

/** Contrôles de saisie (RG-REC-DEM-02) : fonction pure, réutilisée par le test. */
export function validerDemande(brut: Record<string, unknown>): { ok: true; v: { intitule: string; code_service: string; nb_postes: number; type_contrat: string; justification: string }; cdd: ValeursCdd | null } | { ok: false; champs: Record<string, string> } {
  const t = (k: string) => (typeof brut[k] === "string" ? (brut[k] as string).trim() : "");
  const champs: Record<string, string> = {};
  let justification = t("justification");
  const intitule = t("intitule"), codeService = t("codeService"), typeContrat = t("typeContrat");
  const nb = Number(t("nbPostes") || "1");
  if (intitule.length < 3 || intitule.length > 100) champs.intitule = "Indique l'intitulé du poste (3 à 100 caractères).";
  if (!Number.isInteger(nb) || nb < 1 || nb > 20) champs.nbPostes = "Indique un nombre de postes entre 1 et 20.";
  if (codeService && !(CODES_SERVICE as readonly string[]).includes(codeService)) champs.codeService = "Choisis un service de la liste.";
  if (typeContrat && !(TYPES_CONTRAT as readonly string[]).includes(typeContrat)) champs.typeContrat = "Choisis un type de contrat de la liste.";
  // D-327 : pour un CDD, motif légal et dates sont obligatoires (ils sont repris dans l'offre puis le contrat)
  let cdd: ValeursCdd | null = null;
  if (typeContrat === "CDD") { const c = validerCdd(lireSaisieCdd(brut)); if (c.valeurs) cdd = c.valeurs; else Object.assign(champs, c.erreurs); }
  // D-421 (Elsa PAYAN, 14/12) : pour un CDD, « Précision du motif » remplace « Pourquoi ce besoin ? » (un seul champ) : la justification enregistrée en est reprise
  if (cdd && justification.length < 10) justification = [motifCdd(cdd.motif)?.libelle, cdd.precision].filter(Boolean).join(" : ").slice(0, 1000);
  if (justification.length < 10 || justification.length > 1000) champs.justification = "Explique le besoin en 10 à 1 000 caractères.";
  if (Object.keys(champs).length) return { ok: false, champs };
  return { ok: true, v: { intitule, code_service: codeService, nb_postes: nb, type_contrat: typeContrat, justification }, cdd };
}

export async function creerDemande(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!estManager(ctx)) { await tracerRefus(ctx, "demande_creer:reserve_manager", null, null); return refuse; }
  const r = validerDemande(brut && typeof brut === "object" ? (brut as Record<string, unknown>) : {});
  if (!r.ok) return echec("REC_DEMANDE_VALEUR", { champs: r.champs, message: "Corrige les champs signalés." });
  // D-428 : le salarié remplacé doit faire partie de l'équipe du manager (relu côté serveur, jamais le seul filtre d'affichage)
  if (r.cdd?.salarie_remplace != null && !(await salarieAutorise(ctx, r.cdd.salarie_remplace))) { await tracerRefus(ctx, "demande_creer:salarie_hors_equipe", null, null); return echec("REC_DEMANDE_VALEUR", { champs: { cddSalarie: "Choisis un salarié de ton équipe dans la liste." }, message: "Corrige les champs signalés." }); }
  // D-424 : proposition d'offre du manager (facultative), contrôlée avant toute écriture
  const prop = validerProposition((brut as Record<string, unknown> | null)?.proposition);
  if (!prop.ok) return echec("REC_DEMANDE_VALEUR", { champs: prop.champs, message: "Corrige les champs signalés." });
  const res = r.cdd
    ? await rpc("rec_demande_creer_cdd", { p_manager: ctx.moi.id, p_libelle: ctx.libelle, p_v: r.v, p_cdd: r.cdd })
    : await rpc("rec_demande_creer", { p_manager: ctx.moi.id, p_libelle: ctx.libelle, p_v: r.v });
  if (!res.ok) return echec(String(res.code));
  if (prop.v) {
    const p = await rpc("rec_demande_proposer", { p_id: String(res.id), p_manager: ctx.moi.id, p_prop: prop.v });
    if (!p.ok) return echec(String(p.code));
  }
  return { statut: "ok", id: String(res.id) };
}

export async function listeDemandes(ctx: CtxRec): Promise<{ statut: "ok"; rh: boolean; demandes: DemandeVue[] } | Refus> {
  if (!ctx.estRh && !estManager(ctx)) { await tracerRefus(ctx, "demande_liste", null, null); return refuse; }
  const a = admin();
  let q = a.from("demandes_recrutement").select("id, id_manager, intitule, code_service, nb_postes, type_contrat, justification, statut, motif_decision, cree_le, offre_id, proposition").order("cree_le", { ascending: false }).limit(300);
  if (!ctx.estRh) q = q.eq("id_manager", ctx.moi.id); // le périmètre du manager vient de la session, jamais du navigateur
  // D-269 : le RH voit les demandes à traiter et celles qu'il a lui-même décidées ; celles décidées par une autre personne RH n'apparaissent pas.
  else {
    q = q.or(`statut.eq.en_attente,decide_par.eq.${Number(ctx.moi.id)}`);
    // D-580 : seules les demandes dont je suis le RH référent (ou sans référent actif) ; ce que j'ai décidé reste visible
    const reserves = await managersReservesAutres(ctx);
    if (reserves.length) q = q.or(`id_manager.not.in.(${reserves.join(",")}),decide_par.eq.${Number(ctx.moi.id)}`);
  }
  const { data, error } = await q;
  if (error) throw new Error("demandes");
  const lignes = data ?? [];
  const noms = new Map<number, string>();
  if (ctx.estRh && lignes.length) {
    const p = await a.from("collaborateurs").select("id_collaborateur, nom, prenom").in("id_collaborateur", [...new Set(lignes.map((x) => x.id_manager as number))]);
    if (p.error) throw new Error("managers");
    for (const x of p.data ?? []) noms.set(x.id_collaborateur, `${x.prenom} ${x.nom}`);
  }
  const offres = new Map<string, string>();
  const ids = [...new Set(lignes.map((x) => x.offre_id as string | null).filter((x): x is string => !!x))];
  if (ids.length) {
    const o = await a.from("offres_emploi").select("id, statut").in("id", ids);
    if (o.error) throw new Error("offres");
    for (const x of o.data ?? []) offres.set(x.id, x.statut);
  }
  // D-327 : lecture tolérante (la table n'existe qu'après la migration 35) ; le périmètre est déjà celui des demandes lues ci-dessus
  const cdds = new Map<string, CddVue>();
  if (lignes.length) {
    const c = await a.from("cdd_informations").select("demande_id, motif, date_debut, date_fin, precision, salarie_remplace").in("demande_id", lignes.map((x) => x.id as string));
    if (!c.error) {
      const noms = await nomsSalaries([...new Set((c.data ?? []).map((x) => x.salarie_remplace as number | null).filter((x): x is number => x != null))]);
      for (const x of c.data ?? []) cdds.set(x.demande_id as string, { motif: x.motif, dateDebut: x.date_debut, dateFin: x.date_fin ?? null, precision: x.precision ?? null, salarieId: x.salarie_remplace ?? null, salarieNom: x.salarie_remplace != null ? noms.get(x.salarie_remplace as number) ?? null : null });
    }
  }
  return {
    statut: "ok", rh: ctx.estRh,
    demandes: lignes.map((x) => ({
      cdd: cdds.get(x.id as string) ?? null, proposition: (x.proposition as PropositionOffre | null) ?? null,
      id: x.id, intitule: x.intitule, codeService: x.code_service, nbPostes: x.nb_postes, typeContrat: x.type_contrat, justification: x.justification,
      statut: x.statut as StatutDemande, motifDecision: x.motif_decision, creeLe: x.cree_le, offreId: x.offre_id ?? null, offreStatut: x.offre_id ? offres.get(x.offre_id) ?? null : null, managerNom: ctx.estRh ? noms.get(x.id_manager) ?? null : null,
    })),
  };
}

/** Nombre de demandes en attente (RH) : pour la carte « À faire ». Nombre seul. */
export async function nbDemandesEnAttente(ctx: CtxRec): Promise<number> {
  if (!ctx.estRh) return 0;
  let q = admin().from("demandes_recrutement").select("id", { count: "exact", head: true }).eq("statut", "en_attente");
  const reserves = await managersReservesAutres(ctx); // D-580 : compteur limité à mon périmètre de RH référent
  if (reserves.length) q = q.not("id_manager", "in", `(${reserves.join(",")})`);
  const { count, error } = await q;
  if (error) throw new Error("demandes");
  return count ?? 0;
}

export async function deciderDemande(ctx: CtxRec, id: unknown, decision: unknown, motif: unknown): Promise<{ statut: "ok"; offreId: string | null } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "demande_decider:reserve_rh", null, null); return refuse; }
  if (!idOpaque(id) || (decision !== "acceptee" && decision !== "refusee")) return refuse;
  const m = typeof motif === "string" ? motif.trim().slice(0, 500) : "";
  if (!(await demandeDansMonPerimetre(ctx, id))) { await tracerRefus(ctx, "demande_decider:autre_rh_referent", null, null); return refuse; } // D-580
  const res = await rpc("rec_demande_decider", { p_id: id, p_decision: decision, p_motif: m, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return res.ok ? { statut: "ok", offreId: res.offre_id ? String(res.offre_id) : null } : echec(String(res.code));
}

/** D-580 : la demande appartient-elle au périmètre de ce RH (référent, ou sans référent actif) ? Une demande inconnue ressemble à une demande hors périmètre. */
async function demandeDansMonPerimetre(ctx: CtxRec, id: string): Promise<boolean> {
  const d = await admin().from("demandes_recrutement").select("id_manager").eq("id", id).maybeSingle();
  if (d.error) throw new Error("demandes");
  return !!d.data && (await rhPeutTraiter(ctx, d.data.id_manager as number));
}

export async function annulerDemande(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!estManager(ctx) || !idOpaque(id)) { await tracerRefus(ctx, "demande_annuler:reserve_manager", null, null); return refuse; }
  const res = await rpc("rec_demande_annuler", { p_id: id, p_manager: ctx.moi.id, p_libelle: ctx.libelle });
  if (!res.ok && res.code === "REC_INTROUVABLE") return refuse; // la demande d'un autre manager ressemble à une demande inconnue
  return res.ok ? { statut: "ok" } : echec(String(res.code));
}

/** D-249 : décisions récentes (7 jours) sur MES demandes, pour la notification « À faire maintenant » du manager. Périmètre = session, jamais le navigateur. */
export interface DecisionDemandeVue { id: string; intitule: string; statut: "acceptee" | "refusee" | "offre_annulee"; motif: string | null }
export async function decisionsRecentesDemandes(ctx: CtxRec, jours = 7): Promise<DecisionDemandeVue[]> {
  if (!estManager(ctx)) return [];
  const depuis = new Date(Date.now() - jours * 86_400_000).toISOString();
  const { data, error } = await admin().from("demandes_recrutement").select("id, intitule, statut, motif_decision").eq("id_manager", ctx.moi.id).in("statut", ["acceptee", "refusee"]).gte("decide_le", depuis).order("decide_le", { ascending: false }).limit(20);
  if (error) throw new Error("demandes");
  const decisions: DecisionDemandeVue[] = (data ?? []).map((x) => ({ id: x.id, intitule: x.intitule, statut: x.statut as "acceptee" | "refusee", motif: x.motif_decision }));
  // D-380 : offre liée annulée par le RH (7 jours) : notification au manager (cloche seulement)
  const liees = await admin().from("demandes_recrutement").select("id, intitule, offre_id").eq("id_manager", ctx.moi.id).eq("statut", "acceptee").not("offre_id", "is", null);
  if (!liees.error && (liees.data ?? []).length) {
    const o = await admin().from("offres_emploi").select("id").in("id", (liees.data ?? []).map((x) => x.offre_id as string)).eq("statut", "annulee").gte("modifie_le", depuis);
    const annulees = new Set((o.data ?? []).map((x) => x.id as string));
    for (const x of liees.data ?? []) if (annulees.has(x.offre_id as string)) decisions.push({ id: x.id, intitule: x.intitule, statut: "offre_annulee", motif: null });
  }
  return decisions;
}

/**
 * D-251 : « Voir la demande » depuis une offre. Renvoie l'identifiant de la demande d'origine, ou null.
 * RH (vue RH) : toute demande ; manager (vue manager) : la sienne seulement ; autres : rien (pas de trace de refus, simple absence de lien).
 */
export async function demandeDeOffre(ctx: CtxRec, offreId: string): Promise<string | null> {
  if (!idOpaque(offreId) || (!ctx.estRh && !estManager(ctx))) return null;
  let q = admin().from("demandes_recrutement").select("id").eq("offre_id", offreId).limit(1);
  if (!ctx.estRh) q = q.eq("id_manager", ctx.moi.id);
  const { data, error } = await q;
  if (error) throw new Error("demandes");
  return data?.[0]?.id ?? null;
}

/** D-252 : offres que le RH peut relier à une demande (Brouillon ou Publiée, pas déjà reliées). RH seulement. */
export interface OffreReliable { id: string; libelle: string }
export async function offresReliables(ctx: CtxRec): Promise<OffreReliable[]> {
  if (!ctx.estRh) return [];
  const a = admin();
  const [o, d] = await Promise.all([
    a.from("offres_emploi").select("id, intitule, code_service, statut").in("statut", ["brouillon", "publiee"]).order("cree_le", { ascending: false }).limit(300),
    a.from("demandes_recrutement").select("offre_id").not("offre_id", "is", null),
  ]);
  if (o.error || d.error) throw new Error("offres");
  const prises = new Set((d.data ?? []).map((x) => x.offre_id as string));
  return (o.data ?? []).filter((x) => !prises.has(x.id)).map((x) => ({ id: x.id, libelle: `${x.intitule}${x.code_service ? ` · ${x.code_service}` : ""} · ${x.statut === "brouillon" ? "Brouillon" : "Publiée"}` }));
}

/** D-252 : relie une demande acceptée à une offre existante (RH seulement ; le serveur relit statut, liaison et offre). */
export async function relierDemande(ctx: CtxRec, id: unknown, offreId: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "demande_relier:reserve_rh", null, null); return refuse; }
  if (!idOpaque(id) || !idOpaque(offreId)) return refuse;
  if (!(await demandeDansMonPerimetre(ctx, id))) { await tracerRefus(ctx, "demande_relier:autre_rh_referent", null, null); return refuse; } // D-580
  const res = await rpc("rec_demande_relier", { p_id: id, p_offre: offreId, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!res.ok && res.code === "REC_INTROUVABLE") return refuse;
  return res.ok ? { statut: "ok" } : echec(String(res.code));
}

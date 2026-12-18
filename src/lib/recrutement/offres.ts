/**
 * Offres d'emploi (RG-REC-01 à 08). Lecture selon le rôle (liste blanche) ; écritures réservées au RH_ADMIN actif en vue RH.
 * Ordre : session, rôle relu en base, vue, droit (RH), validation de forme, puis seulement la base (fonctions rec_*).
 */
import { after } from "next/server";
import { publierPostOffre } from "./linkedin";
import { clePoste, dedoublonnerPostes } from "./postes-regles";
import { nettoyerQuestions } from "./questions-offre";
import { estActifLe } from "@/lib/absences/valideur";
import { conflitReaffectation } from "./interne";
import { admin, droitSurOffre, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { candidaturesAClore, type CandidatureAClore } from "./cloture";
import { clotureDepassee, champsManquantsPublication, MOTIF_A_PRECISER, lireCompetences, validerOffre, type Colonne, type SaisieOffre, type StatutOffre } from "./regles";

export interface PersonneChoix { id: number; nom: string; prenom: string; service: string }

/** Offre telle qu'envoyée au navigateur (liste blanche, RG-REC-07). Les champs « RH » ne sont jamais renseignés pour les autres rôles. */
export interface OffreVue {
  id: string;
  /** D-640 : numéro lisible OFF-AAAA-NNNN (généré par la base). */ numero?: string | null;
  intitule: string;
  codeService: string | null;
  typeContrat: string | null;
  niveau: string | null;
  description: string | null;
  profil: string | null;
  competences: string[];
  statut: StatutOffre;
  datePublication: string | null;
  dateCloture: string | null;
  clotureDepassee: boolean;
  managerNom: string | null;
  /** RH seulement */ posteReference: string | null;
  /** RH seulement */ idManager: number | null;
  /** RH seulement */ managerInactif: boolean;
  /** RH seulement : candidatures reçues (toutes colonnes) */ candidatures: number | null;
  /** D-238 (R1) : RH seulement : candidatures par étape (nombres seuls, jamais de nom) et refus au motif à préciser. */ etapes?: Record<string, number> | null; aPreciser?: number;
  /** Vrai si la personne peut ouvrir le Kanban de cette offre. */ kanban: boolean;
  /** D-205 : RH seulement : offre créée par la personne connectée (modifiable) ; sinon consultation seulement. */ mienne?: boolean;
  /** D-209 : RH seulement : nom de la personne RH qui gère l'offre (celle qui l'a créée). */ rhNom?: string | null;
  /** D-217 : RH seulement : la personne RH qui gère l'offre est inactive (l'offre peut être reprise par une autre personne RH). */ rhInactif?: boolean;
}

type LigneOffre = {
  id: string; numero?: string | null; intitule: string; code_service: string | null; type_contrat: string | null; niveau_classification: string | null;
  description: string | null; profil_recherche: string | null; competences: string[]; poste_reference: string | null; id_manager: number | null;
  statut: StatutOffre; date_publication: string | null; date_cloture: string | null; cree_par?: number | null;
};
const COLONNES_OFFRE = "id, numero, intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences, poste_reference, id_manager, statut, date_publication, date_cloture, cree_par";

async function personnes(ids: number[]): Promise<Map<number, { nom: string; prenom: string; actif: (jour: string) => boolean }>> {
  const m = new Map<number, { nom: string; prenom: string; actif: (jour: string) => boolean }>();
  if (!ids.length) return m;
  const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").in("id_collaborateur", ids);
  if (error) throw new Error("personnes");
  for (const p of data ?? []) m.set(p.id_collaborateur, { nom: p.nom, prenom: p.prenom, actif: (j) => estActifLe({ dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }, j) });
  return m;
}

/** Managers actifs choisissables (RG-REC-06 point 1). Champs minimaux. */
export async function managersActifs(ctx: CtxRec): Promise<PersonneChoix[]> {
  if (!ctx.estRh) return [];
  const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom, code_service, date_embauche, date_fin_contrat").eq("profil_acces", "MANAGER").limit(500);
  if (error) throw new Error("managers");
  return (data ?? [])
    .filter((p) => estActifLe({ dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }, ctx.dateRef))
    .map((p) => ({ id: p.id_collaborateur, nom: p.nom, prenom: p.prenom, service: p.code_service }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

export type ReponseListe = { statut: "ok"; rh: boolean; offres: OffreVue[] } | Refus;

/**
 * Liste des offres. RH (vue RH) : toutes, avec le nombre de candidatures reçues. Manager en vue manager (« Mes offres », D-117) : SES offres rattachées
 * (Publiées, Pourvues, Annulées) avec le lien vers son Kanban. Les autres : les offres Publiées (lecture seule, sans candidats).
 */
export async function listeOffres(ctx: CtxRec): Promise<ReponseListe> {
  const { data, error } = await admin().from("offres_emploi").select(COLONNES_OFFRE).order("cree_le", { ascending: false }).limit(500);
  if (error) throw new Error("offres");
  const lignes = (data ?? []) as LigneOffre[];
  // D-117 : un manager en vue manager (entrée « Mes offres ») ne voit que les offres qui lui sont RATTACHÉES (RG-REC-08), jamais celles d'un autre manager ;
  // les offres publiées de l'entreprise se lisent dans « Offres ouvertes » de son profil collaborateur (vue collaborateur).
  const managerEnVue = ctx.moi.profil === "MANAGER" && ctx.vue === "manager";
  const visibles = lignes.filter((o) => {
    if (ctx.estRh) return true;
    if (managerEnVue) return o.id_manager === ctx.moi.id && o.statut !== "brouillon";
    if (o.statut === "publiee") return true;
    return ctx.moi.profil === "MANAGER" && ctx.vue === "manager" && o.id_manager === ctx.moi.id && (o.statut === "pourvue" || o.statut === "annulee");
  });
  // D-212 (rapidité) : personnes et comptes de candidatures sont lus en parallèle
  const [pers, compte] = await Promise.all([
    personnes([...new Set(visibles.flatMap((o) => [o.id_manager, ctx.estRh ? (o.cree_par ?? null) : null]).filter((x): x is number => x !== null))]),
    (async () => {
      const m = new Map<string, number>();
      const e = new Map<string, Record<string, number>>();
      const ap = new Map<string, number>();
      if (!ctx.estRh) return { m, e, ap };
      const { data: c, error: e2 } = await admin().from("candidatures").select("offre_id, colonne, motif_refus").limit(20000);
      if (e2) throw new Error("compte");
      for (const x of c ?? []) {
        m.set(x.offre_id, (m.get(x.offre_id) ?? 0) + 1);
        const par = e.get(x.offre_id) ?? {};
        par[x.colonne] = (par[x.colonne] ?? 0) + 1;
        e.set(x.offre_id, par);
        if (x.colonne === "Refusé" && x.motif_refus === MOTIF_A_PRECISER) ap.set(x.offre_id, (ap.get(x.offre_id) ?? 0) + 1);
      }
      return { m, e, ap };
    })(),
  ]);
  return { statut: "ok", rh: ctx.estRh, offres: visibles.map((o) => versVue(ctx, o, pers, compte.m, compte.e.get(o.id) ?? {}, compte.ap.get(o.id) ?? 0)) };
}

function versVue(ctx: CtxRec, o: LigneOffre, pers: Awaited<ReturnType<typeof personnes>>, compte: Map<string, number>, etapes: Record<string, number> = {}, aPreciser = 0): OffreVue {
  const m = o.id_manager !== null ? pers.get(o.id_manager) : undefined;
  const manager = ctx.moi.profil === "MANAGER" && ctx.vue === "manager" && o.id_manager === ctx.moi.id && o.statut !== "brouillon";
  return {
    id: o.id, numero: o.numero ?? null, intitule: o.intitule, codeService: o.code_service, typeContrat: o.type_contrat, niveau: o.niveau_classification,
    description: o.description, profil: o.profil_recherche, competences: o.competences, statut: o.statut,
    datePublication: o.date_publication, dateCloture: o.date_cloture, clotureDepassee: clotureDepassee(o.statut, o.date_cloture, ctx.dateRef),
    managerNom: m ? `${m.prenom} ${m.nom}` : null,
    posteReference: ctx.estRh ? o.poste_reference : null,
    idManager: ctx.estRh ? o.id_manager : null,
    managerInactif: ctx.estRh && o.id_manager !== null && !!m && !m.actif(ctx.dateRef),
    candidatures: ctx.estRh ? compte.get(o.id) ?? 0 : null,
    etapes: ctx.estRh ? etapes : null, aPreciser: ctx.estRh ? aPreciser : 0,
    kanban: ctx.estRh || manager,
    // D-205 : une offre est « à moi » (modifiable) si c'est moi, RH, qui l'ai créée ; les autres offres se consultent seulement
    mienne: ctx.estRh && o.cree_par === ctx.moi.id,
    rhInactif: ctx.estRh && !!o.cree_par && o.cree_par !== ctx.moi.id && (o.statut === "brouillon" || o.statut === "publiee") && !!pers.get(o.cree_par) && !pers.get(o.cree_par)!.actif(ctx.dateRef),
    rhNom: ctx.estRh && o.cree_par ? (() => { const r = pers.get(o.cree_par); return r ? `${r.prenom} ${r.nom}` : null; })() : null,
  };
}

/** Une offre pour sa fiche en lecture (RG-REC-07) : Brouillon pour le RH seul ; Pourvue/Annulée pour le RH et le manager rattaché. */
export async function ficheOffre(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; offre: OffreVue } | Refus> {
  if (!idOpaque(id)) return refuse;
  const { data, error } = await admin().from("offres_emploi").select(COLONNES_OFFRE).eq("id", id).maybeSingle();
  if (error) throw new Error("offre");
  const o = data as LigneOffre | null;
  const manager = !!o && ctx.moi.profil === "MANAGER" && ctx.vue === "manager" && o.id_manager === ctx.moi.id && o.statut !== "brouillon";
  // D-266 : une offre publiée n'est lisible que du RH, du manager rattaché, ou d'une personne qui agit EN VUE COLLABORATEUR (pour postuler) ; un manager en vue manager non rattaché est refusé
  const commeCollaborateur = !!o && o.statut === "publiee" && ctx.vue === "collaborateur";
  if (!o || !(ctx.estRh || commeCollaborateur || manager)) {
    await tracerRefus(ctx, "offre_page", idOpaque(id) ? id : null, null);
    return refuse;
  }
  const pers = await personnes([o.id_manager, ctx.estRh ? (o.cree_par ?? null) : null].filter((x): x is number => x !== null));
  return { statut: "ok", offre: versVue(ctx, o, pers, new Map()) };
}

// ---------------------------------------------------------------------------
// Écritures (RH_ADMIN actif, vue RH)
// ---------------------------------------------------------------------------
/** D-205 : le RH ne modifie, ne publie, n'annule et ne rouvre que SES offres (celles qu'il a créées) ; il consulte les autres. Contrôlé ici, jamais par le seul masquage de boutons. */
async function offreDeMoi(ctx: CtxRec, id: string): Promise<boolean> {
  const { data, error } = await admin().from("offres_emploi").select("cree_par").eq("id", id).maybeSingle();
  if (error) throw new Error("offre");
  return !!data && data.cree_par === ctx.moi.id;
}
async function refuserSiAutrui(ctx: CtxRec, id: string): Promise<boolean> {
  if (await offreDeMoi(ctx, id)) return false;
  await tracerRefus(ctx, "offre_ecriture_autrui", id, null);
  return true;
}

const texteOuNull = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

/** Lecture tolérante de la saisie du navigateur : rien n'est cru, tout est revalidé. */
export function lireSaisieOffre(brut: Record<string, unknown>): SaisieOffre {
  const m = typeof brut.idManager === "string" && /^\d{1,6}$/.test(brut.idManager) ? Number(brut.idManager) : null;
  return {
    intitule: typeof brut.intitule === "string" ? brut.intitule.trim() : "",
    codeService: texteOuNull(brut.codeService), typeContrat: texteOuNull(brut.typeContrat), niveau: texteOuNull(brut.niveau),
    description: texteOuNull(brut.description), profil: texteOuNull(brut.profil),
    competences: typeof brut.competences === "string" ? lireCompetences(brut.competences) : [],
    posteReference: texteOuNull(brut.posteReference), idManager: m, dateCloture: texteOuNull(brut.dateCloture),
  };
}

export type ReponseOffre = { statut: "ok"; id: string; avertissements: string[] } | Refus | Echec;

/** Création (id = null, en brouillon) ou modification d'une offre Brouillon ou Publiée (RG-REC-01, 05, 06). */
export async function enregistrerOffre(ctx: CtxRec, id: unknown, brut: Record<string, unknown>): Promise<ReponseOffre> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (id !== null && !idOpaque(id)) return refuse;
  if (id !== null && (await refuserSiAutrui(ctx, id))) return refuse;
  const s = lireSaisieOffre(brut);
  const champs = validerOffre(s);
  // D-204 : questions personnalisées (facultatives) : forme vérifiée AVANT toute écriture
  const questions = nettoyerQuestions(brut.questions);
  if (!questions) champs.questions = "Une question n'est pas valide : 5 au plus, 200 caractères chacune ; une question à choisir propose de 2 à 6 réponses.";
  let existante: LigneOffre | null = null;
  if (id !== null) {
    const { data, error } = await admin().from("offres_emploi").select(COLONNES_OFFRE).eq("id", id).maybeSingle();
    if (error) throw new Error("offre");
    if (!data) return refuse;
    existante = data as LigneOffre;
    if (existante.statut === "pourvue" || existante.statut === "annulee") return echec("REC_OFFRE_FIGEE");
  }
  const publication = existante?.date_publication ?? ctx.dateRef;
  if (s.dateCloture && !champs.dateCloture && s.dateCloture < publication) champs.dateCloture = `La date de clôture (${s.dateCloture.split("-").reverse().join("/")}) est avant la date de publication (${publication.split("-").reverse().join("/")}). Choisis une date de clôture à partir de cette date.`;
  const avertissements: string[] = [];
  if (s.idManager !== null) {
    const p = await admin().from("collaborateurs").select("id_collaborateur, profil_acces, code_service, date_embauche, date_fin_contrat").eq("id_collaborateur", s.idManager).maybeSingle();
    if (p.error) throw new Error("manager");
    const d = p.data;
    if (!d || d.profil_acces !== "MANAGER" || !estActifLe({ dateEmbauche: d.date_embauche, dateFin: d.date_fin_contrat }, ctx.dateRef)) {
      champs.idManager = "Choisis un manager actif. Cette personne n'est pas un manager en activité.";
    } else if (s.codeService && d.code_service !== s.codeService) avertissements.push("Le manager appartient à un autre service. Tu peux continuer.");
  }
  if (Object.keys(champs).length) return echec("REC_VALIDATION", { champs });
  // D-115 NC-1 : pas de réaffectation vers un manager candidat, ni supérieur ou subordonné d'un candidat dont la candidature n'est pas terminée
  if (existante && s.idManager !== null && s.idManager !== existante.id_manager) {
    const conflit = await conflitReaffectation(existante.id, s.idManager, ctx.dateRef);
    if (conflit) { await tracerRefus(ctx, "offre_reaffectation_conflit", existante.id, null); return echec(conflit); }
  }
  if (existante?.statut === "publiee") {
    const manquants = champsManquantsPublication(s);
    if (manquants.length) return echec("REC_CHAMPS_MANQUANTS", { manquants, message: `Une offre publiée doit rester complète : il manque ${manquants.join(", ")}. Rien n'a été modifié.` });
  }
  const r = await rpc("rec_enregistrer_offre", {
    p_id: id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
    p_v: {
      intitule: s.intitule, code_service: s.codeService, type_contrat: s.typeContrat, niveau_classification: s.niveau, description: s.description,
      profil_recherche: s.profil, competences: s.competences, poste_reference: s.posteReference, id_manager: s.idManager === null ? "" : String(s.idManager),
      date_cloture: s.dateCloture ?? "",
    },
  });
  if (!r.ok) return echec(r.code);
  if (brut.questions !== undefined) {
    const q = await rpc("rec_definir_questions", { p_offre: String(r.id), p_questions: questions ?? [], p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
    if (!q.ok) return echec(q.code);
  }
  return { statut: "ok", id: String(r.id), avertissements };
}

/** Publication : tous les champs obligatoires (RG-REC-01 pt 2), manager actif (RG-REC-06), date du jour inscrite par la base (RG-REC-03). */
export async function publierOffre(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (!idOpaque(id)) return refuse;
  if (await refuserSiAutrui(ctx, id)) return refuse;
  const { data, error } = await admin().from("offres_emploi").select(COLONNES_OFFRE).eq("id", id).maybeSingle();
  if (error) throw new Error("offre");
  if (!data) return refuse;
  const o = data as LigneOffre;
  if (o.statut !== "brouillon") return echec("REC_TRANSITION_OFFRE");
  const manquants = champsManquantsPublication({
    intitule: o.intitule, codeService: o.code_service, typeContrat: o.type_contrat, niveau: o.niveau_classification, description: o.description,
    profil: o.profil_recherche, competences: o.competences, posteReference: o.poste_reference, idManager: o.id_manager, dateCloture: o.date_cloture,
  });
  if (manquants.length) return echec("REC_CHAMPS_MANQUANTS", { manquants, message: `Pour publier, il manque : ${manquants.join(", ")}. L'offre reste en brouillon.` });
  const r = await rpc("rec_publier_offre", { p_id: id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return echec(r.code);
  // D-570 (RG-REC-173) : post LinkedIn après la réponse ; un échec ne touche jamais la publication de l'offre (RG-REC-174)
  try { after(() => publierPostOffre(id).then(() => undefined, () => undefined)); } catch { /* hors requête (tests) : pas de post */ }
  return { statut: "ok" };
}

export async function annulerOffre(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; cartesClose: number } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (!idOpaque(id)) return refuse;
  if (await refuserSiAutrui(ctx, id)) return refuse;
  const r = await rpc("rec_annuler_offre", { p_id: id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok", cartesClose: Number(r.cartes_closes ?? 0) } : r.code === "REC_INTROUVABLE" ? refuse : echec(r.code);
}

/**
 * D-217 : reprise d'une ou plusieurs offres dont la personne RH qui les gère est inactive. RH_ADMIN actif en vue RH ; le serveur relit tout (statut actif de l'ancienne
 * personne compris) : une offre d'un RH actif n'est jamais reprise. Le navigateur n'envoie que des identifiants.
 */
export async function reprendreOffres(ctx: CtxRec, ids: unknown): Promise<{ statut: "ok"; reprises: number } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 200 || !ids.every(idOpaque)) return echec("REC_REPRISE_VALEUR");
  const r = await rpc("rec_reprendre_offres", { p_ids: ids, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok", reprises: Number(r.reprises ?? 0) } : echec(r.code);
}

/** D-176 : copie d'une offre (quel que soit son statut) en brouillon, RH_ADMIN en vue RH ; le serveur relit tout, le navigateur n'envoie que l'identifiant. */
export async function dupliquerOffre(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (!idOpaque(id)) return refuse;
  const r = await rpc("rec_dupliquer_offre", { p_id: id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok", id: String(r.id) } : r.code === "REC_INTROUVABLE" ? refuse : echec(r.code);
}

/** D-176 : rouvre une offre Pourvue ou Annulée (retour en « Publiée », date de clôture effacée) ; les candidatures déjà refusées ou intégrées ne changent pas. */
export async function rouvrirOffre(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (!idOpaque(id)) return refuse;
  if (await refuserSiAutrui(ctx, id)) return refuse;
  const r = await rpc("rec_rouvrir_offre", { p_id: id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : r.code === "REC_INTROUVABLE" ? refuse : echec(r.code);
}

/** Nombre de cartes actives, pour la confirmation d'annulation (RG-REC-15). */
export async function cartesActivesDe(ctx: CtxRec, id: unknown): Promise<number | null> {
  const d = await droitSurOffre(ctx, id, "offre_page");
  if (!d || d.acces !== "rh") return null;
  const { count, error } = await admin().from("candidatures").select("id", { count: "exact", head: true }).eq("offre_id", d.offre.id).in("colonne", ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"]);
  if (error) throw new Error("compte");
  return count ?? 0;
}

/**
 * Liste nominative pour la confirmation d'annulation (D-090, RG-REC-15) : prénom, nom et étape des candidatures actives, RH seulement
 * (même droit que le comptage et que l'annulation elle-même). Aucune autre donnée de la candidature.
 */
export async function candidaturesAClorePour(ctx: CtxRec, id: unknown): Promise<CandidatureAClore[] | null> {
  const d = await droitSurOffre(ctx, id, "offre_page");
  if (!d || d.acces !== "rh") return null;
  const { data, error } = await admin().from("candidatures").select("nom, prenom, colonne").eq("offre_id", d.offre.id).in("colonne", ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"]).limit(2000);
  if (error) throw new Error("liste_cloture");
  return candidaturesAClore((data ?? []).map((x) => ({ nom: x.nom as string, prenom: x.prenom as string, colonne: x.colonne as Colonne })));
}

/** Pour le formulaire de modification (RH seulement) : valeurs actuelles, y compris les champs RH. */
export async function offrePourEdition(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; offre: OffreVue; managers: PersonneChoix[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_page", null, null); return refuse; }
  const f = await ficheOffre(ctx, id);
  if (f.statut !== "ok") return f;
  if (!f.offre.mienne) { await tracerRefus(ctx, "offre_ecriture_autrui", f.offre.id, null); return refuse; }
  return { statut: "ok", offre: f.offre, managers: await managersActifs(ctx) };
}

/** Intitulés de poste existants (collaborateurs actifs) proposés comme poste de référence (RG-REC-19) : intitulés seulement. */
export async function postesDeReference(ctx: CtxRec): Promise<string[]> {
  if (!ctx.estRh) return [];
  const { data, error } = await admin().from("collaborateurs").select("intitule_poste, date_embauche, date_fin_contrat").limit(5000);
  if (error) throw new Error("postes");
  const s = new Set<string>();
  for (const p of data ?? []) if (estActifLe({ dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }, ctx.dateRef)) s.add(p.intitule_poste);
  // D-211 : les intitulés des offres déjà créées servent aussi de référence (on repart d'une offre existante)
  const o = await admin().from("offres_emploi").select("intitule").limit(2000);
  if (o.error) throw new Error("postes");
  for (const x of o.data ?? []) if (typeof x.intitule === "string" && x.intitule) s.add(x.intitule);
  // Postes ajoutés à la main par la RH (lecture tolérante tant que la migration 56 n'est pas appliquée)
  const ajoutes = await admin().from("postes_reference").select("intitule").limit(2000);
  if (!ajoutes.error) for (const x of ajoutes.data ?? []) if (typeof x.intitule === "string" && x.intitule) s.add(x.intitule);
  // D-630 : postes masqués de la liste par la RH (poste issu d'une offre ou d'un collaborateur : l'offre, elle, n'est jamais supprimée) ; lecture tolérante tant que la migration 65 n'est pas appliquée
  const masques = await admin().from("postes_reference_masques").select("cle").limit(2000);
  const cachees = new Set(masques.error ? [] : (masques.data ?? []).map((x) => String(x.cle)));
  return dedoublonnerPostes([...s]).filter((p) => !cachees.has(clePoste(p)));
}

/** Ajoute un poste de référence (RH, vue RH). Le poste existe déjà (même nom à la casse et aux accents près) : on le renvoie sans doublon. */
export async function ajouterPosteReference(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok"; intitule: string; postes: string[] } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  const intitule = typeof brut === "string" ? brut.replace(/\s+/g, " ").trim() : "";
  if (intitule.length < 2 || intitule.length > 120) return echec("REC_VALIDATION", { champs: { posteReference: "Saisis un intitulé de 2 à 120 caractères." } });
  const existants = await postesDeReference(ctx);
  const deja = existants.find((p) => clePoste(p) === clePoste(intitule));
  await admin().from("postes_reference_masques").delete().eq("cle", clePoste(intitule)); // D-630 : ré-ajouter un poste masqué le fait réapparaître
  if (!deja) {
    const r = await admin().from("postes_reference").insert({ intitule, cree_par: ctx.moi.id });
    if (r.error && r.error.code !== "23505") return echec("REC_ERREUR");
  }
  return { statut: "ok", intitule: deja ?? intitule, postes: await postesDeReference(ctx) };
}

/**
 * Supprime un poste de référence AJOUTÉ à la main (RH, vue RH). Aucune perte de données : les offres gardent leur texte « poste_reference » (pas de clé étrangère).
 * Un intitulé issu des collaborateurs ou des offres reste proposé tant que ces données existent : on le dit (`encoreProposee`).
 */
export async function supprimerPosteReference(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok"; postes: string[]; encoreProposee: boolean } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  const intitule = typeof brut === "string" ? brut.replace(/\s+/g, " ").trim() : "";
  if (intitule.length < 2 || intitule.length > 120) return echec("REC_VALIDATION", { champs: { posteReference: "Choisis un poste de référence de la liste." } });
  const l = await admin().from("postes_reference").select("id, intitule").limit(2000);
  if (l.error) return echec("REC_ERREUR");
  const lignes = (l.data ?? []).filter((x) => typeof x.intitule === "string" && clePoste(x.intitule) === clePoste(intitule));
  if (lignes.length) {
    const d = await admin().from("postes_reference").delete().in("id", lignes.map((x) => x.id));
    if (d.error) return echec("REC_ERREUR");
  }
  // D-630 : un poste issu d'une offre ou d'un collaborateur se MASQUE de la liste (l'offre et le collaborateur ne sont pas touchés, le déclencheur d'interdiction de suppression des offres reste en place)
  if (await postesDeReference(ctx).then((p) => p.some((x) => clePoste(x) === clePoste(intitule)))) {
    const m = await admin().from("postes_reference_masques").upsert({ cle: clePoste(intitule), intitule, masque_par: ctx.moi.id }, { onConflict: "cle" });
    if (m.error) return echec("REC_VALIDATION", { champs: { posteReference: "Ce poste ne peut pas être retiré de la liste pour l'instant. Réessaie dans un moment." } });
  }
  const postes = await postesDeReference(ctx);
  return { statut: "ok", postes, encoreProposee: postes.some((p) => clePoste(p) === clePoste(intitule)) };
}

export interface PreRemplissage {
  intitule: string; codeService: string | null; niveau: string | null; typeContrat: string | null; competences: string[];
  description: string | null; profil: string | null; idManager: number | null;
  questions: { libelle: string; genre: "choix" | "choix_multiple" | "texte"; options: string[]; obligatoire: boolean; attendue?: string | null }[];
}
const plusFrequent = (v: (string | null | undefined)[]): string | null => {
  const n = new Map<string, number>();
  for (const x of v) if (x) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

/**
 * D-211 : pré-remplissage de l'offre à partir du poste de référence (RH, vue RH) : service, niveau et compétences des collaborateurs qui occupent ce poste ; description, profil,
 * contrat, manager et questions de l'offre la plus récente du même intitulé. Aide à la saisie seulement : rien n'est enregistré, la personne modifie ce qui change.
 */
export async function preRemplirDepuisPoste(ctx: CtxRec, poste: unknown): Promise<{ statut: "ok"; modele: PreRemplissage } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (typeof poste !== "string" || poste.trim() === "" || poste.length > 120) return echec("REC_VALIDATION", { champs: { posteReference: "Choisis un poste de référence de la liste." } });
  const a = admin();
  const [c, o] = await Promise.all([
    a.from("collaborateurs").select("code_service, niveau_classification, competences_cles, date_embauche, date_fin_contrat").eq("intitule_poste", poste).limit(500),
    a.from("offres_emploi").select("id, intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences, id_manager").eq("intitule", poste).order("modifie_le", { ascending: false }).limit(1),
  ]);
  if (c.error || o.error) throw new Error("preremplissage");
  const titulaires = (c.data ?? []).filter((x) => estActifLe({ dateEmbauche: x.date_embauche, dateFin: x.date_fin_contrat }, ctx.dateRef));
  const offre = (o.data ?? [])[0] as null | { id: string; code_service: string | null; type_contrat: string | null; niveau_classification: string | null; description: string | null; profil_recherche: string | null; competences: string[] | null; id_manager: number | null };
  const competences = lireCompetences([...(offre?.competences ?? []), ...titulaires.map((x) => x.competences_cles ?? "")].join(","));
  const { questionsDeOffre } = await import("./questions-offre-serveur");
  const questions = offre ? (await questionsDeOffre(offre.id)).map((q) => ({ libelle: q.libelle, genre: q.genre, options: q.options, obligatoire: q.obligatoire, attendue: q.attendue ?? null })) : [];
  return {
    statut: "ok",
    modele: {
      intitule: poste, codeService: offre?.code_service ?? plusFrequent(titulaires.map((x) => x.code_service)), niveau: offre?.niveau_classification ?? plusFrequent(titulaires.map((x) => x.niveau_classification)),
      typeContrat: offre?.type_contrat ?? null, competences: competences.slice(0, 20), description: offre?.description ?? null, profil: offre?.profil_recherche ?? null,
      idManager: offre?.id_manager ?? null, questions,
    },
  };
}

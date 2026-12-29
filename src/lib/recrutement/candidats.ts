/**
 * Kanban et candidatures (RG-REC-09 à 16). Toutes les fonctions contrôlent d'abord le droit PAR OFFRE (droitSurOffre / droitSurCarte :
 * RH_ADMIN en vue RH ou manager rattaché en vue manager, jamais la ligne hiérarchique) AVANT de lire ou d'écrire une ligne.
 * Le Kanban n'envoie que : identifiant opaque, nom, prénom, date de candidature, source, colonne (liste blanche, RG-REC-09).
 */
import { competencesPourMatching } from "./analyse-cv";
import { correspondance } from "./correspondance";
import { estDateIso } from "@/lib/absences/calendrier";
import { dateDuJourParis } from "@/lib/import/outils";
import { cartesNonConsultees } from "@/lib/carriere/signaux";
import { texteCode } from "./messages";
import { envoyerMailAutomatique } from "./messages-candidat";
import { parcoursDeOffre } from "./parcours-offre";
import { etapeBornee } from "./parcours-regles";
import { positionCompetenceSensible } from "./mots";
import { admin, droitSurCarte, droitSurOffre, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import {
  avertissementJour, clotureDepassee, COLONNES, entreeDansEtape, estActive, estColonne, estEmailFictif, joursDansEtape, lireCompetences, MOTIFS_REFUS, MOTIF_A_PRECISER, trierCartes, validerCandidat,
  type Colonne, type StatutOffre,
} from "./regles";

export interface CarteVue { /** D-672 : même courriel ou même nom et prénom qu'une autre candidature de la même offre (à vérifier, jamais fusionné automatiquement). */ doublon?: boolean; /** D-660 : numéro lisible CAN-AAAA-NNNN (D-645), lu par Jules. */ numero?: string | null; /** D-382 : favori du manager de l'offre (le sien pour le manager, « un manager l'a marqué » pour le RH). */ favori?: boolean; id: string; nom: string; prenom: string; dateCandidature: string; source: string; colonne: Colonne; /** D-491 : numéro (à partir de 1) de l'entretien en cours, dans « Entretien planifié ». */ etapeEntretien?: number; /** Candidature interne : message du candidat (extrait sur la carte). */ message?: string | null; /** Site carrière (RG-CAR-14) : la personne connectée n'a pas encore ouvert cette fiche. */ nonConsultee?: boolean; /** D-188 : refus enregistré sans motif (« Motif à préciser »). */ motifAPreciser?: boolean; /** D-179 : pourcentage de correspondance des compétences avec l'offre (null : non calculable) ; aide à la lecture, jamais un classement. */ correspondance?: number | null; /** RG-REC-116 : jours depuis l'entrée dans l'étape active (calcul serveur) ; absent pour Intégré et Refusé. */ joursEtape?: number }

export interface KanbanVue {
  offre: { id: string; /** D-670 : numéro lisible OFF-AAAA-NNNN. */ numero?: string | null; intitule: string; statut: StatutOffre; clotureDepassee: boolean; datePublication: string | null; dateCloture: string | null; /** D-231 : récapitulatif du poste pour le tri. */ typeContrat?: string | null; niveau?: string | null; profil?: string | null; competences?: string[] };
  /** RH_ADMIN en vue RH : seul à pouvoir aller en « Offre envoyée » et « Intégré » (RG-REC-12). */
  estRh: boolean;
  /** Offre Publiée : saisie et mouvements possibles ; sinon lecture seule (RG-REC-02). */
  ouverte: boolean;
  /** D-206 : offre d'une autre personne du service RH : lecture seule (fiches candidats ouvertes, aucune écriture). */
  autrui?: boolean;
  cartes: CarteVue[];
  /** D-491 (RG-REC-161) : noms des entretiens du parcours de l'offre (un seul : « Entretien »). */
  etapesEntretien?: string[];
}

export type ReponseKanban = { statut: "ok"; kanban: KanbanVue } | Refus;

export async function kanbanDe(ctx: CtxRec, offreId: unknown): Promise<ReponseKanban> {
  const d = await droitSurOffre(ctx, offreId, "kanban_page");
  if (!d) return refuse;
  const a = admin();
  const autrui = d.acces === "rh" && d.offre.cree_par !== ctx.moi.id;
  // D-212 (rapidité) : l'offre et ses cartes sont lues ensemble
  const [o, c] = await Promise.all([
    a.from("offres_emploi").select("id, numero, intitule, statut, date_publication, date_cloture, competences, type_contrat, niveau_classification, profil_recherche").eq("id", d.offre.id).single(),
    a.from("candidatures").select("id, numero, email, nom, prenom, date_candidature, source, colonne, message_interne, competences, competences_cv, cv_type, cv_analyse_le, motif_refus").eq("offre_id", d.offre.id).limit(2000),
  ]);
  if (o.error || !o.data) throw new Error("offre");
  if (c.error) throw new Error("cartes");
  // D-197 : plus d'analyse de CV pendant le chargement du tableau (page rapide) : elle se fait en arrière-plan (actionAnalyserOffre) ; en attendant, les compétences déjà repérées ou déclarées servent
  const nouvelles = new Map<string, string[]>();
  // RG-REC-116 : l'historique des candidatures en étape active donne la date d'entrée dans l'étape (lu avec les non consultées)
  const actives = (c.data ?? []).filter((x) => estColonne(x.colonne) && estActive(x.colonne)).map((x) => x.id as string);
  // D-382 : lecture tolérante des favoris (table de la migration 43)
  const favoris = new Set<string>();
  { const f = await a.from("candidature_favoris").select("candidature_id, manager_id").in("candidature_id", (c.data ?? []).map((x) => x.id as string)); if (!f.error) for (const x of f.data ?? []) if (ctx.estRh || x.manager_id === ctx.moi.id) favoris.add(x.candidature_id as string); }
  const [nonConsultees, hist] = await Promise.all([
    cartesNonConsultees(ctx, (c.data ?? []).map((x) => ({ id: x.id as string, source: x.source as string }))),
    actives.length ? a.from("historique_candidature").select("candidature_id, colonne_arrivee, cree_le").in("candidature_id", actives).limit(20000) : Promise.resolve({ data: [], error: null }),
  ]);
  const evenements = new Map<string, { colonne_arrivee: string; cree_le: string }[]>();
  // Historique en panne : la date de candidature sert (la page ne tombe pas pour une mention indicative)
  for (const h of (hist.error ? [] : hist.data ?? []) as { candidature_id: string; colonne_arrivee: string; cree_le: string }[]) {
    const l = evenements.get(h.candidature_id) ?? [];
    l.push(h);
    evenements.set(h.candidature_id, l);
  }
  // D-491 : parcours et entretien en cours ; lecture tolérante (colonne absente avant la migration 59 : un seul entretien)
  const etapesEntretien = await parcoursDeOffre(d.offre.id).catch(() => ["Entretien"]);
  const etapeDe = new Map<string, number>();
  if (etapesEntretien.length > 1) { const e = await a.from("candidatures").select("id, etape_entretien").eq("offre_id", d.offre.id).eq("colonne", "Entretien planifié").limit(2000); if (!e.error) for (const x of e.data ?? []) etapeDe.set(x.id as string, etapeBornee(x.etape_entretien, etapesEntretien.length)); }
  const joursEtape = (id: string, colonne: Colonne, date: string) => (estActive(colonne) ? { joursEtape: joursDansEtape(entreeDansEtape(colonne, date, evenements.get(id) ?? []), ctx.dateRef) } : {});
  // D-672 : « Doublons possibles » : requête réelle sur le courriel ou le couple nom + prénom, au sein de l'offre
  const cle = (s: unknown) => String(s ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  const compte = new Map<string, number>();
  for (const x of c.data ?? []) for (const k of [x.email ? `m:${cle(x.email)}` : "", `n:${cle(x.nom)}|${cle(x.prenom)}`]) if (k) compte.set(k, (compte.get(k) ?? 0) + 1);
  const estDoublon = (x: { email?: unknown; nom: unknown; prenom: unknown }) => (x.email ? (compte.get(`m:${cle(x.email)}`) ?? 0) > 1 : false) || (compte.get(`n:${cle(x.nom)}|${cle(x.prenom)}`) ?? 0) > 1;
  const cartes = trierCartes((c.data ?? []).map((x): CarteVue => ({ id: x.id, numero: (x.numero as string | null) ?? null, nom: x.nom, prenom: x.prenom, dateCandidature: x.date_candidature, source: x.source, colonne: x.colonne as Colonne, ...(x.motif_refus === MOTIF_A_PRECISER ? { motifAPreciser: true } : {}), correspondance: correspondance((o.data.competences as string[] | null) ?? [], competencesPourMatching(x.competences as string[] | null, nouvelles.get(x.id as string) ?? (x.competences_cv as string[] | null))).pourcentage, ...(x.source === "Interne" ? { message: x.message_interne ?? null } : {}), ...(nonConsultees.has(x.id) ? { nonConsultee: true } : {}), ...(favoris.has(x.id as string) ? { favori: true } : {}), ...(estDoublon(x) ? { doublon: true } : {}), ...(etapeDe.has(x.id as string) ? { etapeEntretien: etapeDe.get(x.id as string) } : {}), ...joursEtape(x.id as string, x.colonne as Colonne, x.date_candidature as string) }))
    .map((x) => ({ ...x, dateCandidature: x.dateCandidature })));
  return {
    statut: "ok",
    kanban: {
      offre: { id: o.data.id, numero: (o.data.numero as string | null) ?? null, intitule: o.data.intitule, statut: o.data.statut, clotureDepassee: clotureDepassee(o.data.statut, o.data.date_cloture, ctx.dateRef), datePublication: o.data.date_publication, dateCloture: o.data.date_cloture, typeContrat: o.data.type_contrat ?? null, niveau: o.data.niveau_classification ?? null, profil: o.data.profil_recherche ?? null, competences: (o.data.competences as string[] | null) ?? [] },
      estRh: d.acces === "rh", ouverte: o.data.statut === "publiee" && !autrui, ...(autrui ? { autrui: true } : {}), cartes, etapesEntretien,
    },
  };
}

// ---------------------------------------------------------------------------
// Saisie d'une candidature (RG-REC-10, 16, 17)
// ---------------------------------------------------------------------------
export type ReponseSaisie = { statut: "ok"; id: string; avertissements: string[] } | Refus | Echec;

export async function saisirCandidat(ctx: CtxRec, offreId: unknown, brut: Record<string, unknown>): Promise<ReponseSaisie> {
  const d = await droitSurOffre(ctx, offreId, "candidat_saisie");
  if (!d) return refuse;
  const t = (k: string) => (typeof brut[k] === "string" ? (brut[k] as string).trim() : "");
  const s = {
    nom: t("nom"), prenom: t("prenom"), email: t("email"), telephone: t("telephone"), source: t("source"),
    dateCandidature: t("dateCandidature") || ctx.dateRef, competences: lireCompetences(t("competences")),
  };
  const champs = validerCandidat(s, ctx.dateRef);
  if (Object.keys(champs).length) return echec("REC_VALIDATION", { champs });
  // RG-FIL-16 : un libellé de compétence sensible refuse TOUTE la saisie ; le message ne répète jamais le mot ; le journal ne reçoit qu'un code.
  const sensible = positionCompetenceSensible(s.competences);
  if (sensible !== null) {
    await tracerRefus(ctx, "mot_exclu:saisie", null, null);
    const message = s.competences.length > 1 ? `${texteCode("FIL_MOT_SENSIBLE")} Vérifie la compétence n° ${sensible}.` : texteCode("FIL_MOT_SENSIBLE");
    return echec("FIL_MOT_SENSIBLE", { message, champs: { competences: message } });
  }
  const r = await rpc("rec_creer_candidature", {
    p_offre: d.offre.id, p_nom: s.nom, p_prenom: s.prenom, p_email: s.email, p_tel: s.telephone || null, p_source: s.source,
    p_date: s.dateCandidature, p_competences: s.competences, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
  });
  if (!r.ok) {
    if (r.code === "REC_DOUBLON") return echec(r.code, { champs: { email: "Une candidature avec cet e-mail existe déjà pour cette offre : retrouve-la dans le tableau avec la recherche (si elle est refusée, ouvre sa fiche puis « Retirer le refus »)." } });
    if (r.code === "REC_AVANT_PUBLICATION") return echec(r.code, { champs: { dateCandidature: "La date de candidature ne peut pas être avant la publication de l'offre." } });
    return echec(r.code);
  }
  const avertissements: string[] = [];
  if (!estEmailFictif(s.email)) avertissements.push("Utilise une adresse fictive (en @example.org). Tu peux enregistrer quand même, mais ne saisis jamais une vraie personne.");
  if (r.cloture_depassee) avertissements.push("La date de clôture est dépassée. Pense à prolonger l'offre ou à l'annuler.");
  return { statut: "ok", id: String(r.id), avertissements };
}

// ---------------------------------------------------------------------------
// Mouvements (RG-REC-11, 12, 13, 28)
// ---------------------------------------------------------------------------
export type ReponseMouvement =
  | { statut: "ok"; vers: Colonne; onboarding: string | null; conservationJusqua: string | null; cartesClose: number; avertissement: string | null }
  | Refus
  | Echec;

export interface DemandeMouvement { depuis: unknown; vers: unknown; motif?: unknown; commentaire?: unknown; dateArrivee?: unknown }

/**
 * Déplacer une carte. Le navigateur envoie seulement la carte, la colonne qu'il voyait, la colonne voulue et, selon le cas, motif,
 * commentaire et date d'arrivée. Le rôle (RH ou non), l'auteur, l'offre et la date viennent du serveur ; la base décide et rend le
 * refus explicite (saut, réservé RH, entretien requis, déplacée entre-temps…).
 */
export async function deplacerCarte(ctx: CtxRec, carteId: unknown, demande: DemandeMouvement): Promise<ReponseMouvement> {
  const d = await droitSurCarte(ctx, carteId, "kanban_mouvement");
  if (!d) return refuse;
  if (!estColonne(demande.depuis) || !estColonne(demande.vers)) return echec("REC_ERREUR");
  const motif = typeof demande.motif === "string" ? demande.motif : null;
  if (demande.vers === "Refusé" && !(motif && ((MOTIFS_REFUS as readonly string[]).includes(motif) || motif === MOTIF_A_PRECISER))) return echec("REC_MOTIF_REQUIS");
  const commentaire = typeof demande.commentaire === "string" ? demande.commentaire.trim() : null;
  if (commentaire && commentaire.length > 255) return echec("REC_COMMENTAIRE_LONG");
  let arrivee: string | null = null;
  if (demande.vers === "Intégré") {
    if (typeof demande.dateArrivee !== "string" || demande.dateArrivee === "") return echec("REC_ARRIVEE_MANQUANTE");
    if (!estDateIso(demande.dateArrivee)) return echec("REC_ARRIVEE_MANQUANTE");
    arrivee = demande.dateArrivee;
  }
  // D-630 : candidatures encore en cours de l'offre, relevées AVANT l'intégration (elles recevront le mail de refus « poste pourvu »)
  const aCloreAvant = demande.vers === "Intégré"
    ? (await admin().from("candidatures").select("id").eq("offre_id", d.offre.id).neq("id", d.carte.id).not("colonne", "in", "(\"Refusé\",\"Intégré\")").limit(300)).data?.map((x) => x.id as string) ?? []
    : [];
  // D-420 : plus d'approbation de salaire avant « Offre envoyée » (retirée à la demande d'Elsa PAYAN ; le salaire se discute à l'entretien)
  const r = await rpc("rec_deplacer", {
    p_carte: d.carte.id, p_depuis: demande.depuis, p_vers: demande.vers, p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
    p_est_rh: d.acces === "rh", p_motif: demande.vers === "Refusé" ? motif : null, p_commentaire: demande.vers === "Refusé" ? commentaire : null, p_date_arrivee: arrivee,
  });
  if (!r.ok) {
    if (r.code === "REC_RESERVE_RH") await tracerRefus(ctx, "kanban_reserve_rh", d.offre.id, d.carte.id);
    if (r.code === "REC_OFFRE_FERMEE" && d.offre.statut === "pourvue" && demande.vers === "Intégré") return echec("REC_OFFRE_POURVUE");
    return echec(r.code);
  }
  await mailsAutomatiques(ctx, d.carte.id, d.offre.id, demande.vers, motif, aCloreAvant);
  let conservation: string | null = null;
  if (demande.vers === "Refusé") conservation = r.refuse_le ? dateDuJourParis(new Date(String(r.refuse_le))) : ctx.dateRef;
  return {
    statut: "ok", vers: demande.vers, onboarding: typeof r.onboarding === "string" ? r.onboarding : null, conservationJusqua: conservation,
    cartesClose: Number(r.cartes_closes ?? 0), avertissement: arrivee ? avertissementJour(arrivee) : null,
  };
}

/**
 * D-630 (RG-REC-127) : mails automatiques liés au mouvement de la carte, sans bouton : présélection, envoi de l'offre, refus avec motif
 * (le motif provisoire « Motif à préciser » n'envoie rien : le mail part quand le motif est précisé), refus des autres candidats à l'intégration.
 * La confirmation d'entretien part à la planification (entretiens.ts). Au mieux : un échec d'envoi ne défait jamais le mouvement.
 */
async function mailsAutomatiques(ctx: CtxRec, carteId: string, offreId: string, vers: Colonne, motif: string | null, aClore: string[]) {
  const signature = ctx.estRh ? undefined : "L'équipe Recrutement";
  if (vers === "Présélectionné") await envoyerMailAutomatique(ctx, carteId, offreId, "preselection", { signature });
  else if (vers === "Offre envoyée") await envoyerMailAutomatique(ctx, carteId, offreId, "offre", { signature });
  else if (vers === "Refusé" && motif && motif !== MOTIF_A_PRECISER) await envoyerRefusAuto(ctx, carteId, offreId, motif);
  else if (vers === "Intégré") for (const id of aClore) await envoyerMailAutomatique(ctx, id, offreId, "refus_direct", { colonne: "Refusé", motif: MOTIF_POURVU, signature: "L'équipe Recrutement", renvoyer: true });
}
/** Motif repris dans le mail de refus envoyé aux autres candidats quand le poste est pourvu. */
const MOTIF_POURVU = "le poste a été pourvu : une autre personne a déjà été recrutée";

/** D-630 : mail de refus avec le motif ; « après entretien » si la personne a eu un entretien planifié ou réalisé. */
export async function envoyerRefusAuto(ctx: CtxRec, carteId: string, offreId: string, motif: string) {
  const e = await admin().from("entretiens_recrutement").select("id", { count: "exact", head: true }).eq("candidature_id", carteId);
  await envoyerMailAutomatique(ctx, carteId, offreId, (e.count ?? 0) > 0 ? "refus_apres_entretien" : "refus_direct", { colonne: "Refusé", motif, signature: ctx.estRh ? undefined : "L'équipe Recrutement", renvoyer: true });
}

export { COLONNES };
export { idOpaque };

/** D-382 : le manager de l'offre marque ou retire un profil « très intéressé » ; le RH le voit (badge). Le serveur relit le droit : manager rattaché, vue manager. */
export async function basculerFavori(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; favori: boolean } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "favori_manager");
  if (!d || d.acces !== "manager") return refuse;
  const a = admin();
  const id = d.carte.id;
  const existe = await a.from("candidature_favoris").select("candidature_id").eq("candidature_id", id).eq("manager_id", ctx.moi.id).maybeSingle();
  if (existe.error) return echec("REC_ERREUR");
  if (existe.data) {
    const r = await a.from("candidature_favoris").delete().eq("candidature_id", id).eq("manager_id", ctx.moi.id);
    return r.error ? echec("REC_ERREUR") : { statut: "ok", favori: false };
  }
  const r = await a.from("candidature_favoris").insert({ candidature_id: id, manager_id: ctx.moi.id });
  return r.error ? echec("REC_ERREUR") : { statut: "ok", favori: true };
}

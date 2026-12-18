/**
 * Potentiel et grille 9-box (RG-ENT-18, 19). Accès : RH_ADMIN (vue RH) et MANAGER (vue manager, sa ligne). JAMAIS le collaborateur
 * (ni écran, ni données, ni appel direct) ; JAMAIS la propre case ni le propre potentiel de la personne connectée (C2).
 * Le potentiel n'est lu qu'ici : il n'apparaît ni dans les PDF, ni dans l'historique, ni dans les listes, ni dans les exports (C3).
 */
import { admin, echec, ligneDe, nomDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Refus } from "./contexte";
import { annuelsSignes } from "./signes";
import { colonne9box, evaluateurPour, libelleNiveau } from "./regles";
import { COMMENTAIRE_MAX, MOTIFS_CORRECTION } from "./zones-9box";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"] as const;

export interface PersonneBox { id: number; prenom: string; nom: string; initiales: string; service: string; /** RH seulement (jamais envoyé au manager) : potentiel corrigé depuis le dernier annuel signé. */ ajuste?: boolean }
/**
 * Ligne du tableau des « non positionnés » (RG-ENT-25). `potentiel` n'existe QUE pour le RH_ADMIN (vue RH) : pour le manager la clé est absente
 * de la réponse (le masquage d'une colonne n'est qu'un confort : le serveur n'envoie pas la donnée). Sur sa propre ligne, le RH lit « non communiqué ».
 */
export interface NonPositionne extends PersonneBox {
  manque: string;
  evaluateur?: string; contrat?: string;
  /** Date du dernier entretien annuel SIGNÉ (AAAA-MM-JJ) et son évaluation globale ; vides si aucun. */
  dernierSigne?: string | null; evaluation?: string | null;
  /** RH seulement : 1 à 3, ou null si manquant. Jamais pour le manager ; jamais pour la propre ligne du RH. */
  potentiel?: number | null;
  /** Propre ligne du RH : potentiel et donnée manquante « non communiqués », non cochable pour un lot. */
  propreLigne?: boolean;
}
export interface LignePotentiel extends PersonneBox { evaluation: string | null; potentiel: number | null; /** RH seulement : potentiel avant la dernière correction (« Calculé : … » reste lisible). */ potentielAvant?: number | null }
export interface Grille {
  /** cases[performance 0..2][potentiel 0..2] */
  cases: PersonneBox[][][]; nonPositionnes: NonPositionne[]; services: readonly string[]; filtre: string | null;
  talents: PersonneBox[]; saisie: LignePotentiel[] | null; peutSaisir: boolean;
  /** RH seulement : sa propre ligne du tableau (RG-ENT-25), présente seulement si son entretien annuel signé manque ; jamais son potentiel. */
  maLigne?: NonPositionne | null;
  /** RG-ENT-86 : filtres communs. Listes proposées (déjà limitées au périmètre de la personne connectée) et valeurs retenues par le serveur. */
  managers?: { id: number; nom: string }[]; campagnes?: { id: string; nom: string }[];
  filtreManager?: number | null; filtreCampagne?: string | null;
}
/** Filtres demandés par le navigateur : de simples CHOIX, relus et validés ici (valeur inconnue = « Tous », RG-ENT-86). */
export interface FiltresTalents { manager?: unknown; campagne?: unknown }

const peutVoir = (ctx: CtxRec) => ctx.estRh || (ctx.vue === "manager" && vueDeGestion(ctx));

/** Demande de tri, de filtre ou de colonnes sur le tableau. Le potentiel est réservé au RH : toute demande qui le vise côté manager est refusée (avis RGPD, point 4). */
export interface OptionsTableau { tri?: unknown; filtres?: unknown; colonnes?: unknown }
const vise = (v: unknown): boolean => {
  if (typeof v === "string") return /potentiel/i.test(v);
  if (Array.isArray(v)) return v.some(vise);
  if (v && typeof v === "object") return Object.entries(v).some(([k, x]) => vise(k) || vise(x));
  return false;
};

export async function grille9box(ctx: CtxRec, service: unknown, options?: OptionsTableau, filtres?: FiltresTalents): Promise<{ statut: "ok"; grille: Grille } | Refus> {
  if (!peutVoir(ctx)) { await tracerRefus(ctx, "grille_9box", null); return refuse; }
  if (!ctx.estRh && options && vise([options.tri, options.filtres, options.colonnes])) { await tracerRefus(ctx, "grille_9box_potentiel", null); return refuse; }
  const filtre = typeof service === "string" && (SERVICES as readonly string[]).includes(service) ? service : null;
  const o = await organisation();
  // Population évaluable : actifs, ni freelances ni stagiaires ; RH = tous ; manager = sa ligne. Jamais soi-même (C2).
  const perimetre = ctx.estRh ? null : ligneDe(o, ctx.moi.id, ctx.dateRef);
  const ids = [...o.personnes.values()]
    .filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef) && p.typeContrat !== "Freelance" && p.typeContrat !== "Stage")
    .filter((p) => p.id !== ctx.moi.id && (perimetre === null || perimetre.has(p.id)) && (filtre === null || p.codeService === filtre))
    .map((p) => p.id);
  // RG-ENT-86 : filtre « manager » = toute la ligne de cette personne (D-006) ∩ le périmètre de la personne connectée, TOUJOURS recalculée ici (R-TAL-01).
  // Une valeur hors périmètre ne donne jamais la ligne d'un autre : retour à « Tous » et refus tracé.
  const actifs = [...o.personnes.values()].filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef));
  const chefs = new Set(actifs.map((p) => p.idManager).filter((m): m is number => typeof m === "number"));
  const managers = [...chefs].filter((m) => o.personnes.has(m) && (ctx.estRh ? true : m !== ctx.moi.id && perimetre!.has(m)))
    .map((m) => ({ id: m, nom: nomDe(o, m) })).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  let filtreManager: number | null = null;
  const demande = typeof filtres?.manager === "string" && /^\d{1,9}$/.test(filtres.manager) ? Number(filtres.manager) : typeof filtres?.manager === "number" && Number.isInteger(filtres.manager) ? filtres.manager : null;
  if (demande !== null) {
    if (managers.some((m) => m.id === demande)) filtreManager = demande;
    else await tracerRefus(ctx, "grille_9box_manager", null);
  }
  const ligneFiltre = filtreManager === null ? null : ligneDe(o, filtreManager, ctx.dateRef);
  const signes = await annuelsSignes();
  const campagnes = [...new Map([...signes.values()].flat().map((x) => [x.campagneId, x.campagne])).entries()].map(([id, nom]) => ({ id, nom })).sort((a, b) => b.nom.localeCompare(a.nom, "fr"));
  const filtreCampagne = typeof filtres?.campagne === "string" && campagnes.some((x) => x.id === filtres.campagne) ? filtres.campagne : null;
  /** Entretien annuel signé retenu : le plus récent, ou celui de la campagne choisie (comparer 2025 et 2026). */
  const retenu = (id: number) => filtreCampagne === null ? signes.get(id)?.[0] : signes.get(id)?.find((x) => x.campagneId === filtreCampagne);
  const pot = await admin().from("potentiels").select("id_collaborateur, valeur").in("id_collaborateur", ids.length ? ids : [-1]).limit(5000);
  if (pot.error) throw new Error("potentiels");
  const potentiel = new Map((pot.data ?? []).map((x) => [x.id_collaborateur as number, x.valeur as number]));
  // RG-ENT-83 : corrections du potentiel faites DEPUIS le dernier entretien annuel signé (table réservée à la RH ; absente = aucune correction).
  const ajustes = new Map<number, number | null>();
  if (ctx.estRh && ids.length) {
    const cr = await admin().from("potentiel_corrections").select("id_collaborateur, ancienne_valeur, cree_le").in("id_collaborateur", ids).order("cree_le", { ascending: true }).limit(5000);
    if (!cr.error) for (const x of cr.data ?? []) {
      const dernierSigne = signes.get(x.id_collaborateur as number)?.[0]?.signeLe ?? "";
      if (String(x.cree_le) > dernierSigne && !ajustes.has(x.id_collaborateur as number)) ajustes.set(x.id_collaborateur as number, x.ancienne_valeur as number | null);
    }
  }
  const cases: PersonneBox[][][] = [0, 1, 2].map(() => [0, 1, 2].map(() => []));
  const non: NonPositionne[] = [];
  const saisie: LignePotentiel[] = [];
  const evaluateurDe = (id: number) => { const p = o.personnes.get(id); const e = p ? evaluateurPour(p, o.personnes, ctx.dateRef) : null; return e === null ? "" : nomDe(o, e); };
  const detail = (id: number) => {
    const dernier = retenu(id);
    return { evaluateur: evaluateurDe(id), contrat: o.identites.get(id)?.contrat ?? "", dernierSigne: dernier ? dernier.signeLe.slice(0, 10) : null, evaluation: libelleNiveau(dernier?.evaluation ?? null) };
  };
  for (const id of ids.filter((x) => ligneFiltre === null || ligneFiltre.has(x)).sort((a, b) => a - b)) {
    const i = o.identites.get(id)!;
    const p: PersonneBox = { id, prenom: i.prenom, nom: i.nom, initiales: `${i.prenom[0] ?? ""}${i.nom[0] ?? ""}`.toUpperCase(), service: i.service };
    const evaluation = retenu(id)?.evaluation ?? null;      // dernier annuel signé SEULEMENT (RG-ENT-16, 11)
    const v = potentiel.get(id) ?? null;
    if (ajustes.has(id)) p.ajuste = true;
    saisie.push({ ...p, evaluation: libelleNiveau(evaluation), potentiel: v, ...(ajustes.has(id) ? { potentielAvant: ajustes.get(id) } : {}) });
    if (evaluation !== null && v !== null) cases[colonne9box(evaluation) - 1][v - 1].push(p);
    else non.push({
      ...p, ...detail(id), ...(ctx.estRh ? { potentiel: v } : {}),
      manque: evaluation === null && v === null ? "entretien et potentiel manquants" : evaluation === null ? "entretien manquant" : "potentiel manquant",
    });
  }
  // Propre ligne du RH (RG-ENT-25, CT-ENT-40) : visible seulement si son entretien annuel signé manque (donnée qu'il peut lire) ; alors rien d'autre n'est dit :
  // ni la donnée manquante, ni le potentiel (« non communiqué », D-031) ; non cochable pour un lot.
  let maLigne: NonPositionne | null = null;
  const moi = o.identites.get(ctx.moi.id);
  const moiP = o.personnes.get(ctx.moi.id);
  if (ctx.estRh && ligneFiltre === null && (filtre === null || filtre === moi?.service) && moi && moiP && moiP.typeContrat !== "Freelance" && moiP.typeContrat !== "Stage" && (retenu(ctx.moi.id)?.evaluation ?? null) === null) {
    maLigne = {
      id: ctx.moi.id, prenom: moi.prenom, nom: moi.nom, initiales: `${moi.prenom[0] ?? ""}${moi.nom[0] ?? ""}`.toUpperCase(), service: moi.service,
      manque: "non communiqué", ...detail(ctx.moi.id), propreLigne: true,
    };
  }
  return {
    statut: "ok",
    grille: {
      cases, nonPositionnes: non, services: SERVICES, filtre, talents: cases[2][2], peutSaisir: ctx.estRh,
      saisie: ctx.estRh ? saisie : null, maLigne, managers, campagnes, filtreManager, filtreCampagne,
    },
  };
}

export async function saisirPotentiel(ctx: CtxRec, collab: unknown, valeur: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh || typeof collab !== "number" || !Number.isInteger(collab)) { await tracerRefus(ctx, "potentiel_saisie", null); return refuse; }
  if (typeof valeur !== "number" || !Number.isInteger(valeur) || valeur < 1 || valeur > 3) return echec("ENT_POTENTIEL_BORNES");
  const r = await rpc("ent_saisir_potentiel", { p_collab: collab, p_valeur: valeur, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_PROPRE_POTENTIEL") return echec(r.code);
  if (r.code === "ENT_RESERVE_RH" || r.code === "ENT_INTROUVABLE") { await tracerRefus(ctx, "potentiel_saisie", null); return refuse; }
  return echec(r.code);
}

/** RG-ENT-83 : correction motivée du potentiel (RH_ADMIN en vue RH seulement, jamais le sien). Tout est revérifié par la fonction SQL ; le collaborateur n'est jamais prévenu. */
export async function corrigerPotentiel(ctx: CtxRec, collab: unknown, valeur: unknown, motif: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh || !vueDeGestion(ctx) || typeof collab !== "number" || !Number.isInteger(collab)) { await tracerRefus(ctx, "potentiel_correction", null); return refuse; }
  if (typeof valeur !== "number" || !Number.isInteger(valeur) || valeur < 1 || valeur > 3) return echec("ENT_POTENTIEL_BORNES");
  if (typeof motif !== "string" || !MOTIFS_CORRECTION.some((m) => m.code === motif)) return echec("ENT_MOTIF_INVALIDE");
  const com = typeof commentaire === "string" ? commentaire.trim() : "";
  if (com.length < 1 || com.length > COMMENTAIRE_MAX) return echec("ENT_COMMENTAIRE_BORNES");
  const r = await rpc("ent_corriger_potentiel", { p_collab: collab, p_valeur: valeur, p_motif: motif, p_commentaire: com, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_RESERVE_RH" || r.code === "ENT_INTROUVABLE") { await tracerRefus(ctx, "potentiel_correction", null); return refuse; }
  return echec(r.code);
}

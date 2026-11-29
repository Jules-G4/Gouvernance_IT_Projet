/**
 * Potentiel et grille 9-box (RG-ENT-18, 19). Accès : RH_ADMIN (vue RH) et MANAGER (vue manager, son équipe RG-ENT-30). JAMAIS le collaborateur
 * (ni écran, ni données, ni appel direct) ; JAMAIS la propre case ni le propre potentiel de la personne connectée (C2).
 * Le potentiel n'est lu qu'ici : il n'apparaît ni dans les PDF, ni dans l'historique, ni dans les listes, ni dans les exports (C3).
 */
import { admin, echec, equipeDuManager, nomDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Refus } from "./contexte";
import { annuelsSignes } from "./signes";
import { colonne9box, evaluateurPour, libelleNiveau } from "./regles";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"] as const;

export interface PersonneBox { id: number; prenom: string; nom: string; initiales: string; service: string }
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
export interface LignePotentiel extends PersonneBox { evaluation: string | null; potentiel: number | null }
export interface Grille {
  /** cases[performance 0..2][potentiel 0..2] */
  cases: PersonneBox[][][]; nonPositionnes: NonPositionne[]; services: readonly string[]; filtre: string | null;
  talents: PersonneBox[]; saisie: LignePotentiel[] | null; peutSaisir: boolean;
  /** RH seulement : sa propre ligne du tableau (RG-ENT-25), présente seulement si son entretien annuel signé manque ; jamais son potentiel. */
  maLigne?: NonPositionne | null;
}

const peutVoir = (ctx: CtxRec) => ctx.estRh || (ctx.vue === "manager" && vueDeGestion(ctx));

/** Demande de tri, de filtre ou de colonnes sur le tableau. Le potentiel est réservé au RH : toute demande qui le vise côté manager est refusée (avis RGPD, point 4). */
export interface OptionsTableau { tri?: unknown; filtres?: unknown; colonnes?: unknown }
const vise = (v: unknown): boolean => {
  if (typeof v === "string") return /potentiel/i.test(v);
  if (Array.isArray(v)) return v.some(vise);
  if (v && typeof v === "object") return Object.entries(v).some(([k, x]) => vise(k) || vise(x));
  return false;
};

export async function grille9box(ctx: CtxRec, service: unknown, options?: OptionsTableau): Promise<{ statut: "ok"; grille: Grille } | Refus> {
  if (!peutVoir(ctx)) { await tracerRefus(ctx, "grille_9box", null); return refuse; }
  if (!ctx.estRh && options && vise([options.tri, options.filtres, options.colonnes])) { await tracerRefus(ctx, "grille_9box_potentiel", null); return refuse; }
  const filtre = typeof service === "string" && (SERVICES as readonly string[]).includes(service) ? service : null;
  const o = await organisation();
  // Population évaluable : actifs, ni freelances ni stagiaires ; RH = tous ; manager = son équipe (RG-ENT-30). Jamais soi-même (C2).
  const perimetre = ctx.estRh ? null : equipeDuManager(o, ctx.moi.id, ctx.dateRef);
  const ids = [...o.personnes.values()]
    .filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef) && p.typeContrat !== "Freelance" && p.typeContrat !== "Stage")
    .filter((p) => p.id !== ctx.moi.id && (perimetre === null || perimetre.has(p.id)) && (filtre === null || p.codeService === filtre))
    .map((p) => p.id);
  const signes = await annuelsSignes();
  const pot = await admin().from("potentiels").select("id_collaborateur, valeur").in("id_collaborateur", ids.length ? ids : [-1]).limit(5000);
  if (pot.error) throw new Error("potentiels");
  const potentiel = new Map((pot.data ?? []).map((x) => [x.id_collaborateur as number, x.valeur as number]));
  const cases: PersonneBox[][][] = [0, 1, 2].map(() => [0, 1, 2].map(() => []));
  const non: NonPositionne[] = [];
  const saisie: LignePotentiel[] = [];
  const evaluateurDe = (id: number) => { const p = o.personnes.get(id); const e = p ? evaluateurPour(p, o.personnes, ctx.dateRef) : null; return e === null ? "" : nomDe(o, e); };
  const detail = (id: number) => {
    const dernier = signes.get(id)?.[0];
    return { evaluateur: evaluateurDe(id), contrat: o.identites.get(id)?.contrat ?? "", dernierSigne: dernier ? dernier.signeLe.slice(0, 10) : null, evaluation: libelleNiveau(dernier?.evaluation ?? null) };
  };
  for (const id of ids.sort((a, b) => a - b)) {
    const i = o.identites.get(id)!;
    const p: PersonneBox = { id, prenom: i.prenom, nom: i.nom, initiales: `${i.prenom[0] ?? ""}${i.nom[0] ?? ""}`.toUpperCase(), service: i.service };
    const evaluation = signes.get(id)?.[0]?.evaluation ?? null;      // dernier annuel signé SEULEMENT (RG-ENT-16, 11)
    const v = potentiel.get(id) ?? null;
    saisie.push({ ...p, evaluation: libelleNiveau(evaluation), potentiel: v });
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
  if (ctx.estRh && (filtre === null || filtre === moi?.service) && moi && moiP && moiP.typeContrat !== "Freelance" && moiP.typeContrat !== "Stage" && (signes.get(ctx.moi.id)?.[0]?.evaluation ?? null) === null) {
    maLigne = {
      id: ctx.moi.id, prenom: moi.prenom, nom: moi.nom, initiales: `${moi.prenom[0] ?? ""}${moi.nom[0] ?? ""}`.toUpperCase(), service: moi.service,
      manque: "non communiqué", ...detail(ctx.moi.id), propreLigne: true,
    };
  }
  return {
    statut: "ok",
    grille: {
      cases, nonPositionnes: non, services: SERVICES, filtre, talents: cases[2][2], peutSaisir: ctx.estRh,
      saisie: ctx.estRh ? saisie : null, maLigne,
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

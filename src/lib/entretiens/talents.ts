/**
 * Potentiel et grille 9-box (RG-ENT-18, 19). Accès : RH_ADMIN (vue RH) et MANAGER (vue manager, sa ligne). JAMAIS le collaborateur
 * (ni écran, ni données, ni appel direct) ; JAMAIS la propre case ni le propre potentiel de la personne connectée (C2).
 * Le potentiel n'est lu qu'ici : il n'apparaît ni dans les PDF, ni dans l'historique, ni dans les listes, ni dans les exports (C3).
 */
import { admin, echec, ligneDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Refus } from "./contexte";
import { annuelsSignes } from "./signes";
import { colonne9box, libelleNiveau } from "./regles";
import { erreurService } from "@/lib/erreurs-base";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"] as const;

export interface PersonneBox { id: number; prenom: string; nom: string; initiales: string; service: string }
export interface NonPositionne extends PersonneBox { manque: string }
export interface LignePotentiel extends PersonneBox { evaluation: string | null; potentiel: number | null }
export interface Grille {
  /** cases[performance 0..2][potentiel 0..2] */
  cases: PersonneBox[][][]; nonPositionnes: NonPositionne[]; services: readonly string[]; filtre: string | null;
  talents: PersonneBox[]; saisie: LignePotentiel[] | null; peutSaisir: boolean;
}

const peutVoir = (ctx: CtxRec) => ctx.estRh || (ctx.vue === "manager" && vueDeGestion(ctx));

export async function grille9box(ctx: CtxRec, service: unknown): Promise<{ statut: "ok"; grille: Grille } | Refus> {
  if (!peutVoir(ctx)) { await tracerRefus(ctx, "grille_9box", null); return refuse; }
  const filtre = typeof service === "string" && (SERVICES as readonly string[]).includes(service) ? service : null;
  const o = await organisation();
  // Population évaluable : actifs, ni freelances ni stagiaires ; RH = tous ; manager = sa ligne. Jamais soi-même (C2).
  const perimetre = ctx.estRh ? null : ligneDe(o, ctx.moi.id, ctx.dateRef);
  const ids = [...o.personnes.values()]
    .filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef) && p.typeContrat !== "Freelance" && p.typeContrat !== "Stage")
    .filter((p) => p.id !== ctx.moi.id && (perimetre === null || perimetre.has(p.id)) && (filtre === null || p.codeService === filtre))
    .map((p) => p.id);
  const signes = await annuelsSignes();
  const pot = await admin().from("potentiels").select("id_collaborateur, valeur").in("id_collaborateur", ids.length ? ids : [-1]).limit(5000);
  if (pot.error) throw erreurService(pot.error, "potentiels");
  const potentiel = new Map((pot.data ?? []).map((x) => [x.id_collaborateur as number, x.valeur as number]));
  const cases: PersonneBox[][][] = [0, 1, 2].map(() => [0, 1, 2].map(() => []));
  const non: NonPositionne[] = [];
  const saisie: LignePotentiel[] = [];
  for (const id of ids.sort((a, b) => a - b)) {
    const i = o.identites.get(id)!;
    const p: PersonneBox = { id, prenom: i.prenom, nom: i.nom, initiales: `${i.prenom[0] ?? ""}${i.nom[0] ?? ""}`.toUpperCase(), service: i.service };
    const evaluation = signes.get(id)?.[0]?.evaluation ?? null;      // dernier annuel signé SEULEMENT (RG-ENT-16, 11)
    const v = potentiel.get(id) ?? null;
    saisie.push({ ...p, evaluation: libelleNiveau(evaluation), potentiel: v });
    if (evaluation !== null && v !== null) cases[colonne9box(evaluation) - 1][v - 1].push(p);
    else non.push({ ...p, manque: evaluation === null && v === null ? "entretien et potentiel manquants" : evaluation === null ? "entretien manquant" : "potentiel manquant" });
  }
  return {
    statut: "ok",
    grille: {
      cases, nonPositionnes: non, services: SERVICES, filtre, talents: cases[2][2], peutSaisir: ctx.estRh,
      saisie: ctx.estRh ? saisie : null,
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

/**
 * Potentiel en lot (RG-ENT-23, D-097, D-098, avis RGPD) : RH_ADMIN en vue RH SEULEMENT, 50 personnes au plus.
 * Deux temps : (1) récapitulatif (personne, ancienne valeur, nouvelle valeur) et jeton de confirmation à usage unique ;
 * (2) confirmation unique : chaque ligne est jugée seule, les valides sont enregistrées, les refusées sont listées dans un rapport.
 * Le serveur recalcule tout (personnes, anciennes valeurs, droit) : rien n'est cru sur la requête du navigateur. La trace d'audit
 * (une ligne par personne, avec l'identifiant du lot) ne contient JAMAIS la valeur du potentiel. Jamais de potentiel dans une notification.
 */
import { createHash } from "node:crypto";
import { LOT_MAX, type LigneRecap, type RapportLot, type RecapLot, type EtatLigneLot } from "./lot";
import { admin, echec, idOpaque, limiter, nomDe, organisation, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";

export { LOT_MAX };
export type { EtatLigneLot, LigneRecap, RapportLot, RecapLot };

interface LigneBrute { id: number; valeur: number | null }

/** Lignes reçues du navigateur : seuls l'identifiant et la valeur sont lus ; tout le reste est ignoré. null si la forme est invalide ou la taille hors limites. */
export function lireLignes(brut: unknown): LigneBrute[] | null {
  if (!Array.isArray(brut) || brut.length < 1 || brut.length > LOT_MAX) return null;
  const lignes: LigneBrute[] = [];
  for (const x of brut) {
    if (typeof x !== "object" || x === null) return null;
    const { id, valeur } = x as Record<string, unknown>;
    if (typeof id !== "number" || !Number.isInteger(id)) return null;
    const v = typeof valeur === "number" && Number.isInteger(valeur) ? valeur : null;
    lignes.push({ id, valeur: v });
  }
  return lignes;
}

/** Empreinte liée au récapitulatif : auteur + couples (personne, valeur) triés. Le jeton ne vaut que pour CE lot. */
export function empreinteLot(auteur: number, lignes: readonly LigneBrute[]): string {
  const canon = [...lignes].map((l) => `${l.id}:${l.valeur ?? ""}`).sort().join("|");
  return createHash("sha256").update(`${auteur}#${canon}`).digest("hex");
}

const MOTIFS: Record<string, string> = {
  ENT_PROPRE_POTENTIEL: "Tu ne peux pas saisir ton propre potentiel",
  ENT_POTENTIEL_BORNES: "Valeur comprise entre 1 et 3",
  ENT_INACTIF: "Personne inactive",
  ENT_NON_EVALUABLE: "Freelance ou stagiaire : non évalué",
  ENT_LOT_DOUBLON: "Personne en double dans le lot",
  ENT_INTROUVABLE: "Personne introuvable",
};
const motif = (code: string) => MOTIFS[code] ?? "Ligne refusée";

async function reserveRh(ctx: CtxRec, action: string): Promise<boolean> {
  if (ctx.estRh) return true;
  await tracerRefus(ctx, action, null);
  return false;
}

export async function preparerLotPotentiel(ctx: CtxRec, brut: unknown): Promise<{ statut: "ok"; recap: RecapLot } | Refus | Echec> {
  if (!(await reserveRh(ctx, "potentiel_lot"))) return refuse;
  if (!(await limiter(ctx, "potentiel_lot_recap", 10))) return echec("ENT_TROP_DE_DEMANDES");
  const lignes = lireLignes(brut);
  if (!lignes) return echec("ENT_LOT_TAILLE");
  if (lignes.every((l) => l.valeur === null)) return echec("ENT_LOT_VIDE");
  const o = await organisation();
  const autres = lignes.map((l) => l.id).filter((id) => id !== ctx.moi.id);       // jamais la valeur de sa propre ligne (D-031)
  const pot = await admin().from("potentiels").select("id_collaborateur, valeur").in("id_collaborateur", autres.length ? autres : [-1]).limit(5000);
  if (pot.error) throw new Error("potentiels");
  const ancien = new Map((pot.data ?? []).map((x) => [x.id_collaborateur as number, x.valeur as number]));
  const vus = new Set<number>();
  const recap: LigneRecap[] = lignes.map((l) => {
    const p = o.personnes.get(l.id);
    const base = { id: l.id, nom: nomDe(o, l.id) || `Personne ${l.id}`, nouvelle: l.valeur };
    let code: string | null = null;
    if (l.id === ctx.moi.id) code = "ENT_PROPRE_POTENTIEL";
    else if (vus.has(l.id)) code = "ENT_LOT_DOUBLON";
    else if (!p) code = "ENT_INTROUVABLE";
    else if (!(p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef))) code = "ENT_INACTIF";
    else if (p.typeContrat === "Freelance" || p.typeContrat === "Stage") code = "ENT_NON_EVALUABLE";
    else if (l.valeur === null || l.valeur < 1 || l.valeur > 3) code = "ENT_POTENTIEL_BORNES";
    if (l.id !== ctx.moi.id) vus.add(l.id);
    const ancienne = l.id === ctx.moi.id ? null : ancien.get(l.id) ?? null;
    const ancienneCommuniquee = l.id !== ctx.moi.id;
    if (code) return { ...base, ancienne, ancienneCommuniquee, etat: "refuse", motif: motif(code) };
    return { ...base, ancienne, ancienneCommuniquee, etat: ancienne === l.valeur ? "inchange" : "enregistre", motif: null };
  });
  const r = await rpc("ent_preparer_lot", { p_empreinte: empreinteLot(ctx.moi.id, lignes), p_nb: lignes.length, p_auteur: ctx.moi.id });
  if (!r.ok) return r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "potentiel_lot", null), refuse) : echec(r.code);
  return {
    statut: "ok",
    recap: {
      jeton: String(r.jeton), lignes: recap,
      aEnregistrer: recap.filter((x) => x.etat === "enregistre").length, inchanges: recap.filter((x) => x.etat === "inchange").length, refuses: recap.filter((x) => x.etat === "refuse").length,
    },
  };
}

export async function confirmerLotPotentiel(ctx: CtxRec, jeton: unknown, brut: unknown): Promise<{ statut: "ok"; rapport: RapportLot } | Refus | Echec> {
  if (!(await reserveRh(ctx, "potentiel_lot_confirmer"))) return refuse;
  if (!idOpaque(jeton)) return echec("ENT_LOT_JETON");
  if (!(await limiter(ctx, "potentiel_lot_confirmer", 10))) return echec("ENT_TROP_DE_DEMANDES");
  const lignes = lireLignes(brut);
  if (!lignes) return echec("ENT_LOT_TAILLE");
  if (lignes.every((l) => l.valeur === null)) return echec("ENT_LOT_VIDE");
  const r = await rpc("ent_saisir_potentiel_lot", { p_jeton: jeton, p_empreinte: empreinteLot(ctx.moi.id, lignes), p_lignes: lignes, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "potentiel_lot_confirmer", null), refuse) : echec(r.code);
  const o = await organisation();
  const refuses = ((r.refuses as { id: number; code: string }[] | undefined) ?? []).map((x) => ({ id: x.id, nom: nomDe(o, x.id) || `Personne ${x.id}`, motif: motif(x.code) }));
  return { statut: "ok", rapport: { enregistres: Number(r.enregistres), inchanges: Number(r.inchanges), refuses } };
}


/**
 * D-210/D-219 : refus d'une offre (avec ou sans motif) et précision EN MASSE des motifs manquants. Réservé au service RH (vue RH) et aux offres que la personne gère (celles qu'elle a créées) :
 * c'est le droit d'écriture sur la candidature (RG-REC-101), vérifié carte par carte par le serveur ; le navigateur n'envoie que des identifiants, un motif de la liste fermée
 * (RG-REC-13) et un commentaire. Chaque précision passe par la même fonction que la précision à l'unité (une trace par candidature dans l'historique).
 */
import { admin, droitSurOffre, idOpaque, refuse, tracerRefus, type CtxRec, type Echec, type Refus, echec } from "./contexte";
import { preciserMotif } from "./fiche";
import { COLONNES_ACTIVES, MOTIFS_REFUS, MOTIF_A_PRECISER, type Colonne } from "./regles";

export const MAX_EN_MASSE = 200;
/** motif : null = refus enregistré avec « Je préciserai le motif plus tard » (à préciser). */
export interface LigneRefus { id: string; nom: string; prenom: string; motif: string | null; etapeAtteinte: string; refuseLe: string | null; source: string }

/** Refus d'UNE offre (celle que la personne gère : droit d'écriture relu en base). Avec ou sans motif, pour filtrer. */
export async function refusDeLOffre(ctx: CtxRec, offreId: unknown): Promise<{ statut: "ok"; offre: { id: string; intitule: string }; lignes: LigneRefus[]; motifs: readonly string[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "motifs_masse_page", null, null); return refuse; }
  const d = await droitSurOffre(ctx, offreId, "motif_ecriture");
  if (!d) return refuse;
  const a = admin();
  const o = await a.from("offres_emploi").select("id, intitule").eq("id", d.offre.id).single();
  if (o.error || !o.data) throw new Error("offre");
  const c = await a.from("candidatures").select("id, nom, prenom, source, refuse_le, motif_refus").eq("offre_id", d.offre.id).eq("colonne", "Refusé").order("refuse_le", { ascending: true }).limit(2000);
  if (c.error) throw new Error("cartes");
  const cartes = (c.data ?? []) as { id: string; nom: string; prenom: string; source: string; refuse_le: string | null; motif_refus: string | null }[];
  // étape la plus avancée atteinte avant le refus (lue dans l'historique, jamais le motif ni le détail)
  const etapes = new Map<string, string>();
  if (cartes.length) {
    const h = await a.from("historique_candidature").select("candidature_id, colonne_depart, colonne_arrivee").in("candidature_id", cartes.map((x) => x.id)).limit(20000);
    if (h.error) throw new Error("etapes");
    const rang = (x: string | null) => (x ? COLONNES_ACTIVES.indexOf(x as Colonne) : -1);
    for (const l of (h.data ?? []) as { candidature_id: string; colonne_depart: string | null; colonne_arrivee: string | null }[]) {
      for (const x of [l.colonne_depart, l.colonne_arrivee]) if (rang(x) > rang(etapes.get(l.candidature_id) ?? null)) etapes.set(l.candidature_id, x as string);
    }
  }
  return {
    statut: "ok", motifs: MOTIFS_REFUS, offre: { id: o.data.id, intitule: o.data.intitule },
    lignes: cartes.map((x) => ({ id: x.id, nom: x.nom, prenom: x.prenom, motif: !x.motif_refus || x.motif_refus === MOTIF_A_PRECISER ? null : x.motif_refus, etapeAtteinte: etapes.get(x.id) ?? "Nouveau", refuseLe: x.refuse_le, source: x.source })),
  };
}

export async function preciserEnMasse(ctx: CtxRec, ids: unknown, motif: unknown, commentaire: unknown): Promise<{ statut: "ok"; faites: number; ignorees: number } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "motifs_masse_ecriture", null, null); return refuse; }
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_EN_MASSE || !ids.every(idOpaque) || new Set(ids).size !== ids.length) return echec("REC_MASSE_SELECTION");
  if (typeof motif !== "string" || !(MOTIFS_REFUS as readonly string[]).includes(motif)) return echec("REC_MOTIF_REQUIS");
  const com = typeof commentaire === "string" ? commentaire.trim() : "";
  if (com.length > 255) return echec("REC_COMMENTAIRE_LONG");
  let faites = 0;
  let ignorees = 0;
  for (let i = 0; i < ids.length; i += 10) {
    const lot = await Promise.all((ids as string[]).slice(i, i + 10).map((id) => preciserMotif(ctx, id, motif, com).catch(() => ({ statut: "erreur" as const }))));
    for (const r of lot) { if (r.statut === "ok") faites++; else ignorees++; }
  }
  return { statut: "ok", faites, ignorees };
}

/**
 * Service de correction / vérification d'un avertissement (RG-GTA-88 à 94, 110 à 113). Ne connaît ni Next.js ni Supabase :
 * l'accès aux données est injecté (adaptateur dans corrections-adaptateur.ts) pour être testé avec le CSV fictif.
 *
 * ORDRE DES CONTRÔLES (le rôle RH_ADMIN en VUE RH est contrôlé par l'appelant, avant d'appeler ce service) :
 *  1. l'avertissement existe, est l'un des 5 corrigeables, sur une fiche existante ;
 *  2. rapport de moins de 6 mois (RG-GTA-111, avant tous les autres) ;
 *  3. pas sa propre fiche (RG-GTA-91) ;
 *  4. pas déjà traité par quelqu'un d'autre (RG-GTA-91 point 5, prioritaire sur « fiche modifiée ») ;
 *  5. l'avertissement porte encore sur la fiche actuelle (RG-GTA-88 point 4) ;
 *  6. la fiche n'a pas bougé depuis l'ouverture (RG-GTA-112) ;
 *  7. motif (RG-GTA-113) ; valeurs ; recontrôle par le moteur d'import (RG-GTA-90) ; confirmation si le statut change ;
 *  8. écriture atomique (fiche, trace, journal, nouveaux avertissements).
 * Le navigateur n'envoie QUE : l'avertissement, les nouvelles valeurs des colonnes en cause, le motif, le commentaire,
 * le jeton d'ouverture. Fiche visée, auteur, date et ancienne valeur sont calculés ici (COR-01 à 03).
 */
import { COR } from "@/lib/libelles";
import { dateHeure } from "@/lib/format";
import { dateFr } from "./outils";
import { statutA } from "./moteur";
import type { Anomalie, Collaborateur } from "./types";
import {
  avertissementToujoursVrai, CORRIGEABLES, estCorrigeable, evaluerCorrection, jetonFiche, masquerSiSensible, rapportCorrigeable,
  type ColonneCorrigeable,
} from "./corrections";

export interface AnomalieRapport {
  id: number;
  importId: string;
  ligne: number | null;
  idCollaborateur: number | null;
  colonne: string | null;
  code: string;
  niveau: string;
  /** Date de l'import à Paris (AAAA-MM-JJ). */
  dateImport: string;
}
export interface TraceExistante { type: "corrige" | "verifie"; auteurId: number; auteurLibelle: string; creeLe: string }

export interface ParamsApplication {
  anomalieId: number;
  type: "corrige" | "verifie";
  auteurId: number;
  auteurLibelle: string;
  idCollaborateur: number;
  colonnes: Partial<Record<ColonneCorrigeable, string | null>>;
  attendu: Record<string, string | number | null>;
  changements: { colonne: string; avant: string | null; apres: string | null }[];
  motif: string | null;
  commentaire: string | null;
  journal: { champ: string; ancienne: string | null; nouvelle: string | null }[];
  nouveaux: { colonne: string | null; valeur: string | null; code: string; raison: string; action: string }[];
}
export type ResultatApplication =
  | { statut: "ok" } | { statut: "deja"; par: string; parId: number; le: string } | { statut: "modifiee" } | { statut: "introuvable" };

export interface DepotCorrections {
  anomalie(id: number): Promise<AnomalieRapport | null>;
  traces(anomalieId: number): Promise<TraceExistante[]>;
  fiches(): Promise<{ fiches: Map<number, Collaborateur>; enAttente: Set<number> }>;
  appliquer(p: ParamsApplication): Promise<ResultatApplication>;
  /** Tentative refusée tracée : qui, quand, motif court ; jamais de valeur (RG-GTA-112 point 6). */
  refuser(auteurId: number, motif: string): Promise<void>;
  /** Compte de connexion en accord avec le statut après la correction (RG-GTA-90 point 7). */
  synchroniser(idCollaborateur: number): Promise<void>;
}

export interface EntreeTraitement {
  action: unknown;
  anomalieId: unknown;
  valeurs?: unknown;
  motif?: unknown;
  commentaire?: unknown;
  jeton?: unknown;
  confirmerStatut?: unknown;
}
export type ReponseTraitement =
  | { statut: "ok"; message: string; resultat: "corrige" | "subsiste" | "nouveau" | "verifie" }
  | { statut: "refus"; message: string; champ?: string; actualiser?: boolean }
  | { statut: "confirmation"; message: string };

const refus = (message: string, extra: { champ?: string; actualiser?: boolean } = {}): ReponseTraitement => ({ statut: "refus", message, ...extra });
const MOTIFS = COR.motifs;

export async function traiterAvertissement(
  dep: DepotCorrections,
  moi: { id: number; libelle: string },
  dateRef: string,
  e: EntreeTraitement,
): Promise<ReponseTraitement> {
  const refuser = async (motif: string, r: ReponseTraitement) => { await dep.refuser(moi.id, motif); return r; };
  const id = typeof e.anomalieId === "number" ? e.anomalieId : typeof e.anomalieId === "string" && /^\d{1,12}$/.test(e.anomalieId) ? Number(e.anomalieId) : NaN;
  const action = e.action === "corriger" || e.action === "confirmer" ? e.action : null;
  if (!Number.isSafeInteger(id) || !action) return refuser("requete", refus(COR.droits));

  // 1. l'avertissement existe et est corrigeable
  const a = await dep.anomalie(id);
  if (!a || a.niveau !== "avertissement" || a.idCollaborateur === null || !estCorrigeable(a.code)) return refuser("non_corrigeable", refus(COR.droits));
  if (action === "confirmer" && !CORRIGEABLES[a.code].confirmable) return refuser("confirmation", refus(COR.confirmationIndisponible));
  // 2. rapport trop ancien (avant tous les autres contrôles)
  if (!rapportCorrigeable(a.dateImport, dateRef)) return refuser("rapport_ancien", refus(COR.tropAncien));
  // 3. sa propre fiche
  if (a.idCollaborateur === moi.id) return refuser("propre_fiche", refus(COR.propreFiche));

  // 4. déjà traité ?
  const traces = await dep.traces(id);
  const deja = traces.find((t) => t.type === "corrige") ?? (action === "confirmer" ? traces[0] : undefined);
  if (deja) return refus(COR.dejaTraite(`${deja.auteurId}`, dateHeure(deja.creeLe)), { actualiser: true });

  const { fiches, enAttente } = await dep.fiches();
  const fiche = fiches.get(a.idCollaborateur);
  if (!fiche) return refus(COR.pasDeFiche);
  // 5. toujours vrai ?
  if (!avertissementToujoursVrai(a.code, fiche)) return refus(COR.perime, { actualiser: true });
  // 6. fiche modifiée depuis l'ouverture ?
  if (typeof e.jeton !== "string" || e.jeton !== jetonFiche(fiche)) return refuser("fiche_modifiee", refus(COR.ficheModifiee, { actualiser: true }));

  const commentaire = typeof e.commentaire === "string" ? e.commentaire.trim() : "";
  if (commentaire.length > 255) return refus(COR.titreRefus, { champ: "commentaire" });

  if (action === "confirmer") {
    const r = await dep.appliquer({
      anomalieId: id, type: "verifie", auteurId: moi.id, auteurLibelle: moi.libelle, idCollaborateur: fiche.id_collaborateur,
      colonnes: {}, attendu: {}, changements: [], motif: null, commentaire: commentaire || null, journal: [], nouveaux: [],
    });
    return conclure(r, () => ({ statut: "ok", resultat: "verifie", message: COR.verifieOk(dateFr(dateRef), String(moi.id)) }));
  }

  // 7. motif (RG-GTA-113)
  const motif = typeof e.motif === "string" && e.motif !== "" ? e.motif : null;
  if (motif !== null && !MOTIFS.includes(motif)) return refus(COR.motifManquant, { champ: "motif" });
  if (CORRIGEABLES[a.code].colonnes.includes("id_manager") && motif === null) return refus(COR.motifManquant, { champ: "motif" });

  const valeurs = e.valeurs && typeof e.valeurs === "object" && !Array.isArray(e.valeurs) ? (e.valeurs as Record<string, unknown>) : {};
  const ev = evaluerCorrection({ fiche, fiches, enAttente, code: a.code, valeurs, dateRef, auteurId: moi.id });
  if (!ev.ok) return refus(ev.message, { champ: ev.champ });

  // Le statut change : on le dit avant d'enregistrer (RG-GTA-90 point 7)
  if (ev.actifAvant !== ev.actifApres && e.confirmerStatut !== true) {
    const s = statutA(ev.apres, dateRef);
    return { statut: "confirmation", message: ev.actifApres ? COR.devientActif(fiche.id_collaborateur) : COR.devientInactif(fiche.id_collaborateur, s.actif ? "" : dateFr(s.date)) };
  }

  const cols = Object.keys(ev.colonnes) as ColonneCorrigeable[];
  const attendu: Record<string, string | number | null> = {};
  const changements: ParamsApplication["changements"] = [];
  const journal: ParamsApplication["journal"] = [];
  for (const c of cols) {
    const avant = c === "id_manager" ? (fiche.id_manager === null ? null : String(fiche.id_manager)) : fiche[c];
    attendu[c] = c === "id_manager" ? fiche.id_manager : fiche[c];
    changements.push({ colonne: c, avant: masquerSiSensible(c, avant), apres: masquerSiSensible(c, ev.colonnes[c] ?? null) });
    if (c === "id_manager" || c === "date_naissance") journal.push({ champ: c, ancienne: avant, nouvelle: ev.colonnes[c] ?? null });
  }
  const nouveaux = ev.nouveaux.map((n: Anomalie) => ({ colonne: n.colonne, valeur: n.colonne === "date_naissance" ? COR.valeurMasquee : n.valeur, code: n.code, raison: n.colonne === "date_naissance" && n.valeur ? n.raison.split(n.valeur).join(COR.valeurMasquee) : n.raison, action: n.action }));
  const r = await dep.appliquer({
    anomalieId: id, type: "corrige", auteurId: moi.id, auteurLibelle: moi.libelle, idCollaborateur: fiche.id_collaborateur,
    colonnes: ev.colonnes, attendu, changements, motif, commentaire: commentaire || null, journal, nouveaux,
  });
  return conclure(r, async () => {
    if (ev.actifAvant !== ev.actifApres) await dep.synchroniser(fiche.id_collaborateur);
    if (nouveaux.length > 0) return { statut: "ok", resultat: "nouveau", message: COR.nouvelAvertissement(nouveaux[0].raison) } as ReponseTraitement;
    if (ev.reste) return { statut: "ok", resultat: "subsiste", message: COR.subsiste(a.code === "M-IMP-51" ? "l'âge à l'embauche est encore inférieur à 16 ans." : "la situation décrite par l'avertissement demeure.") } as ReponseTraitement;
    return { statut: "ok", resultat: "corrige", message: COR.corrigeOk(dateFr(dateRef), String(moi.id)) } as ReponseTraitement;
  });

  async function conclure(r: ResultatApplication, ok: () => ReponseTraitement | Promise<ReponseTraitement>): Promise<ReponseTraitement> {
    if (r.statut === "ok") return ok();
    if (r.statut === "deja") return refus(COR.dejaTraite(String(r.parId), dateHeure(r.le)), { actualiser: true });
    if (r.statut === "modifiee") return refuser("fiche_modifiee", refus(COR.ficheModifiee, { actualiser: true }));
    return refus(COR.droits);
  }
}

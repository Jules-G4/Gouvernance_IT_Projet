/**
 * Piloter les entretiens en cours (D-672, RG-ENT-89 à 91 ; matrice 11.14 PIL-01 à 09) : réaffecter l'évaluateur (RH seule), reprendre la main
 * (évaluateur, Soumis sans « Vu »), rappeler la personne évaluée (une fois par jour). Contrôles de droit AVANT la base ; l'écriture sensible est
 * une fonction SQL (statut ou évaluateur + trace en une opération). Le navigateur n'envoie que des choix : rôle, vue, statut et évaluateur sont relus ici.
 * Jamais de contenu d'évaluation dans les messages ni dans le journal.
 */
import { estActif } from "@/lib/import/moteur";
import { admin, echec, idOpaque, nomDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Refus } from "./contexte";
import { droitEntretien } from "./entretien";
import { LIBELLE_STATUT, joursSansAction } from "./regles";
import type { StatutEntretien } from "./regles";

export const MOTIFS_REAFFECTATION = [
  { code: "manager_parti", libelle: "Manager parti ou contrat terminé" },
  { code: "manager_absent", libelle: "Manager absent durablement" },
  { code: "reorganisation", libelle: "Réorganisation de l'équipe" },
  { code: "erreur_affectation", libelle: "Erreur d'affectation corrigée" },
] as const;
export const MOTIFS_REPRISE = [
  { code: "erreur_saisie", libelle: "Erreur de saisie" },
  { code: "information_manquante", libelle: "Information manquante" },
  { code: "demande_evalue", libelle: "Demande de la personne évaluée" },
] as const;
export const COMMENTAIRE_MAX = 200;
const OUVERT = new Set(["brouillon", "en_cours", "soumis"]);

const texte = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const dateFr = (j: string) => `${j.slice(8, 10)}/${j.slice(5, 7)}/${j.slice(0, 4)}`;

/** RG-ENT-89 : le RH_ADMIN en vue RH, et lui seul. Refus tracé sinon. */
async function reserveRh(ctx: CtxRec, action: string): Promise<boolean> {
  if (ctx.estRh && vueDeGestion(ctx) && ctx.vue === "rh") return true;
  await tracerRefus(ctx, action, null);
  return false;
}

export interface EvaluateurPossible { id: number; nom: string; propose: boolean }
export interface ChoixReaffectation { actuel: { id: number; nom: string }; evalue: string; possibles: EvaluateurPossible[] }

/** Liste des nouveaux évaluateurs : MANAGER ou RH_ADMIN actifs, ni la personne évaluée ni l'évaluateur actuel ; le manager de l'évaluateur actuel est proposé en tête (Q-PIL-06 A). */
export async function choixReaffectation(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; choix: ChoixReaffectation } | Refus | Echec> {
  if (!(await reserveRh(ctx, "reaffectation_choix"))) return refuse;
  if (!idOpaque(id)) return refuse;
  const e = await admin().from("entretiens").select("id_evalue, id_evaluateur, statut").eq("id", id).maybeSingle();
  if (e.error) throw new Error("entretien");
  const ent = e.data;
  if (!ent) return refuse;
  if (!OUVERT.has(ent.statut)) return echec("ENT_REAFFECTATION_STATUT");
  const o = await organisation();
  const manager = o.personnes.get(ent.id_evaluateur)?.idManager ?? null;
  const possibles: EvaluateurPossible[] = [...o.personnes.values()]
    .filter((p) => (p.profil === "MANAGER" || p.profil === "RH_ADMIN") && p.id !== ent.id_evalue && p.id !== ent.id_evaluateur
      && estActif({ date_embauche: p.dateEmbauche, date_fin_contrat: p.dateFin }, ctx.dateRef))
    .map((p) => ({ id: p.id, nom: nomDe(o, p.id), propose: p.id === manager }))
    .sort((a, b) => Number(b.propose) - Number(a.propose) || a.nom.localeCompare(b.nom, "fr"));
  return { statut: "ok", choix: { actuel: { id: ent.id_evaluateur, nom: nomDe(o, ent.id_evaluateur) }, evalue: nomDe(o, ent.id_evalue), possibles } };
}

export async function reaffecterEvaluateur(ctx: CtxRec, id: unknown, nouveau: unknown, motif: unknown, commentaire: unknown, attendu: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!(await reserveRh(ctx, "reaffectation"))) return refuse;
  if (!idOpaque(id)) return refuse;
  if (typeof nouveau !== "number" || !Number.isInteger(nouveau) || typeof attendu !== "number" || !Number.isInteger(attendu)) return echec("ENT_EVALUATEUR_INVALIDE");
  if (typeof motif !== "string" || !MOTIFS_REAFFECTATION.some((m) => m.code === motif)) return echec("ENT_MOTIF_INVALIDE");
  const com = texte(commentaire);
  if (com.length > COMMENTAIRE_MAX || (motif === "erreur_affectation" && com.length < 1)) return echec("ENT_COMMENTAIRE_BORNES");
  const r = await rpc("ent_reaffecter", { p_id: id, p_nouveau: nouveau, p_motif: motif, p_commentaire: com || null, p_attendu: attendu, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_RESERVE_RH" || r.code === "ENT_INTROUVABLE") { await tracerRefus(ctx, "reaffectation", null); return refuse; }
  return echec(r.code === "ENT_EVALUATEUR_INVALIDE" ? "ENT_REAFF_EVALUATEUR" : r.code);
}

/** RG-ENT-90 : l'évaluateur de CET entretien, en vue de gestion ; le statut et « Vu » sont revérifiés dans la fonction SQL. */
export async function reprendreMain(ctx: CtxRec, id: unknown, motif: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_reprise");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "entretien_reprise", d.e.id); return refuse; }
  if (typeof motif !== "string" || !MOTIFS_REPRISE.some((m) => m.code === motif)) return echec("ENT_MOTIF_INVALIDE");
  const com = texte(commentaire);
  if (com.length > COMMENTAIRE_MAX) return echec("ENT_COMMENTAIRE_BORNES");
  const r = await rpc("ent_reprendre_main", { p_id: d.e.id, p_motif: motif, p_commentaire: com || null, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  return echec(r.code === "ENT_DEJA_VU" ? "ENT_REPRISE_APRES_VU" : r.code);
}

/** RG-ENT-91 : un rappel par entretien et par jour, texte fixe, seulement pour l'évaluateur. */
export async function rappelerSignature(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_rappel");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "entretien_rappel", d.e.id); return refuse; }
  const r = await rpc("ent_rappeler", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  return echec(r.code);
}

export interface LigneADebloquer { id: string; evalue: string; evaluateurId: number; evaluateur: string; raison: string; campagne: string; statut: StatutEntretien; statutLibelle: string; joursSansAction: number | null }

/** RG-ENT-89 : entretiens ouverts dont l'évaluateur n'est plus actif (contrat terminé), en tête du Pilotage. RH en vue RH seulement. */
export async function entretiensADebloquer(ctx: CtxRec): Promise<LigneADebloquer[]> {
  if (!ctx.estRh || ctx.vue !== "rh" || !vueDeGestion(ctx)) return [];
  const a = admin();
  const [e, c, o] = await Promise.all([
    a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, statut, modifie_le").in("statut", ["brouillon", "en_cours", "soumis"]).limit(5000),
    a.from("campagnes_entretien").select("id, nom").limit(500),
    organisation(),
  ]);
  if (e.error || c.error) throw new Error("a_debloquer");
  const campagnes = new Map((c.data ?? []).map((k) => [k.id as string, k.nom as string]));
  const lignes: LigneADebloquer[] = [];
  for (const x of e.data ?? []) {
    const p = o.personnes.get(x.id_evaluateur);
    const actif = p ? estActif({ date_embauche: p.dateEmbauche, date_fin_contrat: p.dateFin }, ctx.dateRef) : false;
    if (actif) continue;
    lignes.push({
      id: x.id, evalue: nomDe(o, x.id_evalue), evaluateurId: x.id_evaluateur, evaluateur: nomDe(o, x.id_evaluateur),
      raison: p?.dateFin ? `contrat terminé le ${dateFr(p.dateFin)}` : "ne fait plus partie des effectifs",
      campagne: campagnes.get(x.campagne_id) ?? "", statut: x.statut, statutLibelle: LIBELLE_STATUT[x.statut as StatutEntretien],
      joursSansAction: joursSansAction(x.statut, x.modifie_le, ctx.dateRef),
    });
  }
  return lignes.sort((p, q) => (q.joursSansAction ?? -1) - (p.joursSansAction ?? -1) || p.evalue.localeCompare(q.evalue, "fr"));
}

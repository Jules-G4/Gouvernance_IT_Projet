/**
 * Avis interne d'une tierce personne (RG-ENT-99, D-673 ; matrice 11.15 AVI-01 à 10). L'évaluateur de l'entretien demande l'avis d'UN manager ou RH en poste ;
 * la personne sollicitée ne lit que le bilan (et les souhaits si elle est dans la ligne hiérarchique ou RH) et écrit un commentaire seul.
 * Contrôles de droit AVANT la base ; l'écriture sensible est une fonction SQL (demande, annulation, réponse + trace sans texte). Le commentaire n'est jamais
 * dans le journal, ni dans la cloche, ni dans le PDF signé, ni lisible de la personne évaluée ou de la RH hors évaluateur.
 */
import { estActif } from "@/lib/import/moteur";
import { admin, echec, idOpaque, ligneDe, limiter, nomDe, organisation, refuse, rpc, tracerRefus, vueDeGestion, type CtxRec, type Echec, type Organisation, type Refus } from "./contexte";
import { droitEntretien } from "./entretien";
import { AVIS_MAX, type AvisEvaluateur, type VueAvis } from "./avis-libelles";
import type { EvaluateurPossible } from "./piloter-libelles";

export type { AvisEvaluateur, VueAvis };
const OUVERT_DEMANDE = new Set(["brouillon", "en_cours"]);
const OUVERT_REPONSE = new Set(["brouillon", "en_cours", "soumis"]);

/** Ce que l'évaluateur de l'entretien lit de l'avis (null s'il n'y en a pas). Appelé par ficheEntretien seulement pour le rôle « evaluateur ». */
export async function avisPourEvaluateur(entretienId: string, o: Organisation): Promise<AvisEvaluateur | null> {
  const r = await admin().from("entretien_avis").select("sollicite_id, statut, commentaire, demande_le, repondu_le").eq("entretien_id", entretienId).maybeSingle();
  if (r.error) return null;                                          // migration pas encore appliquée : pas de carte d'avis
  if (!r.data) return null;
  const personne = { id: r.data.sollicite_id as number, nom: nomDe(o, r.data.sollicite_id as number) };
  if (r.data.statut === "repondu") return { etat: "recu", personne, le: String(r.data.repondu_le).slice(0, 10), commentaire: r.data.commentaire as string };
  return { etat: "demande", personne, le: String(r.data.demande_le).slice(0, 10) };
}

/** AVI-02 : MANAGER ou RH_ADMIN en poste, ni la personne évaluée ni l'évaluateur. Réservé à l'évaluateur de cet entretien (entretien Brouillon ou En cours). */
export async function choixAvis(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; possibles: EvaluateurPossible[] } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "avis_choix");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "avis_choix", d.e.id); return refuse; }
  if (!OUVERT_DEMANDE.has(d.e.statut) || d.e.vu_le !== null) return echec("ENT_AVIS_STATUT");
  const o = await organisation();
  const possibles = [...o.personnes.values()]
    .filter((p) => (p.profil === "MANAGER" || p.profil === "RH_ADMIN") && p.id !== d.e.id_evalue && p.id !== ctx.moi.id && estActif({ date_embauche: p.dateEmbauche, date_fin_contrat: p.dateFin }, ctx.dateRef))
    .map((p) => ({ id: p.id, nom: nomDe(o, p.id), propose: false }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  return { statut: "ok", possibles };
}

export async function demanderAvis(ctx: CtxRec, id: unknown, sollicite: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "avis_demande");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "avis_demande", d.e.id); return refuse; }
  if (!(await limiter(ctx, "avis", 20))) return echec("ENT_TROP_DE_DEMANDES");
  if (typeof sollicite !== "number" || !Number.isInteger(sollicite)) return echec("ENT_AVIS_PERSONNE");
  const r = await rpc("ent_demander_avis", { p_id: d.e.id, p_sollicite: sollicite, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_INTROUVABLE" || r.code === "ENT_PAS_EVALUATEUR") { await tracerRefus(ctx, "avis_demande", d.e.id); return refuse; }
  return echec(r.code);
}

export async function annulerAvis(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "avis_annulation");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "avis_annulation", d.e.id); return refuse; }
  const r = await rpc("ent_annuler_avis", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_INTROUVABLE" || r.code === "ENT_PAS_EVALUATEUR") { await tracerRefus(ctx, "avis_annulation", d.e.id); return refuse; }
  return echec(r.code);
}

/** Droit de la personne sollicitée : vue manager ou RH, demande à son nom, jamais l'évaluateur ni la personne évaluée de cet entretien. Refus neutre et tracé sinon. */
async function droitSollicite(ctx: CtxRec, id: unknown, action: string) {
  if (!idOpaque(id) || !vueDeGestion(ctx)) { await tracerRefus(ctx, action, null); return null; }
  const a = admin();
  const av = await a.from("entretien_avis").select("sollicite_id, demandeur_id, statut, commentaire, repondu_le").eq("entretien_id", id).maybeSingle();
  if (av.error) throw new Error("avis");
  if (!av.data || av.data.sollicite_id !== ctx.moi.id) { await tracerRefus(ctx, action, null); return null; }
  const en = await a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, statut, vu_le, bilan_evalue").eq("id", id).maybeSingle();
  if (en.error) throw new Error("entretien");
  const e = en.data;
  if (!e || e.id_evalue === ctx.moi.id || e.id_evaluateur === ctx.moi.id) { await tracerRefus(ctx, action, null); return null; }
  return { e, avis: av.data };
}

/** AVI-06 : bilan de la personne évaluée, souhaits seulement dans la ligne hiérarchique ou en vue RH (Q-RGPD-C-11 B). Jamais notes, évaluation, potentiel, objectifs ni autoévaluation. */
export async function vueAvis(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; vue: VueAvis } | Refus> {
  const d = await droitSollicite(ctx, id, "avis_lecture");
  if (!d) return refuse;
  const a = admin();
  const o = await organisation();
  const c = await a.from("campagnes_entretien").select("nom").eq("id", d.e.campagne_id).maybeSingle();
  if (c.error) throw new Error("campagne");
  const souhaitsVisibles = (ctx.estRh && ctx.vue === "rh") || ligneDe(o, ctx.moi.id, ctx.dateRef).has(d.e.id_evalue);
  let souhaits: VueAvis["souhaits"] = null;
  if (souhaitsVisibles) {
    const sx = await a.from("entretien_souhaits").select("type_souhait, horizon, poste_vise, competences, commentaire").eq("entretien_id", d.e.id).maybeSingle();
    if (!sx.error && sx.data) souhaits = { type: sx.data.type_souhait ?? "", horizon: sx.data.horizon ?? "", poste: sx.data.poste_vise ?? "", competences: sx.data.competences ?? "", commentaire: sx.data.commentaire ?? "" };
  }
  return {
    statut: "ok",
    vue: {
      entretienId: d.e.id, evalue: nomDe(o, d.e.id_evalue), campagne: c.data?.nom ?? "", demandeur: nomDe(o, d.avis.demandeur_id), bilan: d.e.bilan_evalue,
      souhaits, souhaitsVisibles, commentaire: d.avis.commentaire, repondu: d.avis.statut === "repondu", reponduLe: d.avis.repondu_le ? String(d.avis.repondu_le).slice(0, 10) : null,
    },
  };
}

/** AVI-06, 07 : un commentaire seul (1 à 1 000 caractères). Les contrôles de statut et de « Vu » sont refaits dans la fonction SQL. */
export async function repondreAvis(ctx: CtxRec, id: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSollicite(ctx, id, "avis_reponse");
  if (!d) return refuse;
  if (!(await limiter(ctx, "avis", 20))) return echec("ENT_TROP_DE_DEMANDES");
  const t = typeof commentaire === "string" ? commentaire.trim() : "";
  if (t.length < 1 || t.length > AVIS_MAX) return echec("ENT_AVIS_TEXTE");
  const r = await rpc("ent_repondre_avis", { p_id: d.e.id, p_commentaire: t, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_INTROUVABLE" || r.code === "ENT_AVIS_ABSENT") { await tracerRefus(ctx, "avis_reponse", d.e.id); return refuse; }
  return echec(r.code);
}

/** Cloche et « À faire maintenant » de la personne sollicitée : une ligne par demande en attente ; le nom du demandeur, jamais celui de la personne évaluée ni un contenu. */
export async function avisEnAttente(ctx: CtxRec): Promise<{ id: string; demandeur: string }[]> {
  if (!vueDeGestion(ctx)) return [];
  const a = admin();
  const r = await a.from("entretien_avis").select("entretien_id, demandeur_id").eq("sollicite_id", ctx.moi.id).eq("statut", "demande").limit(50);
  if (r.error || !r.data?.length) return [];
  const e = await a.from("entretiens").select("id, statut, vu_le").in("id", r.data.map((x) => x.entretien_id)).limit(50);
  if (e.error) return [];
  const ouverts = new Set((e.data ?? []).filter((x) => OUVERT_REPONSE.has(x.statut) && x.vu_le === null).map((x) => x.id as string));
  const o = await organisation();
  return r.data.filter((x) => ouverts.has(x.entretien_id)).map((x) => ({ id: x.entretien_id as string, demandeur: nomDe(o, x.demandeur_id) }));
}

/**
 * D-291 (RG-REC-124) : services du suivi d'intégration 30-60-90.
 * RH (vue RH, D-248) : lit les jalons et les réponses, marque J+60 / J+90. La personne recrutée : lit et remplit SON questionnaire
 * (onboarding retrouvé par son identifiant, relu côté serveur). Le manager n'a aucun accès aux réponses.
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { vigilanceIntegration } from "./vigilance-regles";
import { jalonsIntegration, lireReponsesIntegration, MAX_COMMENTAIRE_INTEGRATION, ouvertureQuestionnaire, questionnaireOuvert, type JalonVue } from "./suivi-integration-regles";

export interface SuiviIntegrationVue {
  jalons: JalonVue[]; reponses: { valeurs: number[]; commentaire: string | null } | null;
  /** RG-REC-127 (D-294) : raisons de vigilance (risque de départ en période d'essai) ; vide = rien à signaler. */
  vigilance: string[];
}

/** Lecture pour la fiche d'onboarding (droit déjà vérifié par l'appelant). */
export async function lireSuiviIntegration(onboardingId: string, arrivee: string, dateRef: string, contexte: { finEssai: string | null; interne: boolean } = { finEssai: null, interne: false }): Promise<SuiviIntegrationVue> {
  const a = admin();
  const [q, p] = await Promise.all([
    a.from("onboarding_questionnaires").select("reponses, commentaire, repondu_le").eq("onboarding_id", onboardingId).maybeSingle(),
    a.from("onboarding_points").select("jalon, fait_le, fait_par_libelle").eq("onboarding_id", onboardingId),
  ]);
  if (q.error) throw new Error("questionnaire");
  if (p.error) throw new Error("points");
  const points = (p.data ?? []).map((x) => ({ jalon: x.jalon as string, faitLe: x.fait_le as string, par: x.fait_par_libelle as string }));
  const valeurs = q.data ? ((q.data.reponses as number[]) ?? []) : null;
  return {
    jalons: jalonsIntegration(arrivee, dateRef, q.data ? { reponduLe: q.data.repondu_le as string } : null, points),
    reponses: q.data ? { valeurs: valeurs ?? [], commentaire: (q.data.commentaire as string | null) ?? null } : null,
    vigilance: vigilanceIntegration({ arrivee, dateRef, ...contexte, reponses: valeurs, j60Fait: points.some((x) => x.jalon === "j60") }),
  };
}

export type MonQuestionnaire = { statut: "aucun" } | { statut: "a_venir"; ouverture: string } | { statut: "ouvert" } | { statut: "repondu"; le: string };

/** La personne connectée a-t-elle un questionnaire d'intégration ? (aucun = pas recrutée par le module, ou candidat interne) */
export async function monQuestionnaire(ctx: CtxRec): Promise<MonQuestionnaire> {
  const a = admin();
  const ob = await a.from("onboardings").select("id, date_arrivee").eq("id_collaborateur", ctx.moi.id).maybeSingle();
  if (ob.error) throw new Error("onboarding");
  if (!ob.data) return { statut: "aucun" };
  const q = await a.from("onboarding_questionnaires").select("repondu_le").eq("onboarding_id", ob.data.id).maybeSingle();
  if (q.error) throw new Error("questionnaire");
  if (q.data) return { statut: "repondu", le: q.data.repondu_le as string };
  return questionnaireOuvert(ob.data.date_arrivee as string, ctx.dateRef) ? { statut: "ouvert" } : { statut: "a_venir", ouverture: ouvertureQuestionnaire(ob.data.date_arrivee as string) };
}

export async function repondreQuestionnaire(ctx: CtxRec, reponses: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Echec> {
  const r = lireReponsesIntegration(reponses);
  const com = typeof commentaire === "string" ? commentaire : "";
  if (!r || com.length > MAX_COMMENTAIRE_INTEGRATION) return echec("REC_QUESTIONNAIRE_VALEUR");
  const x = await rpc("rec_repondre_questionnaire", { p_collaborateur: ctx.moi.id, p_reponses: r, p_commentaire: com, p_libelle: ctx.libelle });
  return x.ok ? { statut: "ok" } : echec(x.code);
}

/** J+60 / J+90 : RH_ADMIN en vue RH seulement (l'onboarding est réservé au RH, D-248). */
export async function marquerPointIntegration(ctx: CtxRec, onboardingId: unknown, jalon: unknown, fait: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "onboarding_ecriture", null, null); return refuse; }
  if (!idOpaque(onboardingId) || (jalon !== "j60" && jalon !== "j90") || typeof fait !== "boolean") return echec("REC_ERREUR");
  const r = await rpc("rec_marquer_point_integration", { p_onboarding: onboardingId, p_jalon: jalon, p_fait: fait, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/**
 * D-204 : questions d'une offre et réponses des candidats, accès base (SERVEUR). Définir les questions : RH_ADMIN (vue RH), offre Brouillon ou Publiée.
 * Les réponses sont lues avec la fiche (mêmes droits que la fiche) ; le visiteur du site carrière ne reçoit que les questions de l'offre publiée.
 */
import { adminServeur } from "@/lib/supabase/admin";
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { nettoyerQuestions, type QuestionOffre, type ReponseVue } from "./questions-offre";

type Ligne = { rang: number; libelle: string; genre: string; options: unknown; obligatoire: boolean; reponse_attendue?: string | null };
const versQuestion = (l: Ligne): QuestionOffre => ({ rang: l.rang, libelle: l.libelle, genre: l.genre === "choix" ? "choix" : l.genre === "choix_multiple" ? "choix_multiple" : "texte", options: Array.isArray(l.options) ? l.options.filter((o): o is string => typeof o === "string") : [], obligatoire: l.obligatoire, attendue: l.reponse_attendue ?? null });

/** Questions d'une offre, dans l'ordre. Le contrôle de droit est fait par l'appelant (édition RH, page publique d'une offre publiée, dépôt). */
export async function questionsDeOffre(offreId: string, client: { from: ReturnType<typeof admin>["from"] } = admin()): Promise<QuestionOffre[]> {
  // D-320 : colonne de la migration 34 ; lecture tolérante tant qu'elle n'est pas appliquée
  let r: { data: unknown[] | null; error: unknown } = await client.from("offre_questions").select("rang, libelle, genre, options, obligatoire, reponse_attendue").eq("offre_id", offreId).order("rang").limit(5);
  if (r.error) r = await client.from("offre_questions").select("rang, libelle, genre, options, obligatoire").eq("offre_id", offreId).order("rang").limit(5);
  const { data, error } = r;
  if (error) throw new Error("questions");
  return (data ?? []).map((l) => versQuestion(l as Ligne));
}

/** Même lecture par la clé de service du site carrière (offre repérée par sa référence publique, déjà contrôlée « Publiée »). */
export async function questionsParReference(reference: string): Promise<QuestionOffre[]> {
  const a = adminServeur();
  if (!a) throw new Error("service");
  const o = await a.from("offres_emploi").select("id").eq("reference_publique", reference).eq("statut", "publiee").maybeSingle();
  if (o.error) throw new Error("offre");
  if (!o.data) return [];
  return questionsDeOffre(String(o.data.id), a as unknown as { from: ReturnType<typeof admin>["from"] });
}

export async function definirQuestions(ctx: CtxRec, offreId: unknown, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_ecriture", null, null); return refuse; }
  if (!idOpaque(offreId)) return refuse;
  const q = nettoyerQuestions(brut);
  if (!q) return echec("REC_QUESTION_VALEUR");
  const r = await rpc("rec_definir_questions", { p_offre: offreId, p_questions: q, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return echec(r.code);
  // D-320 : réponses indispensables (après l'enregistrement des questions, qui recrée les lignes) ; sans la migration 34, les questions restent enregistrées
  const att = Object.fromEntries(q.map((x, i) => [String(i + 1), x.attendue ?? null]).filter(([, v]) => v !== null));
  if (Object.keys(att).length > 0) await rpc("rec_definir_attendues", { p_offre: offreId, p_attendues: att, p_auteur: ctx.moi.id, p_libelle: ctx.libelle }).catch(() => null);
  return { statut: "ok" };
}

/** Enregistre les réponses d'une candidature (la base revérifie contre les questions). Retourne le code d'échec éventuel. */
export async function enregistrerReponses(carteId: string, reponses: Record<string, string>): Promise<{ ok: true } | { ok: false; code: string }> {
  const { data, error } = await (adminServeur() ?? admin()).rpc("rec_enregistrer_reponses", { p_carte: carteId, p_reponses: reponses });
  if (error || !data || typeof data !== "object") throw new Error("reponses");
  const d = data as { ok: boolean; code?: string };
  return d.ok ? { ok: true } : { ok: false, code: String(d.code ?? "REC_REPONSE_VALEUR") };
}

export async function reponsesDeCarte(carteId: string): Promise<ReponseVue[]> {
  const { data, error } = await admin().from("reponses_candidature").select("rang, question, reponse").eq("candidature_id", carteId).order("rang").limit(5);
  if (error) throw new Error("reponses");
  return (data ?? []).map((x) => ({ rang: x.rang as number, question: x.question as string, reponse: x.reponse as string }));
}

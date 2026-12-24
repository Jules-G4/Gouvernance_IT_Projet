/**
 * D-322 (RG-REC-COO-01 à 04), D-397 : recommandation, accès base (SERVEUR). Recommander crée DIRECTEMENT la candidature (source « Recommandation », colonne Nouveau), sans acceptation du RH ; il faut la migration 45. Les anciennes recommandations en attente restent traitables. Recommander : tout collaborateur actif en vue Collaborateur, pour une offre publiée.
 * Lister et traiter : RH_ADMIN en vue RH. Données d'un tiers : 60 jours au plus, supprimées au traitement. Lecture tolérante sans la migration 34.
 */
import { admin, droitSurOffre, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { libelleSensible } from "./mots";
import { lireSaisieCooptation, validerCooptation } from "./cooptation-regles";
import { saisirCandidat } from "./candidats";
import { controlerFichierCv } from "./regles";
import { analyserCvCarte } from "./analyse-cv";
import { planifierAnalyseIa } from "./analyse-cv-llm";
import { lireCompetencesConfirmees } from "@/lib/carriere/competences-depot";

const BUCKET_CV = "cv-candidats";
/** D-419 : CV de la personne recommandée (PDF, OBLIGATOIRE), compétences éventuellement vérifiées par le collaborateur (JSON). */
export interface CvRecommande { nom: string; octets: Uint8Array; competences?: string | null }

export async function recommander(ctx: CtxRec, offreId: unknown, brut: unknown, cv?: CvRecommande | null): Promise<{ statut: "ok" } | Refus | Echec> {
  if (ctx.vue !== "collaborateur" || !idOpaque(offreId)) { await tracerRefus(ctx, "cooptation_envoi", null, null); return refuse; }
  const s = lireSaisieCooptation(brut);
  const champs = validerCooptation(s);
  if (Object.keys(champs).length) return echec("REC_VALIDATION", { champs });
  if (libelleSensible(s.message)) { await tracerRefus(ctx, "mot_exclu:cooptation", null, null); return echec("INT_MESSAGE_SENSIBLE"); }
  // D-419 : CV obligatoire, contrôlé AVANT toute écriture (aucune candidature sans CV)
  if (!cv || cv.octets.length === 0) return echec("REC_CV_MANQUANT");
  const ctl = controlerFichierCv(cv.nom, cv.octets);
  if (ctl !== "ok") return echec({ extension: "REC_CV_EXTENSION", vide: "REC_CV_VIDE", taille: "REC_CV_TAILLE", contenu: "REC_CV_CONTENU" }[ctl]);
  const a = admin();
  const chemin = `${offreId}/${crypto.randomUUID()}.pdf`;
  const up = await a.storage.from(BUCKET_CV).upload(chemin, cv.octets, { contentType: "application/pdf", upsert: false });
  if (up.error) throw new Error("stockage");
  let r: Awaited<ReturnType<typeof rpc>>;
  try {
    r = await rpc("rec_recommander", { p_offre: offreId, p_prenom: s.prenom, p_nom: s.nom, p_email: s.email, p_message: s.message, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_cv_chemin: chemin, p_cv_nom: cv.nom.replace(/[\\/]/g, "_").replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(0, 100) });
  } catch (e) { await a.storage.from(BUCKET_CV).remove([chemin]); throw e; }
  if (!r.ok) { await a.storage.from(BUCKET_CV).remove([chemin]); return echec(r.code); } // pas de fichier orphelin dans l'espace privé
  const id = typeof r.id === "string" ? r.id : null;
  if (id) {
    // compétences : liste vérifiée par le collaborateur si elle est reçue, sinon analyse du PDF (D-185) ; au mieux, jamais bloquant
    const confirmees = lireCompetencesConfirmees(cv.competences);
    let ok = false;
    if (confirmees) { const c = await rpc("rec_enregistrer_analyse_cv", { p_carte: id, p_statut: confirmees.length > 0 ? "lu" : "aucune", p_competences: confirmees, p_auteur: ctx.moi.id, p_libelle: ctx.libelle }).catch(() => ({ ok: false })); ok = c.ok === true; }
    if (!ok) await analyserCvCarte(id, ctx.moi.id, ctx.libelle);
    planifierAnalyseIa(id, ctx.libelle); // D-662
  }
  return { statut: "ok" };
}

export interface CooptationVue { id: string; offreId: string; offre: string; coopteur: string; prenom: string; nom: string; email: string; message: string | null; le: string }

async function lignes(): Promise<CooptationVue[]> {
  const c = await admin().from("rec_cooptations").select("id, offre_id, coopteur_libelle, prenom, nom, email, message, cree_le").order("cree_le", { ascending: true }).limit(200);
  if (c.error) return []; // migration 34 pas encore appliquée : rien à traiter
  const ids = [...new Set((c.data ?? []).map((x) => x.offre_id as string))];
  const o = ids.length ? await admin().from("offres_emploi").select("id, intitule").in("id", ids).limit(200) : { data: [], error: null };
  const nom = new Map((o.data ?? []).map((x) => [x.id as string, x.intitule as string]));
  return (c.data ?? []).map((x) => ({ id: x.id as string, offreId: x.offre_id as string, offre: nom.get(x.offre_id as string) ?? "Offre", coopteur: x.coopteur_libelle as string, prenom: x.prenom as string, nom: x.nom as string, email: x.email as string, message: (x.message as string | null) ?? null, le: x.cree_le as string }));
}

export async function listeCooptations(ctx: CtxRec): Promise<{ statut: "ok"; lignes: CooptationVue[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "cooptation_liste", null, null); return refuse; }
  return { statut: "ok", lignes: await lignes() };
}
export async function nbCooptations(ctx: CtxRec): Promise<number> {
  if (!ctx.estRh) return 0;
  const c = await admin().from("rec_cooptations").select("id", { count: "exact", head: true });
  return c.error ? 0 : (c.count ?? 0);
}

/** Issue « candidature » : crée la candidature (source Cooptation, mêmes contrôles que la saisie du RH) ; « sans_suite » : classe sans suite. Dans les deux cas, les données du tiers sont supprimées. */
export async function traiter(ctx: CtxRec, id: unknown, issue: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh || !idOpaque(id) || (issue !== "candidature" && issue !== "sans_suite")) { await tracerRefus(ctx, "cooptation_traitement", null, null); return refuse; }
  const x = (await lignes()).find((l) => l.id === id);
  if (!x) return echec("REC_INTROUVABLE");
  if (!(await droitSurOffre(ctx, x.offreId, "cooptation_traitement"))) return refuse;
  if (issue === "candidature") {
    const r = await saisirCandidat(ctx, x.offreId, { nom: x.nom, prenom: x.prenom, email: x.email, source: "Cooptation", competences: "" });
    if (r.statut !== "ok") return r;
  }
  const t = await rpc("rec_traiter_cooptation", { p_id: id, p_issue: issue, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return t.ok ? { statut: "ok" } : echec(t.code);
}

/**
 * D-185, RG-REC-80 à 83 : analyse du CV d'une candidature (SERVEUR). Le PDF est lu dans l'espace privé, son texte est extrait en mémoire
 * (jamais enregistré ni journalisé), les compétences du référentiel et de l'offre qui y figurent sont repérées et enregistrées (competences_cv).
 * Un CV illisible (scanné, sans table de caractères) donne une liste vide : le matching retombe alors sur les compétences déclarées.
 */
import { extraireTextePdf } from "@/lib/cv/extraction-pdf";
import { detecterCompetences } from "@/lib/cv/competences-cv";
import { statutAnalyse } from "./analyse-cv-regles";
import { admin, droitSurCarte, droitSurOffre, refuse, rpc, type CtxRec, type Refus } from "./contexte";

const BUCKET = "cv-candidats";
const PDF_MAX = 3 * 1024 * 1024;
/** Analyses lancées au plus par chargement d'un tableau : le reste suit aux chargements suivants (temps de réponse maîtrisé). */
export const ANALYSES_PAR_CHARGEMENT = 40;

/** Matching : les compétences repérées dans le CV priment ; à défaut (CV illisible, lien, pas encore analysé), les compétences déclarées. */
export const competencesPourMatching = (declarees: string[] | null | undefined, cv: string[] | null | undefined): string[] =>
  cv && cv.length > 0 ? cv : (declarees ?? []);

/** Cœur sans contexte d'appelant (dépôt public compris) : retourne les compétences repérées, ou null si rien n'a pu être analysé. Ne lève jamais. */
export async function analyserCvCarte(carteId: string, auteur: number | null, libelle: string): Promise<string[] | null> {
  try {
    const a = admin();
    const c = await a.from("candidatures").select("id, offre_id, cv_type, cv_chemin").eq("id", carteId).maybeSingle();
    if (c.error || !c.data || c.data.cv_type !== "pdf" || !c.data.cv_chemin) return null;
    const o = await a.from("offres_emploi").select("competences").eq("id", c.data.offre_id).maybeSingle();
    const dl = await a.storage.from(BUCKET).download(c.data.cv_chemin);
    if (dl.error || !dl.data) return null;
    const octets = new Uint8Array(await dl.data.arrayBuffer());
    if (octets.length === 0 || octets.length > PDF_MAX) return null;
    const texte = await extraireTextePdf(octets);
    const trouvees = detecterCompetences(texte, (o.data?.competences as string[] | null) ?? []);
    const statut = statutAnalyse(texte, trouvees);
    let r: Awaited<ReturnType<typeof rpc>>;
    try {
      r = await rpc("rec_enregistrer_analyse_cv", { p_carte: carteId, p_statut: statut, p_competences: trouvees, p_auteur: auteur, p_libelle: libelle });
    } catch {
      // migration 47 pas encore appliquée : on garde l'ancien enregistrement (sans état)
      r = await rpc("rec_enregistrer_competences_cv", { p_carte: carteId, p_competences: trouvees, p_auteur: auteur, p_libelle: libelle });
    }
    return r.ok ? trouvees : null;
  } catch {
    return null;
  }
}

/** Analyse en lot (tableau d'une offre) : seulement les cartes actives dont le CV n'a pas encore été analysé. Retourne les nouvelles valeurs par carte. */
export async function analyserCartesEnAttente(cartes: { id: string; colonne: string; cvType: string | null; analyse: boolean }[], auteur: number | null, libelle: string): Promise<Map<string, string[]>> {
  const res = new Map<string, string[]>();
  const attente = cartes.filter((x) => x.cvType === "pdf" && !x.analyse && ["Nouveau", "Présélectionné"].includes(x.colonne)).slice(0, ANALYSES_PAR_CHARGEMENT);
  // D-197 : en parallèle (plusieurs CV à la fois), pour que le tri s'ouvre vite
  const resultats = await Promise.all(attente.map(async (x) => [x.id, await analyserCvCarte(x.id, auteur, libelle)] as const));
  for (const [id, r] of resultats) if (r) res.set(id, r);
  return res;
}

/** Action de l'écran : relancer l'analyse d'un CV (après remplacement du CV, par exemple). Droit de lecture de la fiche relu côté serveur. */
export async function reanalyserCv(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; competences: string[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "cv_lecture");
  if (!d) return refuse;
  const r = await analyserCvCarte(d.carte.id, ctx.moi.id, ctx.libelle);
  return { statut: "ok", competences: r ?? [] };
}

/** Analyse de tous les CV en attente d'une offre (entrée dans le mode tri). */
export async function analyserOffre(ctx: CtxRec, offreId: unknown): Promise<{ statut: "ok"; analyses: number } | Refus> {
  const d = await droitSurOffre(ctx, offreId, "kanban_page");
  if (!d) return refuse;
  const c = await admin().from("candidatures").select("id, colonne, cv_type, cv_analyse_le").eq("offre_id", d.offre.id).limit(2000);
  if (c.error) throw new Error("cartes");
  const r = await analyserCartesEnAttente((c.data ?? []).map((x) => ({ id: x.id, colonne: x.colonne, cvType: x.cv_type, analyse: x.cv_analyse_le !== null })), ctx.moi.id, ctx.libelle);
  return { statut: "ok", analyses: r.size };
}

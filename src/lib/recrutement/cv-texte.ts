/**
 * Lecture automatique du texte des CV PDF (RG-REC-54, 60, 61 ; D-140 ; avis docs/rgpd/analyse-cv.md ACV-M1, M2, S1). SERVEUR UNIQUEMENT.
 * - Bibliothèque pdfjs-dist 6 (version fixée), côté serveur : elle n'exécute aucun script contenu dans le PDF (pas de moteur JavaScript ni de
 *   formulaire XFA), polices non chargées ; délai maximal de 5 secondes ; 50 000 caractères au plus.
 * - La lecture ne bloque JAMAIS l'enregistrement d'une candidature : toute erreur donne « Non calculé » (RG-REC-54 point 3).
 * - Le texte n'est enregistré que par la fonction SQL cv_enregistrer_texte (clé de service), et seulement si le CV lu est toujours celui de la carte.
 * - Rien n'est journalisé avec le contenu du fichier (avis §5).
 */
import { admin } from "./contexte";
import { lireTextePdf } from "./cv-lecture";

const BUCKET_CANDIDATURES = "cv-candidats";
const BUCKET_VIVIER = "cv-vivier";

export type Cible = { candidature: string } | { fiche: string };

/** Lit puis enregistre le texte d'un CV que l'on a déjà en mémoire (dépôt, ajout sur la fiche). Ne lève jamais d'erreur. */
export async function analyserOctets(cible: Cible, chemin: string, octets: Uint8Array): Promise<void> {
  try {
    const l = await lireTextePdf(octets);
    await admin().rpc("cv_enregistrer_texte", {
      p_candidature: "candidature" in cible ? cible.candidature : null,
      p_fiche: "fiche" in cible ? cible.fiche : null,
      p_chemin: chemin, p_lisible: l.lisible, p_texte: l.lisible ? l.texte : "",
    });
  } catch {
    /* RG-REC-54 point 3 : la candidature reste enregistrée ; la carte affichera « Analyse en cours » puis sera reprise par analyserEnAttente */
  }
}

/** Télécharge puis analyse un CV déjà stocké. */
async function analyserStocke(cible: Cible, bucket: string, chemin: string): Promise<void> {
  const f = await admin().storage.from(bucket).download(chemin);
  if (f.error || !f.data) {
    await admin().rpc("cv_enregistrer_texte", {
      p_candidature: "candidature" in cible ? cible.candidature : null, p_fiche: "fiche" in cible ? cible.fiche : null,
      p_chemin: chemin, p_lisible: false, p_texte: "",
    });
    return;
  }
  await analyserOctets(cible, chemin, new Uint8Array(await f.data.arrayBuffer()));
}

interface CvEnBase { id: string; cv_chemin: string }

/** CV PDF sans texte lu pour leur fichier actuel (nouveaux CV, CV remplacés, CV déjà en base avant la mise en service : RG-REC-60). */
async function enAttente(table: "candidatures" | "vivier_fiches", colonne: "candidature_id" | "fiche_vivier_id", ids: string[] | null, limite: number): Promise<CvEnBase[]> {
  let q = admin().from(table).select("id, cv_chemin").eq("cv_type", "pdf").not("cv_chemin", "is", null).limit(5000);
  if (ids) q = q.in("id", ids.slice(0, 500));
  const c = await q;
  if (c.error) throw new Error("cv");
  const cvs = (c.data ?? []) as CvEnBase[];
  if (cvs.length === 0) return [];
  const lus = new Map<string, string>();
  for (let i = 0; i < cvs.length; i += 200) {
    const t = await admin().from("cv_textes").select(`${colonne}, cv_chemin`).in(colonne, cvs.slice(i, i + 200).map((x) => x.id));
    if (t.error) throw new Error("cv_textes");
    for (const r of (t.data ?? []) as Record<string, string>[]) lus.set(r[colonne], r.cv_chemin);
  }
  return cvs.filter((x) => lus.get(x.id) !== x.cv_chemin).slice(0, limite);
}

/**
 * Analyse au plus `limite` CV en attente (candidatures puis vivier). `candidatures` : restreint aux cartes données (ex. le Kanban affiché).
 * Utilisé à l'affichage (petit nombre, pour que les cartes passent de « Analyse en cours » à un pourcentage) et par la tâche planifiée
 * (rattrapage des CV déjà en base, RG-REC-60). Renvoie le nombre de CV traités. Ne lève jamais d'erreur.
 */
export async function analyserEnAttente(limite: number, portee: { candidatures?: string[]; vivier?: boolean } = { vivier: true }): Promise<number> {
  let n = 0;
  try {
    for (const x of await enAttente("candidatures", "candidature_id", portee.candidatures ?? null, limite)) {
      await analyserStocke({ candidature: x.id }, BUCKET_CANDIDATURES, x.cv_chemin);
      n++;
    }
    if (portee.vivier && n < limite) {
      for (const x of await enAttente("vivier_fiches", "fiche_vivier_id", null, limite - n)) {
        await analyserStocke({ fiche: x.id }, BUCKET_VIVIER, x.cv_chemin);
        n++;
      }
    }
  } catch {
    /* rattrapage au prochain affichage ou à la prochaine tâche planifiée */
  }
  return n;
}

/** Textes lus pour des candidatures ou des fiches : jamais renvoyés au navigateur, seulement utilisés par le calcul et la recherche. */
export async function textesLus(colonne: "candidature_id" | "fiche_vivier_id", ids: string[]): Promise<Map<string, { chemin: string; lisible: boolean; texte: string }>> {
  const res = new Map<string, { chemin: string; lisible: boolean; texte: string }>();
  for (let i = 0; i < ids.length; i += 200) {
    const t = await admin().from("cv_textes").select(`${colonne}, cv_chemin, lisible, texte`).in(colonne, ids.slice(i, i + 200));
    if (t.error) throw new Error("cv_textes");
    for (const r of (t.data ?? []) as Record<string, unknown>[]) res.set(r[colonne] as string, { chemin: r.cv_chemin as string, lisible: r.lisible as boolean, texte: r.texte as string });
  }
  return res;
}

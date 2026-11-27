/**
 * Purge quotidienne des candidatures refusées au terme de la conservation (RG-REC-56). SERVEUR UNIQUEMENT.
 * Pour chaque carte échue : le fichier CV est supprimé du stockage privé, puis la base anonymise la carte.
 * Si le fichier ne peut pas être supprimé, la carte n'est pas anonymisée et sera reprise le lendemain.
 * Réponse : seulement des nombres, jamais de nom ni d'identifiant de candidat.
 */
import { admin, rpc } from "./contexte";

/** Même bucket privé que les CV des candidatures (migration recrutement, bucket « cv-candidats »). */
const BUCKET_CV = "cv-candidats";

export async function purgerCandidatures(jour: string): Promise<{ purgees: number; echecs: number }> {
  const { data, error } = await admin().rpc("rec_candidatures_a_purger", { p_jour: jour });
  if (error) throw new Error("purge-liste");
  const cartes = (data ?? []) as { id: string; cv_chemin: string | null }[];
  let purgees = 0;
  let echecs = 0;
  for (const c of cartes) {
    let cvSupprime = true;
    if (c.cv_chemin) {
      const r = await admin().storage.from(BUCKET_CV).remove([c.cv_chemin]);
      cvSupprime = !r.error;
    }
    const r = await rpc("rec_purger_candidature", { p_id: c.id, p_cv_supprime: cvSupprime, p_auteur: null, p_libelle: "Système (purge automatique)" });
    if (r.ok) purgees++;
    else echecs++;
  }
  return { purgees, echecs };
}

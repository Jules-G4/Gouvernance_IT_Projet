/**
 * D-208 : documents complémentaires d'une candidature (lettre de motivation, lettre de recommandation), accès base et espace privé (SERVEUR).
 * Fichiers dans l'espace privé « cv-candidats » sous un nom aléatoire (jamais le nom d'origine) ; lecture par adresse temporaire de 60 secondes après
 * contrôle de la session, du rôle, de la vue et du droit PAR OFFRE ; suppression des fichiers AVANT la ligne (purge, effacement). Aucun contenu lu.
 */
import { randomUUID } from "node:crypto";
import { admin, droitSurCarte, refuse, type CtxRec, type Refus } from "./contexte";
import { LIBELLE_DOCUMENT, type DocumentVue, type GenreDocument } from "./documents-regles";

const BUCKET = "cv-candidats";
type Client = ReturnType<typeof admin>;
export interface FichierDocument { genre: GenreDocument; nom: string; octets: Uint8Array }

/** Dépose les fichiers puis les rattache à la candidature. Tout ou rien : au moindre échec, les fichiers déjà déposés sont retirés et la fonction rend `false`. */
export async function enregistrerDocuments(a: Client, carteId: string, prefixe: string, fichiers: FichierDocument[]): Promise<boolean> {
  const deposes: string[] = [];
  const annuler = async () => { if (deposes.length) await a.storage.from(BUCKET).remove(deposes).catch(() => undefined); return false; };
  try {
    for (const f of fichiers) {
      const chemin = `${prefixe}/${randomUUID()}.pdf`;
      const up = await a.storage.from(BUCKET).upload(chemin, f.octets, { contentType: "application/pdf", upsert: false });
      if (up.error) return await annuler();
      deposes.push(chemin);
      const r = await a.rpc("rec_definir_document", { p_carte: carteId, p_genre: f.genre, p_chemin: chemin, p_nom: f.nom.replace(/[\\/]/g, "_").slice(0, 100) || "document.pdf" });
      if (r.error || !r.data || (r.data as { ok?: boolean }).ok !== true) return await annuler();
    }
    return true;
  } catch {
    return await annuler();
  }
}

/** Fichiers des documents d'une candidature (pour la purge ou l'effacement) : retirés d'abord ; `true` si tous le sont (ou s'il n'y en a pas). */
export async function supprimerFichiersDocuments(carteId: string): Promise<{ present: boolean; ok: boolean }> {
  const a = admin();
  const d = await a.from("documents_candidature").select("chemin").eq("candidature_id", carteId).limit(10);
  if (d.error) throw new Error("documents");
  const chemins = (d.data ?? []).map((x) => x.chemin as string);
  if (chemins.length === 0) return { present: false, ok: true };
  try {
    const r = await a.storage.from(BUCKET).remove(chemins);
    return { present: true, ok: !r.error };
  } catch { return { present: true, ok: false }; }
}

/** Documents d'une candidature pour la fiche (liste blanche : identifiant, genre, libellé, nom affichable). Le contrôle de droit est fait par l'appelant. */
export async function documentsDeCarte(carteId: string): Promise<DocumentVue[]> {
  const { data, error } = await admin().from("documents_candidature").select("id, genre, nom").eq("candidature_id", carteId).order("genre").limit(10);
  if (error) throw new Error("documents");
  return (data ?? []).map((x) => ({ id: x.id as string, genre: x.genre as GenreDocument, libelle: LIBELLE_DOCUMENT[x.genre as GenreDocument] ?? "Document", nom: x.nom as string }));
}

/** Adresse temporaire (60 s) d'un document : mêmes droits que la fiche (RH, manager de l'offre) ; refus neutre sinon. */
export async function adresseTemporaireDocument(ctx: CtxRec, documentId: string, telecharger: boolean): Promise<{ statut: "ok"; url: string } | Refus> {
  const d = await admin().from("documents_candidature").select("candidature_id, chemin").eq("id", documentId).maybeSingle();
  if (d.error) throw new Error("document");
  if (!d.data) return refuse;
  const droit = await droitSurCarte(ctx, d.data.candidature_id, "doc_lecture");
  if (!droit) return refuse;
  const s = telecharger
    ? await admin().storage.from(BUCKET).createSignedUrl(d.data.chemin as string, 60, { download: true })
    : await admin().storage.from(BUCKET).createSignedUrl(d.data.chemin as string, 60);
  if (s.error || !s.data) throw new Error("adresse");
  return { statut: "ok", url: s.data.signedUrl };
}

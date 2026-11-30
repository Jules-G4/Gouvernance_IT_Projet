/**
 * Correspondance des candidatures et des fiches du vivier avec une offre (RG-REC-55 à 58, RG-FIL-19 à 22 ; D-140). SERVEUR UNIQUEMENT.
 * Ces fonctions ne contrôlent PAS les droits : elles sont appelées APRÈS droitSurOffre / droitSurCarte / le périmètre de la recherche
 * (ACV-01 à 05). Elles ne renvoient jamais le texte d'un CV : un pourcentage, des mots trouvés et manquants, ou un extrait (RG-REC-58).
 */
import { admin } from "./contexte";
import { correspondanceCv, motsClesReference, type Correspondance, type EtatCv } from "./correspondance";
import { analyserEnAttente, textesLus } from "./cv-texte";

/** Nombre de CV lus au plus pendant un affichage (le reste par la tâche planifiée) : l'écran reste rapide. */
export const LECTURES_PAR_AFFICHAGE = 3;

const actif = (x: { date_embauche: string; date_fin_contrat: string | null }, jour: string) => x.date_embauche <= jour && (x.date_fin_contrat === null || x.date_fin_contrat >= jour);

/** RG-REC-55 : mots-clés d'une offre = ses compétences + `competences_cles` des titulaires actifs de son poste de référence. */
export async function motsClesOffre(offreId: string, jour: string): Promise<string[]> {
  const a = admin();
  const o = await a.from("offres_emploi").select("competences, poste_reference").eq("id", offreId).single();
  if (o.error || !o.data) throw new Error("offre");
  let titulaires: string[] = [];
  if (o.data.poste_reference) {
    const t = await a.from("collaborateurs").select("competences_cles, date_embauche, date_fin_contrat").eq("intitule_poste", o.data.poste_reference).limit(500);
    if (t.error) throw new Error("titulaires");
    titulaires = (t.data ?? []).filter((x) => actif(x, jour)).map((x) => x.competences_cles ?? "").filter(Boolean);
  }
  return motsClesReference((o.data.competences as string[] | null) ?? [], titulaires);
}

interface LigneCv { id: string; cv_type: "pdf" | "lien" | null; cv_chemin: string | null }

function etatsCv(lignes: LigneCv[], lus: Map<string, { chemin: string; lisible: boolean; texte: string }>): Map<string, EtatCv> {
  return new Map(lignes.map((l) => [l.id, { type: l.cv_type, chemin: l.cv_chemin, lu: lus.get(l.id) ?? null }]));
}

/** CV (type, chemin, texte lu) des candidatures données. `lire` : lit d'abord quelques CV en attente (affichage du Kanban). */
export async function cvDesCandidatures(ids: string[], lire = 0): Promise<Map<string, EtatCv>> {
  if (ids.length === 0) return new Map();
  if (lire > 0) await analyserEnAttente(lire, { candidatures: ids, vivier: false });
  const lignes: LigneCv[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const c = await admin().from("candidatures").select("id, cv_type, cv_chemin").in("id", ids.slice(i, i + 200));
    if (c.error) throw new Error("cv");
    lignes.push(...((c.data ?? []) as LigneCv[]));
  }
  return etatsCv(lignes, await textesLus("candidature_id", ids));
}

/** CV des fiches du vivier données (RH_ADMIN seulement : contrôlé par l'appelant). */
export async function cvDesFiches(ids: string[], lire = 0): Promise<Map<string, EtatCv>> {
  if (ids.length === 0) return new Map();
  if (lire > 0) await analyserEnAttente(lire, { candidatures: [], vivier: true });
  const lignes: LigneCv[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const c = await admin().from("vivier_fiches").select("id, cv_type, cv_chemin").in("id", ids.slice(i, i + 200));
    if (c.error) throw new Error("cv");
    lignes.push(...((c.data ?? []) as LigneCv[]));
  }
  return etatsCv(lignes, await textesLus("fiche_vivier_id", ids));
}

/** Correspondance de chaque CV avec les mots-clés donnés (RG-REC-56, 57). */
export function correspondances(cvs: Map<string, EtatCv>, motsCles: readonly string[]): Map<string, Correspondance> {
  return new Map([...cvs].map(([id, cv]) => [id, correspondanceCv(cv, motsCles)]));
}

/** Texte lisible d'un CV, pour la recherche (jamais renvoyé tel quel au navigateur) ; null si pas de texte lu pour le fichier actuel. */
export const texteCherchable = (cv: EtatCv | undefined): string | null =>
  cv && cv.type === "pdf" && cv.lu && cv.lu.chemin === cv.chemin && cv.lu.lisible ? cv.lu.texte : null;

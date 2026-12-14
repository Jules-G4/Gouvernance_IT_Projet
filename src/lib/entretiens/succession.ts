/**
 * Plan de succession : calcul PUR du vivier interne d'un poste clé (RG-ENT-50 à 52, statut Proposée, D-443 lot 3).
 * Aucune lecture de données ici (pas de Next.js ni Supabase) ; l'écran et les droits viennent après validation de l'équipe.
 * Principe : on ne propose jamais un poste à quelqu'un qui n'a AUCUNE compétence en commun avec lui (Éloïse SCHMIT, 14/12/2026).
 */
import { normaliser } from "@/lib/recherche";

export interface CandidatSuccession { id: number; competences: string[]; interesse: boolean | null; codeService?: string | null }
export interface Successeur { id: number; communes: string[]; manquantes: string[]; taux: number; interesse: boolean | null; niveau: "pret" | "a_developper" }

export const SEUIL_PRET = 0.6;
export const MIN_COMMUNES = 1;

const cle = (c: string) => normaliser(c.trim());

/** Compétences du poste = union (sans casse ni accents, dans l'ordre d'apparition) des compétences des titulaires et des offres du poste. */
export function competencesDuPoste(sources: readonly (readonly string[])[]): string[] {
  const vu = new Map<string, string>();
  for (const liste of sources) for (const c of liste) { const k = cle(c); if (k && !vu.has(k)) vu.set(k, c.trim()); }
  return [...vu.values()];
}

/**
 * Vivier d'un poste : exclut les titulaires, les personnes qui ont répondu « pas intéressé » (interesse === false) et celles qui n'ont aucune
 * compétence commune. « Prêt » si la part des compétences du poste couvertes atteint SEUIL_PRET, sinon « à développer ». Tri : intéressés d'abord,
 * puis taux décroissant, puis identifiant (ordre stable).
 */
export function vivierSuccession(poste: readonly string[], titulaires: ReadonlySet<number>, candidats: readonly CandidatSuccession[]): Successeur[] {
  if (poste.length === 0) return [];
  const clesPoste = new Map(poste.map((c) => [cle(c), c.trim()]));
  const out: Successeur[] = [];
  for (const p of candidats) {
    if (titulaires.has(p.id) || p.interesse === false) continue;
    const siennes = new Set(p.competences.map(cle));
    const communes = [...clesPoste].filter(([k]) => siennes.has(k)).map(([, v]) => v);
    if (communes.length < MIN_COMMUNES) continue;
    const manquantes = [...clesPoste].filter(([k]) => !siennes.has(k)).map(([, v]) => v);
    const taux = Math.round((communes.length / clesPoste.size) * 100) / 100;
    out.push({ id: p.id, communes, manquantes, taux, interesse: p.interesse, niveau: taux >= SEUIL_PRET ? "pret" : "a_developper" });
  }
  return out.sort((a, b) => Number(b.interesse === true) - Number(a.interesse === true) || b.taux - a.taux || a.id - b.id);
}

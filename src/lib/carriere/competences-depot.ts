/**
 * D-417, RG-CAR-22 : compétences confirmées par le candidat au dépôt (calcul pur, relu côté SERVEUR). Le navigateur propose des compétences repérées dans le PDF
 * (lecture locale), le candidat les vérifie, en retire, en ajoute ; le serveur ne garde que des libellés courts, sans formule ni donnée sensible, sans doublon.
 */
import { normaliser } from "@/lib/recherche";
import { messageSensiblePublic } from "./regles";

export const MAX_COMPETENCES_DEPOT = 40;
export const MAX_LIBELLE_COMPETENCE = 40;
const CARACTERES = /^[\p{L}\p{N}][\p{L}\p{N} +#.&'’/()-]*$/u;

/** Libellé nettoyé, ou null s'il est refusé (vide, trop long, caractères inattendus, donnée sensible). */
export function libelleCompetenceValide(brut: unknown): string | null {
  if (typeof brut !== "string") return null;
  const t = brut.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  if (t.length < 2 || t.length > MAX_LIBELLE_COMPETENCE || !CARACTERES.test(t) || messageSensiblePublic(t)) return null;
  return t;
}

/** Liste envoyée par le navigateur (JSON) → liste sûre ; null si le champ est absent ou illisible (le serveur analyse alors lui-même le PDF). */
export function lireCompetencesConfirmees(brut: unknown): string[] | null {
  if (typeof brut !== "string" || brut === "") return null;
  let v: unknown;
  try { v = JSON.parse(brut.slice(0, 4000)); } catch { return null; }
  if (!Array.isArray(v)) return null;
  const vus = new Set<string>();
  const res: string[] = [];
  for (const x of v) {
    const l = libelleCompetenceValide(x);
    const cle = l ? normaliser(l) : "";
    if (!l || vus.has(cle)) continue;
    vus.add(cle); res.push(l);
    if (res.length >= MAX_COMPETENCES_DEPOT) break;
  }
  return res;
}

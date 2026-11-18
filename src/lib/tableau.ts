/**
 * Règles communes des tableaux (tri, filtres) : fonctions pures, utilisées par le tableau interactif (navigateur)
 * ET par l'export Excel (serveur), pour que « ce que je vois est ce que j'exporte » (RG-GTA-105).
 * RG-GTA-45 : tri d'un clic sur l'en-tête (croissant puis décroissant), sans tenir compte des majuscules ni des accents ;
 * un changement de tri ou de filtre revient à la page 1. RG-GTA-101 : filtre « début de mot ».
 */
import { correspondRecherche } from "./recherche";

export type Sens = "asc" | "desc";
export interface Tri { cle: string; sens: Sens }
export type ValeurTri = string | number | null | undefined;

/** Premier clic sur une colonne : croissant ; clic sur la colonne déjà triée : on inverse (A→Z devient Z→A). */
export function basculerTri(actuel: Tri | null, cle: string): Tri {
  if (actuel && actuel.cle === cle) return { cle, sens: actuel.sens === "asc" ? "desc" : "asc" };
  return { cle, sens: "asc" };
}

const vide = (v: ValeurTri) => v === null || v === undefined || v === "";

/** Les nombres se rangent comme des nombres, les textes sans casse ni accents (« Hélène » comme « Helene »). Les vides sont toujours en dernier. */
export function comparerValeurs(a: ValeurTri, b: ValeurTri, sens: Sens = "asc"): number {
  if (vide(a) && vide(b)) return 0;
  if (vide(a)) return 1;
  if (vide(b)) return -1;
  const n = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "fr", { sensitivity: "base", numeric: true });
  return sens === "asc" ? n : -n;
}

/** Tri stable : à valeur égale, l'ordre d'origine (nom, prénom, identifiant) est conservé. */
export function trierPar<T>(elements: readonly T[], tri: Tri | null, valeur: (e: T, cle: string) => ValeurTri): T[] {
  if (!tri) return [...elements];
  return [...elements].sort((x, y) => comparerValeurs(valeur(x, tri.cle), valeur(y, tri.cle), tri.sens));
}

/** Filtre d'une colonne : début de mot (texte libre) ou égalité exacte (liste de choix : Service, Type de contrat, Statut). */
export function correspondFiltre(texte: string, filtre: string, parChoix: boolean): boolean {
  const f = filtre.trim();
  if (f === "") return true;
  if (parChoix) return texte.trim().toLocaleLowerCase("fr") === f.toLocaleLowerCase("fr");
  return correspondRecherche([texte], f);
}

/** Découpe une page (RG-GTA-45 : 25 lignes par page ; la dernière peut en contenir moins). `page` est ramenée dans les bornes. */
export function pagePar<T>(lignes: readonly T[], page: number, parPage: number): { lignes: T[]; page: number; nbPages: number; de: number; a: number } {
  const nbPages = Math.max(1, Math.ceil(lignes.length / parPage));
  const p = Math.min(Math.max(1, page), nbPages);
  const debut = (p - 1) * parPage;
  const extrait = lignes.slice(debut, debut + parPage);
  return { lignes: extrait, page: p, nbPages, de: lignes.length === 0 ? 0 : debut + 1, a: debut + extrait.length };
}

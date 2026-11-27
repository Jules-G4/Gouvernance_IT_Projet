/**
 * Filtres enregistrés : validation par écran (lot M, étendu). Pure : seules les clés et valeurs connues passent.
 * Le texte libre (« mots ») n'est jamais enregistré : un filtre ne garde que des codes.
 */
import { COLONNES, SOURCES } from "./regles";
import { TRIS_CANDIDATURES, TRIS_VIVIER } from "./filtre-codes";
import { estDateIso } from "@/lib/absences/calendrier";

export type ModuleFiltre = "offres" | "candidatures" | "vivier";
export const MODULES_FILTRE: readonly ModuleFiltre[] = ["offres", "candidatures", "vivier"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ETIQUETTES_VIVIER = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT", "EMPLOYE", "TAM", "CADRE"];

const tableau = (v: unknown, valide: (x: unknown) => boolean, max: number): string[] | null =>
  Array.isArray(v) && v.length <= max && v.every(valide) ? (v as string[]) : null;

/** Critères d'un écran candidatures (Kanban d'une offre) : offres, étapes, sources, dates, tri. */
export function validerCriteresCandidatures(brut: unknown): Record<string, unknown> | null {
  if (!brut || typeof brut !== "object" || Array.isArray(brut)) return null;
  const cles = ["offres", "etapes", "sources", "du", "au", "tri"];
  const sortie: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(brut as Record<string, unknown>)) {
    if (!cles.includes(k)) return null;
    if (k === "offres") { const t = tableau(v, (x) => typeof x === "string" && UUID.test(x), 20); if (!t) return null; sortie.offres = t; }
    if (k === "etapes") { const t = tableau(v, (x) => (COLONNES as readonly string[]).includes(x as string), 6); if (!t) return null; sortie.etapes = t; }
    if (k === "sources") { const t = tableau(v, (x) => (SOURCES as readonly string[]).includes(x as string), 10); if (!t) return null; sortie.sources = t; }
    if (k === "du" || k === "au") { if (!estDateIso(v)) return null; sortie[k] = v; }
    if (k === "tri") { if (!(TRIS_CANDIDATURES as readonly string[]).includes(v as string)) return null; sortie.tri = v; }
  }
  return sortie;
}

/** Critères d'un écran vivier : étiquettes, tri. */
export function validerCriteresVivier(brut: unknown): Record<string, unknown> | null {
  if (!brut || typeof brut !== "object" || Array.isArray(brut)) return null;
  const sortie: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(brut as Record<string, unknown>)) {
    if (k === "etiquettes") { const t = tableau(v, (x) => ETIQUETTES_VIVIER.includes(x as string), 12); if (!t) return null; sortie.etiquettes = t; }
    else if (k === "tri") { if (!(TRIS_VIVIER as readonly string[]).includes(v as string)) return null; sortie.tri = v; }
    else return null;
  }
  return sortie;
}

/** Aiguillage par module. */
export function validerCriteres(module: ModuleFiltre, brut: unknown): Record<string, unknown> | null {
  if (module === "offres") return validerCriteresOffres(brut);
  if (module === "candidatures") return validerCriteresCandidatures(brut);
  return validerCriteresVivier(brut);
}

export const STATUTS_FILTRABLES = ["tous", "brouillon", "publiee", "pourvue", "annulee"] as const;
export type CriteresOffres = { statut: (typeof STATUTS_FILTRABLES)[number] };

/** Valeur par défaut à l'ouverture du module, sans filtre enregistré : offres publiées. */
export const STATUT_PAR_DEFAUT: CriteresOffres["statut"] = "publiee";

/** Contrôle d'un filtre reçu : seules les clés et valeurs connues passent. */
export function validerCriteresOffres(brut: unknown): CriteresOffres | null {
  if (!brut || typeof brut !== "object" || Array.isArray(brut)) return null;
  const cles = Object.keys(brut);
  if (cles.some((k) => k !== "statut")) return null;
  const statut = (brut as { statut?: unknown }).statut;
  if (typeof statut !== "string" || !(STATUTS_FILTRABLES as readonly string[]).includes(statut)) return null;
  return { statut: statut as CriteresOffres["statut"] };
}

/** Garde, pour un module, uniquement les critères qui se sauvegardent (jamais le texte libre). */
export function extraireCriteres(module: ModuleFiltre, d: Record<string, unknown>): Record<string, unknown> {
  const cles = module === "candidatures" ? ["offres", "etapes", "sources", "du", "au", "tri"] : module === "vivier" ? ["etiquettes", "tri"] : [];
  const sortie: Record<string, unknown> = {};
  for (const k of cles) {
    const v = d[k];
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    sortie[k] = v;
  }
  return sortie;
}

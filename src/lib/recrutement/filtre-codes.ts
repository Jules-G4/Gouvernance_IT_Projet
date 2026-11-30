/**
 * Codes des filtres (RG-FIL-06, 11) : seuls ces codes, jamais un mot saisi, peuvent figurer dans l'adresse du navigateur. Fonctions pures.
 * Adresse : o = offres (identifiants opaques, séparés par une virgule), e = étapes, s = sources, du / au = dates, tri.
 */
import { estDateIso } from "@/lib/absences/calendrier";
import { COLONNES, SOURCES, type Colonne } from "./regles";

export const CODES_ETAPES: Record<Colonne, string> = {
  Nouveau: "nouveau", "Présélectionné": "preselectionne", "Entretien planifié": "entretien", "Offre envoyée": "offre", "Intégré": "integre", "Refusé": "refuse",
};
export const CODES_SOURCES: Record<(typeof SOURCES)[number], string> = {
  LinkedIn: "linkedin", Indeed: "indeed", "Candidature spontanée": "spontanee", Cooptation: "cooptation", Autre: "autre", Vivier: "vivier", Interne: "interne", "Site carrière": "site",
};
export const ETAPE_DE_CODE = (c: string): Colonne | null => COLONNES.find((x) => CODES_ETAPES[x] === c) ?? null;
export const SOURCE_DE_CODE = (c: string): (typeof SOURCES)[number] | null => SOURCES.find((x) => CODES_SOURCES[x] === c) ?? null;

/** « correspondance » (RG-FIL-20, D-140) : proposé, jamais par défaut. */
export const TRIS_CANDIDATURES = ["nom", "date_asc", "date_desc", "correspondance"] as const;
export const TRIS_VIVIER = ["nom", "entree_asc", "entree_desc", "correspondance"] as const;
export type TriCandidatures = (typeof TRIS_CANDIDATURES)[number];
export type TriVivier = (typeof TRIS_VIVIER)[number];

/** Ce que le navigateur envoie au serveur. Les mots voyagent dans le corps de la requête (action serveur, POST), jamais dans l'adresse. */
export interface DemandeFiltre {
  mots?: string[];
  /** Identifiants opaques d'offres (candidatures) ou d'offres d'origine (vivier). */
  offres?: string[];
  /** Libellés d'étapes (« Nouveau », « Refusé »…). */
  etapes?: string[];
  /** Libellés de sources. */
  sources?: string[];
  etiquettes?: string[];
  du?: string;
  au?: string;
  tri?: string;
  /** RG-FIL-19 : seuil de correspondance (25, 50 ou 75) ; toute autre valeur est refusée par le serveur. */
  correspondance?: number;
  /** RG-FIL-19 point 2 : ajouter les candidatures « Non calculé » malgré le seuil (« Afficher »). */
  nonCalculees?: boolean;
  /** RG-FIL-22 (vivier, RH_ADMIN) : offre à laquelle comparer les fiches (identifiant opaque). */
  comparer?: string;
}

/** Les codes d'une demande, pour l'adresse (sans le moindre mot). */
export function versParametres(d: DemandeFiltre): URLSearchParams {
  const p = new URLSearchParams();
  if (d.offres?.length) p.set("o", d.offres.join(","));
  if (d.etapes?.length) p.set("e", d.etapes.map((x) => CODES_ETAPES[x as Colonne]).filter(Boolean).join(","));
  if (d.sources?.length) p.set("s", d.sources.map((x) => CODES_SOURCES[x as (typeof SOURCES)[number]]).filter(Boolean).join(","));
  if (d.etiquettes?.length) p.set("t", d.etiquettes.join(","));
  if (d.du) p.set("du", d.du);
  if (d.au) p.set("au", d.au);
  if (d.tri && d.tri !== "nom") p.set("tri", d.tri);
  if (d.correspondance !== undefined) p.set("c", String(d.correspondance));
  if (d.nonCalculees) p.set("nc", "1");
  if (d.comparer) p.set("cmp", d.comparer);
  return p;
}

type Parametres = Record<string, string | string[] | undefined>;
const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const liste = (v: string | string[] | undefined) => (un(v) ? String(un(v)).split(",").map((x) => x.trim()).filter(Boolean).slice(0, 30) : []);

/**
 * Lit les codes d'une adresse. Un code inconnu est GARDÉ tel quel dans la demande (pour que le serveur le refuse : jamais ignoré en silence),
 * sauf pour les étapes et sources, dont un code inconnu devient un libellé invalide.
 */
export function depuisParametres(p: Parametres): DemandeFiltre {
  const d: DemandeFiltre = {};
  const o = liste(p.o);
  if (o.length) d.offres = o;
  const e = liste(p.e);
  if (e.length) d.etapes = e.map((c) => ETAPE_DE_CODE(c) ?? `?${c}`);
  const s = liste(p.s);
  if (s.length) d.sources = s.map((c) => SOURCE_DE_CODE(c) ?? `?${c}`);
  const t = liste(p.t);
  if (t.length) d.etiquettes = t;
  const du = un(p.du);
  if (du) d.du = du;
  const au = un(p.au);
  if (au) d.au = au;
  const tri = un(p.tri);
  if (tri) d.tri = tri;
  const c = un(p.c);
  if (c) d.correspondance = Number(c); // valeur inconnue gardée : le serveur la refuse (jamais ignorée en silence)
  if (un(p.nc) === "1") d.nonCalculees = true;
  const cmp = un(p.cmp);
  if (cmp) d.comparer = cmp;
  return d;
}

export const dateValide = (v: unknown): v is string => estDateIso(v);

/** De la demande (adresse) à l'état du composant de filtres : les listes sont gardées telles quelles (une valeur invalide est refusée par le serveur). */
export function etatDepuisDemande(d: DemandeFiltre): { offres: string[]; etapes: string[]; sources: string[]; etiquettes: string[]; du: string; au: string; tri: string; correspondance: number | null; nonCalculees: boolean; comparer: string } {
  return {
    offres: d.offres ?? [], etapes: d.etapes ?? [], sources: d.sources ?? [], etiquettes: d.etiquettes ?? [], du: d.du ?? "", au: d.au ?? "", tri: d.tri ?? "nom",
    correspondance: d.correspondance ?? null, nonCalculees: d.nonCalculees ?? false, comparer: d.comparer ?? "",
  };
}

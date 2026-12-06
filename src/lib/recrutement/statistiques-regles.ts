/**
 * Filtres et période des statistiques de recrutement (D-140, RG-STA-01 à 06) : fonctions pures, testées dans tests/recrutement-statistiques-filtres.test.ts.
 * Le navigateur n'envoie que des CHOIX (codes de service, identifiants d'offre, statuts, deux dates) : tout est relu ici, une valeur inconnue est ignorée.
 */
import { DOMAINES } from "./vivier-regles";
import type { StatutOffre } from "./regles";

/** RG-STA-01 : les brouillons ne sont jamais dans les statistiques (RG-REC-37) ; les trois autres statuts sont filtrables. */
export const STATUTS_STATS = ["publiee", "pourvue", "annulee"] as const satisfies readonly StatutOffre[];
export type StatutStats = (typeof STATUTS_STATS)[number];
/** RG-STA-01 : 9 services (codes du CSV, D-005), les mêmes que les directions du vivier. */
export const SERVICES_STATS = DOMAINES;
/** RG-STA-02 : une période de 3 ans au plus (36 mois dans l'histogramme). */
export const MOIS_MAX = 36;

export interface FiltreStats { services: string[]; offres: string[]; statuts: StatutStats[]; du: string; au: string }
export interface FiltreStatsBrut { services?: unknown; offres?: unknown; statuts?: unknown; du?: unknown; au?: unknown }

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
export function dateValide(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const m = DATE.exec(v);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}
const liste = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === "string" && v !== "" ? v.split(",") : []).filter((x): x is string => typeof x === "string").slice(0, 50);

/** RG-STA-02 : période par défaut = année civile du jour de référence (comme l'ancien sélecteur d'année, RG-REC-39). */
export function periodeParDefaut(dateRef: string): { du: string; au: string } {
  const a = dateRef.slice(0, 4);
  return { du: `${a}-01-01`, au: `${a}-12-31` };
}

export function nbMois(du: string, au: string): number {
  return (Number(au.slice(0, 4)) - Number(du.slice(0, 4))) * 12 + Number(au.slice(5, 7)) - Number(du.slice(5, 7)) + 1;
}

/**
 * RG-STA-01, 02 : lit les choix du navigateur. Valeurs inconnues ignorées (jamais d'erreur technique) ; dates invalides, inversées
 * ou période de plus de 36 mois → période par défaut ET message, pour que la personne sache pourquoi ses dates n'ont pas été prises.
 */
export function lireFiltreStats(brut: FiltreStatsBrut, offresConnues: ReadonlySet<string>, dateRef: string): { filtre: FiltreStats; message: string | null } {
  const codes = new Set<string>(SERVICES_STATS.map((s) => s.code));
  const services = [...new Set(liste(brut.services).filter((c) => codes.has(c)))];
  const offres = [...new Set(liste(brut.offres).filter((o) => offresConnues.has(o)))];
  const statuts = [...new Set(liste(brut.statuts).filter((s): s is StatutStats => (STATUTS_STATS as readonly string[]).includes(s)))];
  const def = periodeParDefaut(dateRef);
  const duB = brut.du === undefined || brut.du === "" ? def.du : brut.du;
  const auB = brut.au === undefined || brut.au === "" ? def.au : brut.au;
  let message: string | null = null;
  let du = def.du;
  let au = def.au;
  if (!dateValide(duB) || !dateValide(auB)) message = "Date invalide : la période de l'année en cours est affichée.";
  else if (duB > auB) message = "La date de début doit précéder la date de fin : la période de l'année en cours est affichée.";
  else if (nbMois(duB, auB) > MOIS_MAX) message = `La période ne peut pas dépasser ${MOIS_MAX} mois : la période de l'année en cours est affichée.`;
  else { du = duB; au = auB; }
  return { filtre: { services, offres, statuts, du, au }, message };
}

export const dansPeriode = (jour: string, f: { du: string; au: string }) => jour >= f.du && jour <= f.au;
/** Trace anonyme (RG-CAR-20) : seul le MOIS est connu ; elle compte si ce mois touche la période. */
export const moisDansPeriode = (mois: string, f: { du: string; au: string }) => mois.slice(0, 7) >= f.du.slice(0, 7) && mois.slice(0, 7) <= f.au.slice(0, 7);

/** RG-STA-04 : une offre est retenue si elle n'est pas en brouillon et passe les filtres de service, d'offre et de statut (listes vides = tout). */
export function offreRetenue(o: { id: string; code_service: string | null; statut: string }, f: FiltreStats): boolean {
  if (o.statut === "brouillon") return false;
  if (f.statuts.length && !(f.statuts as string[]).includes(o.statut)) return false;
  if (f.services.length && !f.services.includes(o.code_service ?? "")) return false;
  if (f.offres.length && !f.offres.includes(o.id)) return false;
  return true;
}

const NOMS_MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** RG-STA-05 (remplace le point 2 de RG-REC-39) : un compteur par mois de la période, mois sans recrutement à 0. */
export function recrutementsParMoisPeriode(datesIntegre: string[], f: { du: string; au: string }): { mois: string; libelle: string; valeur: number }[] {
  const n = Math.min(nbMois(f.du, f.au), MOIS_MAX);
  const annee0 = Number(f.du.slice(0, 4));
  const mois0 = Number(f.du.slice(5, 7)) - 1;
  const plusieursAnnees = f.du.slice(0, 4) !== f.au.slice(0, 4);
  const t = Array.from({ length: n }, (_, i) => {
    const a = annee0 + Math.floor((mois0 + i) / 12);
    const m = (mois0 + i) % 12;
    return { mois: `${a}-${String(m + 1).padStart(2, "0")}`, libelle: plusieursAnnees ? `${NOMS_MOIS[m]} ${String(a).slice(2)}` : NOMS_MOIS[m], valeur: 0 };
  });
  const index = new Map(t.map((x, i) => [x.mois, i]));
  for (const d of datesIntegre) if (dansPeriode(d, f)) { const i = index.get(d.slice(0, 7)); if (i !== undefined) t[i].valeur++; }
  return t;
}

/** Paramètres d'adresse (codes seulement) : sert au formulaire de filtres et au lien de retour. */
export function versRecherche(f: FiltreStats): string {
  const q = new URLSearchParams();
  if (f.services.length) q.set("services", f.services.join(","));
  if (f.offres.length) q.set("offres", f.offres.join(","));
  if (f.statuts.length) q.set("statuts", f.statuts.join(","));
  q.set("du", f.du);
  q.set("au", f.au);
  return q.toString();
}

/**
 * D-313 (idée 18) : période précédente = même nombre de jours, juste avant `du` (ex. 01/01 au 31/03 de 90 jours : les 90 jours d'avant).
 * Calcul pur ; les dates sont des jours AAAA-MM-JJ valides (déjà contrôlées par lireFiltreStats).
 */
export function periodePrecedente(du: string, au: string): { du: string; au: string } {
  const jours = Math.round((Date.parse(`${au}T00:00:00Z`) - Date.parse(`${du}T00:00:00Z`)) / 86400000) + 1;
  const fin = new Date(Date.parse(`${du}T00:00:00Z`) - 86400000);
  const debut = new Date(fin.getTime() - (jours - 1) * 86400000);
  return { du: debut.toISOString().slice(0, 10), au: fin.toISOString().slice(0, 10) };
}

/** D-313 : variation en % d'un indicateur ; null si la période précédente n'a rien à comparer (valeur absente ou nulle). */
export function variationPourcent(actuel: number | null, precedent: number | null): number | null {
  if (actuel === null || precedent === null || precedent === 0) return null;
  return Math.round(((actuel - precedent) / precedent) * 1000) / 10;
}

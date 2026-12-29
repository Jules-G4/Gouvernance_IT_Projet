/**
 * Agenda commun aux modules (lot 1, D-492) : calculs PURS (périodes, navigation, filtres, regroupement par jour). Aucun accès base ni réseau.
 * L'agenda est un module à part : GTA, entretiens (module C), recrutement et jours fériés y publient des événements en lecture seule (registre de fournisseurs).
 * Dates : « AAAA-MM-JJ », calcul en UTC (jamais dépendant du fuseau). Bornes de l'application : 2026-2027.
 */
import { ajouterJours, DATE_MAX, DATE_MIN, estDateIso } from "@/lib/absences/calendrier";

export type ModuleAgenda = "absences" | "entretiens" | "recrutement" | "reunions" | "arrivees" | "feries";
export const MODULES: readonly ModuleAgenda[] = ["absences", "entretiens", "recrutement", "reunions", "arrivees", "feries"];
export const LIBELLE_MODULE: Record<ModuleAgenda, string> = { absences: "Absences", entretiens: "Entretiens", recrutement: "Recrutement", reunions: "Réunions", arrivees: "Arrivées", feries: "Jours fériés" };
export type VueAgenda = "jour" | "semaine" | "mois";

/** Un événement publié par un module : jamais de contenu sensible (le fournisseur applique SES règles de droits). `fin` = dernier jour inclus. */
export interface EvenementAgenda {
  id: string; module: ModuleAgenda; titre: string; debut: string; fin: string; heure?: string;
  lien?: { href: string; libelle: string }; attention?: boolean;
  /** D-693 : réunion (identifiant pour ouvrir son détail), état en mot, annulée. */
  reunion?: string; etat?: string; annule?: boolean;
  /** RG-CAL-19 : fin « HH:MM » (grille horaire), réponse attendue (pointillés) et clé de l'écran d'invitation. */
  heureFin?: string; attente?: boolean; invitation?: string;
}

export const lireVue = (v: unknown): VueAgenda => (v === "jour" || v === "semaine" ? v : "mois");
export function lireDate(v: unknown, dateRef: string): string { return estDateIso(v) && v >= DATE_MIN && v <= DATE_MAX ? v : dateRef; }
/** Modules demandés dans l'adresse (liste séparée par des virgules) ; inconnus ignorés ; rien de valide = tous. */
export function lireModules(v: unknown): ModuleAgenda[] {
  const brut = typeof v === "string" ? v.split(",") : [];
  const m = MODULES.filter((x) => brut.includes(x));
  return m.length ? m : [...MODULES];
}

export const lundiDe = (d: string): string => ajouterJours(d, -((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7));
const premierDuMois = (d: string) => `${d.slice(0, 7)}-01`;
const moisDecale = (d: string, n: number): string => {
  const x = new Date(`${premierDuMois(d)}T00:00:00Z`); x.setUTCMonth(x.getUTCMonth() + n); return x.toISOString().slice(0, 10);
};
const dernierDuMois = (d: string) => ajouterJours(moisDecale(d, 1), -1);

/** Jours affichés : la semaine (lundi à dimanche) ou la grille du mois (du lundi précédant le 1er au dimanche suivant le dernier jour). */
export function periode(vue: VueAgenda, date: string): { du: string; au: string; jours: string[] } {
  if (vue === "jour") return { du: date, au: date, jours: [date] };
  const du = vue === "semaine" ? lundiDe(date) : lundiDe(premierDuMois(date));
  const fin = vue === "semaine" ? ajouterJours(du, 6) : ajouterJours(lundiDe(dernierDuMois(date)), 6);
  const jours: string[] = [];
  for (let j = du; j <= fin; j = ajouterJours(j, 1)) jours.push(j);
  return { du, au: fin, jours };
}

/** Dates des liens « précédent » et « suivant » ; null au-delà des bornes 2026-2027. */
export function navigation(vue: VueAgenda, date: string): { precedent: string | null; suivant: string | null } {
  if (vue === "jour") {
    const p1 = ajouterJours(date, -1), s1 = ajouterJours(date, 1);
    return { precedent: p1 >= DATE_MIN ? p1 : null, suivant: s1 <= DATE_MAX ? s1 : null };
  }
  const p = vue === "semaine" ? ajouterJours(date, -7) : moisDecale(date, -1);
  const s = vue === "semaine" ? ajouterJours(date, 7) : moisDecale(date, 1);
  const dansBornes = (d: string) => (vue === "semaine" ? periode("semaine", d).au >= DATE_MIN && lundiDe(d) <= DATE_MAX : dernierDuMois(d) >= DATE_MIN && premierDuMois(d) <= DATE_MAX);
  return { precedent: dansBornes(p) ? p : null, suivant: dansBornes(s) ? s : null };
}

export const evenementsDuJour = (evs: readonly EvenementAgenda[], jour: string): EvenementAgenda[] =>
  evs.filter((e) => e.debut <= jour && jour <= e.fin).sort((a, b) => (a.heure ?? "").localeCompare(b.heure ?? "") || a.titre.localeCompare(b.titre, "fr"));

export const filtrerModules = (evs: readonly EvenementAgenda[], modules: readonly ModuleAgenda[]) => evs.filter((e) => modules.includes(e.module));

/** Adresse d'une vue de l'agenda (filtres conservés ; « tous les modules » ne figure pas dans l'adresse). */
/** « 14:00 » + minutes, borné à 23:59. */
export function heurePlus(heure: string, minutes: number): string {
  const m = Math.min(23 * 60 + 59, Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3, 5)) + minutes);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function lienAgenda(vue: VueAgenda, date: string, modules: readonly ModuleAgenda[], equipe = false): string {
  const q = new URLSearchParams({ vue, date });
  if (equipe) q.set("equipe", "1");
  if (modules.length !== MODULES.length) q.set("modules", modules.join(","));
  return `/calendrier?${q.toString()}`;
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
export const libelleMois = (d: string) => `${MOIS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
export const nomJour = (d: string) => JOURS[(new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7];
export const jourLong = (d: string) => `${nomJour(d)} ${Number(d.slice(8, 10))} ${MOIS[Number(d.slice(5, 7)) - 1]}`;
export const libellePeriode = (vue: VueAgenda, date: string) => {
  if (vue === "mois") return libelleMois(date);
  if (vue === "jour") return `${jourLong(date)} ${date.slice(0, 4)}`;
  const { du, au } = periode("semaine", date);
  return `Semaine du ${Number(du.slice(8, 10))} ${MOIS[Number(du.slice(5, 7)) - 1]} au ${Number(au.slice(8, 10))} ${MOIS[Number(au.slice(5, 7)) - 1]} ${au.slice(0, 4)}`;
};

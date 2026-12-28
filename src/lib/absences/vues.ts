/**
 * Vues du calendrier de « Mes absences » (RG-GTA-160, D-150, D-151) : Semaine, Mois (par défaut), Année.
 * Calculs PURS de dates, sans donnée de personne ; le serveur ne reçoit rien de ce choix (affichage seulement).
 * Tests : tests/absences-vues-calendrier.test.ts.
 */
import { ajouterJours, DATE_MAX, DATE_MIN, jourSemaineIso, type DateIso } from "./calendrier";

export type VueCalendrier = "semaine" | "mois" | "annee";
export const VUES: readonly VueCalendrier[] = ["semaine", "mois", "annee"];
export const VUE_PAR_DEFAUT: VueCalendrier = "mois";

export type StatutMarque = "validee" | "en_attente" | "brouillon";
/** `teletravail` : le jour est un jour de télétravail (couleur propre, RG-GTA-176), pas une absence. */
/** `code` : « CP » ou « RTT » seulement (types sans donnée sensible) ; jamais le type d'une maladie ou d'un congé familial (D-099). */
export interface MarqueAbsence {
  debut: DateIso; fin: DateIso; statut: StatutMarque; teletravail?: boolean;
  /** Lettres affichées dans la case (RG-GTA-200) : voir `codeAffiche`. */
  code?: string;
  /** Pour le détail à droite quand on touche l'absence (RG-GTA-200) : ma propre demande seulement. */
  id?: string; libelle?: string; duree?: number | null;
}

/**
 * RG-GTA-200 (retour de Marie-Lou, PDF « modif GTA ») : toute absence posée porte des lettres dans le calendrier (ex. « RTT attente »).
 * CP, RTT, N+1, ANR et TT disent leur nom ; tout autre type affiche « Abs. » pour ne rien révéler d'une maladie ou d'un congé familial (D-099) :
 * le type exact est donné dans le détail qui s'ouvre au clic, pour la personne concernée seulement.
 */
export function codeAffiche(type: string): string {
  switch (type) {
    case "CP": return "CP";
    case "RTT": return "RTT";
    case "CONGE_N1": return "N+1";
    case "ANR": return "ANR";
    case "TELETRAVAIL": return "TT";
    default: return "Abs.";
  }
}

/** Lundi de la semaine qui contient `d` (semaine du lundi au dimanche). */
export const lundiDe = (d: DateIso): DateIso => ajouterJours(d, -(jourSemaineIso(d) - 1));

/** Les 7 jours (lundi au dimanche) de la semaine qui contient `d`. */
export const joursDeLaSemaine = (d: DateIso): DateIso[] => {
  const l = lundiDe(d);
  return Array.from({ length: 7 }, (_, i) => ajouterJours(l, i));
};

/** Décale de `n` semaines et reste dans les dates gérées par l'application (2026-01-01 à 2027-12-31). */
export function decalerSemaine(d: DateIso, n: number): DateIso {
  const cible = ajouterJours(d, 7 * n);
  if (cible < DATE_MIN) return lundiDe(DATE_MIN) < DATE_MIN ? DATE_MIN : lundiDe(DATE_MIN);
  return cible > DATE_MAX ? DATE_MAX : cible;
}

/** Statut de l'absence qui couvre le jour (la première trouvée) ou undefined. Week-ends et fériés ne sont jamais marqués. */
export const marqueDuJour = (j: DateIso, marques: readonly MarqueAbsence[] | undefined): StatutMarque | undefined =>
  marques?.find((m) => j >= m.debut && j <= m.fin)?.statut;

/** Code court (« CP » ou « RTT ») de l'absence qui couvre le jour, pour la case du calendrier (maquette de Marie-Lou, 16/12/2026). */
export const codeDuJour = (j: DateIso, marques: readonly MarqueAbsence[] | undefined): string | undefined =>
  marques?.find((m) => j >= m.debut && j <= m.fin)?.code;

/** L'absence qui couvre le jour (la première trouvée), pour ouvrir son détail. */
export const marqueComplete = (j: DateIso, marques: readonly MarqueAbsence[] | undefined): MarqueAbsence | undefined =>
  marques?.find((m) => j >= m.debut && j <= m.fin);

/** Vrai si l'absence qui couvre le jour (la première trouvée) est du télétravail. */
export const teletravailLeJour = (j: DateIso, marques: readonly MarqueAbsence[] | undefined): boolean =>
  marques?.find((m) => j >= m.debut && j <= m.fin)?.teletravail === true;

/** Les années affichables : bornes de l'application. */
export const anneeMin = Number(DATE_MIN.slice(0, 4));
export const anneeMax = Number(DATE_MAX.slice(0, 4));
export const decalerAnnee = (a: number, n: number) => Math.min(anneeMax, Math.max(anneeMin, a + n));

/** Jours d'un mois (cellules vides avant le 1er pour caler sur le lundi). */
export function cellulesDuMois(annee: number, mois: number): (DateIso | null)[] {
  const p = (n: number) => String(n).padStart(2, "0");
  const premier: DateIso = `${annee}-${p(mois)}-01`;
  const nb = new Date(Date.UTC(annee, mois, 0)).getUTCDate();
  const cellules: (DateIso | null)[] = Array(jourSemaineIso(premier) - 1).fill(null);
  for (let i = 1; i <= nb; i++) cellules.push(`${annee}-${p(mois)}-${p(i)}`);
  return cellules;
}

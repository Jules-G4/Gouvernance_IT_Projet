/**
 * Calendrier et durée des absences : FONCTIONS PURES (aucun accès réseau ni base), partagées par le serveur
 * (qui enregistre) et l'écran (qui n'affiche qu'un aperçu : même calcul, jamais un autre).
 * Testées dans tests/absences-calendrier.test.ts.
 *
 * Règles : RG-GTA-51 (jour ouvré), RG-GTA-52 et 53 (jours fériés 2026-2027, Pentecôte chômée, QA-01),
 * RG-GTA-54 (demi-journées), RG-GTA-55 (formule), RG-GTA-56 (aucun jour ouvré), RG-GTA-57 (temps partiel :
 * aucun effet), RG-GTA-58 (bornes 2026-2027), RG-GTA-68 (chevauchement).
 * Dates : chaînes « AAAA-MM-JJ » ; le calcul se fait en UTC pour ne jamais dépendre du fuseau ni de l'heure d'été.
 */

export type DateIso = string;

export const DATE_MIN = "2026-01-01";
export const DATE_MAX = "2027-12-31";

/** Les 11 fêtes légales, toutes chômées (RG-GTA-52). Liste fixe écrite ici ; un test la recoupe avec le calcul de Pâques. */
export const JOURS_FERIES: Readonly<Record<DateIso, string>> = {
  "2026-01-01": "Jour de l'an",
  "2026-04-06": "Lundi de Pâques",
  "2026-05-01": "Fête du travail",
  "2026-05-08": "Victoire 1945",
  "2026-05-14": "Ascension",
  "2026-05-25": "Lundi de Pentecôte",
  "2026-07-14": "Fête nationale",
  "2026-08-15": "Assomption",
  "2026-11-01": "Toussaint",
  "2026-11-11": "Armistice 1918",
  "2026-12-25": "Noël",
  "2027-01-01": "Jour de l'an",
  "2027-03-29": "Lundi de Pâques",
  "2027-05-01": "Fête du travail",
  "2027-05-06": "Ascension",
  "2027-05-08": "Victoire 1945",
  "2027-05-17": "Lundi de Pentecôte",
  "2027-07-14": "Fête nationale",
  "2027-08-15": "Assomption",
  "2027-11-01": "Toussaint",
  "2027-11-11": "Armistice 1918",
  "2027-12-25": "Noël",
};

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

const MS_JOUR = 86_400_000;

/** Date valide au format AAAA-MM-JJ (le 31/02 est refusé). */
export function estDateIso(v: unknown): v is DateIso {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

const enMs = (d: DateIso) => Date.parse(`${d}T00:00:00Z`);
export const ajouterJours = (d: DateIso, n: number): DateIso => new Date(enMs(d) + n * MS_JOUR).toISOString().slice(0, 10);
/** Nombre de jours entre deux dates (b − a). */
export const ecartJours = (a: DateIso, b: DateIso): number => Math.round((enMs(b) - enMs(a)) / MS_JOUR);
/** 1 = lundi … 7 = dimanche. */
export const jourSemaineIso = (d: DateIso): number => ((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
export const estWeekEnd = (d: DateIso) => jourSemaineIso(d) >= 6;
export const estFerie = (d: DateIso) => Object.prototype.hasOwnProperty.call(JOURS_FERIES, d);
/** Jour ouvré : du lundi au vendredi, hors jour férié (RG-GTA-51). */
export const estJourOuvre = (d: DateIso) => !estWeekEnd(d) && !estFerie(d);
export const dansBornes = (d: DateIso) => d >= DATE_MIN && d <= DATE_MAX;

/** Dimanche de Pâques (algorithme de Meeus/Jones/Butcher) : sert à recouper la liste fixe des fériés mobiles. */
export function dimanchePaques(annee: number): DateIso {
  const a = annee % 19, b = Math.floor(annee / 100), c = annee % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
  return `${annee}-${String(mois).padStart(2, "0")}-${String(jour).padStart(2, "0")}`;
}

/** Fériés mobiles d'une année : lundi de Pâques (+1), Ascension (+39), lundi de Pentecôte (+50). */
export function feriesMobiles(annee: number): { lundiPaques: DateIso; ascension: DateIso; lundiPentecote: DateIso } {
  const p = dimanchePaques(annee);
  return { lundiPaques: ajouterJours(p, 1), ascension: ajouterJours(p, 39), lundiPentecote: ajouterJours(p, 50) };
}

// ---------------------------------------------------------------------------
// Durée (RG-GTA-54, 55, 56, 57)
// ---------------------------------------------------------------------------

/**
 * Une absence : du premier au dernier jour inclus.
 * `debutApresMidi` : elle commence l'après-midi du premier jour ; `finAMidi` : elle finit à midi le dernier jour.
 * Pour un seul jour : « matin seulement » = finAMidi ; « après-midi seulement » = debutApresMidi (les deux : impossible).
 * Le taux de temps de travail n'a AUCUN effet (RG-GTA-57) : il n'est donc pas un paramètre.
 */
export interface Periode {
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
}

/** Durée en jours ouvrés, par pas de 0,5 (RG-GTA-55). Période invalide (fin avant début) : 0. */
export function calculerDuree(p: Periode): number {
  if (!estDateIso(p.debut) || !estDateIso(p.fin) || p.fin < p.debut) return 0;
  if (p.debut === p.fin && p.debutApresMidi && p.finAMidi) return 0;
  let total = 0;
  for (let d = p.debut; d <= p.fin; d = ajouterJours(d, 1)) {
    if (!estJourOuvre(d)) continue;
    let poids = 1;
    if (p.debut === p.fin) {
      poids = p.debutApresMidi || p.finAMidi ? 0.5 : 1;
    } else if (d === p.debut && p.debutApresMidi) poids = 0.5;
    else if (d === p.fin && p.finAMidi) poids = 0.5;
    total += poids;
  }
  return total;
}

/** « 3 jours ouvrés », « 0,5 jour ouvré », « 1,5 jour ouvré » (pluriel dès 2). */
export function libelleDuree(n: number): string {
  const txt = String(n).replace(".", ",");
  return `${txt} ${n >= 2 ? "jours ouvrés" : "jour ouvré"}`;
}

/** Les jours non comptés d'une période, avec la raison : sert à l'explication de la bulle de calcul (RG-GTA-52). */
export function joursNonComptes(p: Periode): { jour: DateIso; raison: "ferie" | "week-end"; libelle?: string }[] {
  const r: { jour: DateIso; raison: "ferie" | "week-end"; libelle?: string }[] = [];
  if (!estDateIso(p.debut) || !estDateIso(p.fin) || p.fin < p.debut || ecartJours(p.debut, p.fin) > 400) return r;
  for (let d = p.debut; d <= p.fin; d = ajouterJours(d, 1)) {
    if (estFerie(d)) r.push({ jour: d, raison: "ferie", libelle: JOURS_FERIES[d] });
    else if (estWeekEnd(d)) r.push({ jour: d, raison: "week-end" });
  }
  return r;
}

// ---------------------------------------------------------------------------
// Chevauchement (RG-GTA-68)
// ---------------------------------------------------------------------------

const numeroJour = (d: DateIso) => Math.round(enMs(d) / MS_JOUR);
const dateDuNumero = (n: number): DateIso => new Date(n * MS_JOUR).toISOString().slice(0, 10);

/** Position en demi-journées : début = 2 × jour (+1 si l'après-midi), fin = 2 × jour + (1 si à midi, sinon 2). Fin exclue. */
function positions(p: Periode): { s: number; e: number } {
  return { s: numeroJour(p.debut) * 2 + (p.debutApresMidi ? 1 : 0), e: numeroJour(p.fin) * 2 + (p.finAMidi ? 1 : 2) };
}

/**
 * Deux absences se chevauchent si leur zone commune n'est pas vide ET contient au moins un jour ouvré
 * (un chevauchement sur un samedi, un dimanche ou un férié n'en est pas un). Matin + après-midi du même jour : pas de chevauchement.
 * Même calcul que la fonction SQL chevauchement_absence.
 */
export function seChevauchent(a: Periode, b: Periode): boolean {
  const pa = positions(a), pb = positions(b);
  const s = Math.max(pa.s, pb.s), e = Math.min(pa.e, pb.e);
  if (s >= e) return false;
  for (let j = Math.floor(s / 2); j <= Math.floor((e - 1) / 2); j++) {
    if (estJourOuvre(dateDuNumero(j))) return true;
  }
  return false;
}

/** RG-GTA-189 : un seul jour touché (dernier jour absent) = absence d'un jour ; sinon le dernier jour choisi. Fonction pure. */
export function finEffective(debut: string, fin: string): string {
  return fin || debut;
}

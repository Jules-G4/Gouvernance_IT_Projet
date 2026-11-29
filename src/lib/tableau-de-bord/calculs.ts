/**
 * Calculs du tableau de bord manager : FONCTIONS PURES (aucun accès réseau ni base), testées dans tests/tableau-de-bord.test.ts.
 *
 * Règles : RG-GTA-120 (semaine, bornes, 12 mois), RG-GTA-121 (jours d'absence du mois, jours compris dans le mois),
 * RG-GTA-122 (solde moyen, arrondi à l'écart de zéro), RG-GTA-117 (salariés), RG-GTA-142 (un seul périmètre : l'équipe ; RG-GTA-115 remplacée).
 * La liste des absents et le total du mois partent de la MÊME fonction (joursDansFenetre) : jamais de soustraction d'un type (RG-GTA-120 point 1).
 */
import { ajouterJours, calculerDuree, DATE_MAX, DATE_MIN, estDateIso, jourSemaineIso, type DateIso } from "@/lib/absences/calendrier";

// ---------------------------------------------------------------------------
// Périmètre (RG-GTA-142, D-130) : l'équipe du manager, sans choix possible
// ---------------------------------------------------------------------------

export type PerimetreTdb = "equipes";
export const PERIMETRE_PAR_DEFAUT: PerimetreTdb = "equipes";
/**
 * Valeurs acceptées dans l'entrée : « equipes », et l'ancienne valeur « ligne » (liens enregistrés avant D-130), IGNORÉE :
 * le périmètre reste l'équipe (CT-ALIGN-03). Toute autre valeur (« entreprise », un identifiant…) est refusée (CT-TB-05).
 */
export const estValeurPerimetreAcceptee = (v: unknown): boolean => v === "equipes" || v === "ligne";

// ---------------------------------------------------------------------------
// Semaines et mois (RG-GTA-120, 121)
// ---------------------------------------------------------------------------

/** Lundi de la semaine qui contient la date. */
export const lundiDe = (d: DateIso): DateIso => ajouterJours(d, -(jourSemaineIso(d) - 1));
export const dimancheDe = (lundi: DateIso): DateIso => ajouterJours(lundi, 6);

/** Même jour, 12 mois plus tôt (le 29/02 retombe sur le dernier jour de février). */
export function ilYaDouzeMois(d: DateIso): DateIso {
  const [a, m, j] = d.split("-").map(Number);
  const x = new Date(Date.UTC(a - 1, m - 1, j));
  if (x.getUTCMonth() !== m - 1) x.setUTCDate(0);
  return x.toISOString().slice(0, 10);
}

export interface BornesSemaines {
  /** Plus ancien lundi consultable : celui de la semaine qui contient (date du jour − 12 mois), sans passer sous le calendrier (01/01/2026). */
  premierLundi: DateIso;
  /** Dernier lundi consultable : le calendrier s'arrête au 31/12/2027. */
  dernierLundi: DateIso;
  /** Date limite en arrière pour le message « Tu ne peux pas remonter avant le … ». */
  limitePassee: DateIso;
}

export function bornesSemaines(dateRef: DateIso): BornesSemaines {
  const limite12 = ilYaDouzeMois(dateRef);
  const limitePassee = limite12 < DATE_MIN ? DATE_MIN : limite12;
  const lundi12 = lundiDe(limite12);
  // Un lundi antérieur au 01/01/2026 (29/12/2025) est hors calendrier : la première semaine consultable est alors celle du 05/01/2026.
  const premierLundi = lundi12 < DATE_MIN ? ajouterJours(lundiDe(DATE_MIN), 7) : lundi12;
  return { premierLundi, dernierLundi: lundiDe(DATE_MAX), limitePassee };
}

export type ChoixSemaine = { ok: true; lundi: DateIso } | { ok: false };

/**
 * Semaine demandée : absente = semaine en cours. Sinon la valeur doit être un LUNDI valide compris entre les bornes
 * (la date « du jour » envoyée par le navigateur n'existe pas : seule la semaine demandée est lue, jamais l'heure).
 */
export function choisirSemaine(demandee: unknown, dateRef: DateIso): ChoixSemaine {
  if (demandee === undefined || demandee === null || demandee === "") return { ok: true, lundi: lundiDe(dateRef) };
  if (!estDateIso(demandee) || jourSemaineIso(demandee) !== 1) return { ok: false };
  const b = bornesSemaines(dateRef);
  if (demandee < b.premierLundi || demandee > b.dernierLundi) return { ok: false };
  return { ok: true, lundi: demandee };
}

export const premierDuMois = (d: DateIso): DateIso => `${d.slice(0, 7)}-01`;
export function dernierDuMois(d: DateIso): DateIso {
  const [a, m] = d.split("-").map(Number);
  return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Jours compris dans une fenêtre (semaine ou mois)
// ---------------------------------------------------------------------------

export interface PeriodeAbsence {
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
}

/**
 * Jours ouvrés d'une absence COMPRIS dans [du ; au] (pondération de RG-GTA-55 : week-end et fériés = 0, demi-journée = 0,5).
 * On recoupe l'absence à la fenêtre ; le côté recoupé n'a plus de demi-journée (le jour entier de la fenêtre compte).
 * 28/12/2026 → 05/01/2027 : 4 j dans le mois de décembre, 2 j dans celui de janvier (01/01 férié).
 */
export function joursDansFenetre(a: PeriodeAbsence, du: DateIso, au: DateIso): number {
  if (a.fin < du || a.debut > au) return 0;
  const debutCoupe = a.debut < du;
  const finCoupee = a.fin > au;
  return calculerDuree({
    debut: debutCoupe ? du : a.debut,
    fin: finCoupee ? au : a.fin,
    debutApresMidi: debutCoupe ? false : a.debutApresMidi,
    finAMidi: finCoupee ? false : a.finAMidi,
  });
}

// ---------------------------------------------------------------------------
// Moyenne des soldes (RG-GTA-122)
// ---------------------------------------------------------------------------

/**
 * Moyenne simple en DIXIÈMES de jour entiers, arrondie au dixième le plus proche, la moitié à l'écart de zéro
 * (7,05 → 7,1 ; −0,05 → −0,1). Aucune erreur de virgule flottante : tout se fait sur des entiers. null si personne.
 */
export function moyenneDixiemes(soldes: readonly number[]): number | null {
  if (soldes.length === 0) return null;
  const somme = soldes.reduce((s, x) => s + Math.round(x * 10), 0);
  const n = soldes.length;
  const absolu = Math.floor((2 * Math.abs(somme) + n) / (2 * n));
  return (somme < 0 ? -absolu : absolu) / 10;
}

/** Salarié titulaire de CP et de RTT : CDI, CDD, alternance (freelances et stagiaires exclus, D-008, D-021). */
export const estSalarieAvecSoldes = (typeContrat: string) => typeContrat === "CDI" || typeContrat === "CDD" || typeContrat === "Alternance";

// ---------------------------------------------------------------------------
// Libellés de dates (RG-GTA-120 point 2, M-TDB-19)
// ---------------------------------------------------------------------------

const jm = (d: DateIso) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

/** « 18/12 », « 14/12 au 15/12 », « 24/12 après-midi au 28/12 », « 21/12 matin » (dates de l'absence ENTIÈRE). */
export function texteDates(a: PeriodeAbsence): string {
  if (a.debut === a.fin) return `${jm(a.debut)}${a.debutApresMidi ? " après-midi" : a.finAMidi ? " matin" : ""}`;
  return `${jm(a.debut)}${a.debutApresMidi ? " après-midi" : ""} au ${jm(a.fin)}${a.finAMidi ? " matin" : ""}`;
}

/** Colonne « Matin / après-midi » de l'export : vide pour une journée entière. */
export function momentExport(a: PeriodeAbsence): string {
  if (a.debut === a.fin) return a.debutApresMidi ? "Après-midi" : a.finAMidi ? "Matin" : "";
  return [a.debutApresMidi ? "Début l'après-midi" : "", a.finAMidi ? "Fin le matin" : ""].filter(Boolean).join(" ; ");
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const nomDuMois = (d: DateIso) => MOIS[Number(d.slice(5, 7)) - 1];
export const dateComplete = (d: DateIso) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

/** « Du 14 au 20 décembre 2026 » ; à cheval sur deux mois : « Du 28 décembre 2026 au 3 janvier 2027 ». */
export function intituleSemaine(lundi: DateIso): string {
  const dim = dimancheDe(lundi);
  const j = (d: DateIso) => String(Number(d.slice(8, 10)));
  if (lundi.slice(0, 7) === dim.slice(0, 7)) return `Du ${j(lundi)} au ${j(dim)} ${nomDuMois(dim)} ${dim.slice(0, 4)}`;
  const a = lundi.slice(0, 4) === dim.slice(0, 4) ? "" : ` ${lundi.slice(0, 4)}`;
  return `Du ${j(lundi)} ${nomDuMois(lundi)}${a} au ${j(dim)} ${nomDuMois(dim)} ${dim.slice(0, 4)}`;
}

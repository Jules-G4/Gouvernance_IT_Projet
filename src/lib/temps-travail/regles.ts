/**
 * Calculs purs du temps de travail (RG-GTA-203 à 207, D-704) : régime par défaut, durée des plages, RTT au-delà de 35 h, repos indicatifs du forfait jours,
 * alertes RH et contrôle de la saisie. Aucune dépendance à Next.js ni à Supabase.
 * Le CDC ne dit rien du régime ni de l'acquisition des RTT : ce sont des choix de l'équipe (réponses de Marie-Lou du 29/12/2026). Le solde RTT du fichier reste la base (CDC §4.1, §5.3).
 */
import { estFerie, estWeekEnd, ajouterJours, type DateIso } from "@/lib/absences/calendrier";

export type Regime = "horaire" | "forfait_jours";
/** Clé « 1 » à « 5 » (lundi à vendredi) ; chaque jour : 0 à 2 plages [début, fin] au format HH:MM. */
export type Plages = Record<string, [string, string][]>;

export const HEURES_LEGALES = 35;
/** Semaines travaillées dans l'année pour le calcul des RTT (52 semaines moins 5 semaines de congés payés). Simplification assumée. */
export const SEMAINES_TRAVAILLEES = 47;
export const CP_ANNUELS_JOURS_OUVRES = 25;
export const JOURS_DU_FORFAIT_MAX = 366;

/** RG-GTA-203 : lundi au vendredi, 9 h 00-12 h 30 et 14 h 00-17 h 30, soit 35 h par semaine. */
export const PLAGES_STANDARD: Plages = Object.fromEntries(["1", "2", "3", "4", "5"].map((j) => [j, [["09:00", "12:30"], ["14:00", "17:30"]]])) as Plages;

const enMinutes = (h: string): number | null => {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(h);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** Durée hebdomadaire des plages, en heures (arrondie au dixième). Une plage invalide compte 0. */
export function heuresDesPlages(plages: Plages | null | undefined): number {
  let min = 0;
  for (const j of Object.keys(plages ?? {})) for (const [a, b] of plages![j] ?? []) {
    const x = enMinutes(a), y = enMinutes(b);
    if (x !== null && y !== null && y > x) min += y - x;
  }
  return Math.round((min / 60) * 10) / 10;
}

/** RG-GTA-203 : sans régime enregistré, un Cadre est au forfait jours, les autres au régime horaire (35 h × taux de temps de travail). */
export function regimeParDefaut(niveauClassification: string | null | undefined, taux: number): { regime: Regime; heuresHebdo: number | null; plages: Plages | null } {
  if (/^cadre/i.test((niveauClassification ?? "").trim())) return { regime: "forfait_jours", heuresHebdo: null, plages: null };
  const heures = Math.round(HEURES_LEGALES * (taux > 0 && taux <= 1 ? taux : 1) * 10) / 10;
  return { regime: "horaire", heuresHebdo: heures, plages: taux >= 1 ? PLAGES_STANDARD : null };
}

const arrondiDemi = (n: number) => Math.round(n * 2) / 2;

/**
 * RG-GTA-204 (option B de Marie-Lou) : RTT annuels d'un régime horaire au-delà de 35 h = (H − 35) × 47 semaines ÷ (H ÷ 5 jours), arrondi au demi-jour.
 * Exemple : 39 h → 4 × 47 ÷ 7,8 = 24,1 → 24 jours. À 35 h ou moins : 0 (aucune acquisition).
 */
export function rttAnnuels(heuresHebdo: number): number {
  if (!(heuresHebdo > HEURES_LEGALES)) return 0;
  return arrondiDemi(((heuresHebdo - HEURES_LEGALES) * SEMAINES_TRAVAILLEES) / (heuresHebdo / 5));
}

/** Part de l'année restant à courir à la date d'effet (jours calendaires du jour d'effet au 31/12 inclus, sur 365). */
export function proratiseAnnee(dateEffet: DateIso): number {
  const annee = Number(dateEffet.slice(0, 4));
  const fin = `${annee}-12-31`;
  const restant = Math.round((Date.parse(`${fin}T00:00:00Z`) - Date.parse(`${dateEffet}T00:00:00Z`)) / 86_400_000) + 1;
  return Math.min(1, Math.max(0, restant / 365));
}

/** RTT à ajouter au solde pour cet enregistrement : part de l'année en cours, moins ce qui a déjà été crédité la même année (jamais de double crédit). */
export function rttACrediter(heuresHebdo: number, dateEffet: DateIso, dejaCreditesCetteAnnee: number): number {
  const du = arrondiDemi(rttAnnuels(heuresHebdo) * proratiseAnnee(dateEffet));
  return Math.max(0, Math.round((du - Math.max(0, dejaCreditesCetteAnnee)) * 10) / 10);
}

/**
 * RG-GTA-205 : repos théoriques du forfait jours, à titre INDICATIF (le solde RTT du fichier reste le solde réel).
 * Jours de l'année − week-ends − 25 jours de CP − jours fériés tombant un jour ouvré − nombre de jours du forfait. Jamais négatif.
 */
export interface DetailRepos { jours: number; weekEnds: number; conges: number; feries: number; forfait: number; repos: number }
/** RG-GTA-232 : le calcul des repos du forfait, terme par terme, pour l'expliquer à l'écran. */
export function detailReposForfait(annee: number, joursForfait: number): DetailRepos {
  const debut = `${annee}-01-01`;
  const nb = (annee % 4 === 0 && (annee % 100 !== 0 || annee % 400 === 0)) ? 366 : 365;
  let weekEnds = 0, feriesOuvres = 0;
  for (let i = 0; i < nb; i++) {
    const d = ajouterJours(debut, i);
    if (estWeekEnd(d)) weekEnds++;
    else if (estFerie(d)) feriesOuvres++;
  }
  return { jours: nb, weekEnds, conges: CP_ANNUELS_JOURS_OUVRES, feries: feriesOuvres, forfait: joursForfait, repos: Math.max(0, nb - weekEnds - CP_ANNUELS_JOURS_OUVRES - feriesOuvres - joursForfait) };
}
export const reposTheoriquesForfait = (annee: number, joursForfait: number): number => detailReposForfait(annee, joursForfait).repos;

export interface RegimeEnVigueur {
  regime: Regime;
  heuresHebdo: number | null;
  plages: Plages | null;
  joursForfait: number | null;
  accordCollectif: boolean;
  conventionIndividuelle: boolean;
  /** vrai si aucun régime n'a été enregistré : valeurs par défaut de la RG-GTA-203. */
  parDefaut: boolean;
}

/** RG-GTA-206 : alertes visibles du RH seul. Chaque règle manquante est signalée, jamais inventée ; aucun solde n'est modifié ni bloqué. */
export function alertesTempsTravail(a: { regime: RegimeEnVigueur; niveauClassification: string | null | undefined; soldeRttFichier: number | null; taux: number }): string[] {
  const r = a.regime;
  const al: string[] = [];
  if (r.regime === "forfait_jours") {
    if (r.joursForfait === null) al.push("Nombre de jours du forfait non renseigné : les repos du forfait ne sont pas calculés.");
    if (!r.accordCollectif || !r.conventionIndividuelle) al.push("Éligibilité au forfait jours à confirmer : cocher l'accord collectif applicable et la convention individuelle signée.");
    if (!/^cadre/i.test((a.niveauClassification ?? "").trim())) al.push("Forfait jours pour un niveau autre que Cadre : vérifier l'autonomie de la personne.");
  } else {
    if (!r.plages) al.push("Plages horaires non renseignées (temps partiel) : à saisir.");
    if ((a.soldeRttFichier ?? 0) > 0 && (r.heuresHebdo ?? 0) <= HEURES_LEGALES) al.push(`Solde RTT de ${a.soldeRttFichier} j dans le fichier pour un salarié au régime horaire sans dépassement de 35 h : à vérifier. Le solde n'est pas modifié.`);
  }
  return al;
}

export interface SaisieTempsTravail {
  regime: unknown; dateEffet: unknown; heuresHebdo: unknown; plages: unknown; cycle: unknown; joursForfait: unknown; accordCollectif: unknown; conventionIndividuelle: unknown;
}
export type SaisieControlee =
  | { ok: true; regime: Regime; dateEffet: DateIso; heuresHebdo: number | null; plages: Plages | null; cycle: string | null; joursForfait: number | null; accordCollectif: boolean; conventionIndividuelle: boolean }
  | { ok: false; message: string };

const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;

/** RG-GTA-207 : contrôles de saisie du bloc « Temps de travail » (rejouées sur le serveur). */
export function controlerSaisieTempsTravail(s: SaisieTempsTravail): SaisieControlee {
  if (s.regime !== "horaire" && s.regime !== "forfait_jours") return { ok: false, message: "Choisis le régime : horaire ou forfait jours." };
  const d = typeof s.dateEffet === "string" ? s.dateEffet : "";
  if (!DATE_ISO.test(d) || new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) !== d) return { ok: false, message: "Indique la date d'effet." };
  const cycle = typeof s.cycle === "string" && s.cycle.trim() !== "" ? s.cycle.trim() : null;
  if (cycle && cycle.length > 60) return { ok: false, message: "Le cycle dépasse 60 caractères." };
  const accord = s.accordCollectif === true, convention = s.conventionIndividuelle === true;
  if (s.regime === "forfait_jours") {
    const brut = typeof s.joursForfait === "number" ? s.joursForfait : typeof s.joursForfait === "string" && s.joursForfait.trim() !== "" ? Number(s.joursForfait) : null;
    if (brut !== null && (!Number.isInteger(brut) || brut < 1 || brut > JOURS_DU_FORFAIT_MAX)) return { ok: false, message: `Le nombre de jours du forfait doit être un entier entre 1 et ${JOURS_DU_FORFAIT_MAX}.` };
    return { ok: true, regime: "forfait_jours", dateEffet: d, heuresHebdo: null, plages: null, cycle, joursForfait: brut, accordCollectif: accord, conventionIndividuelle: convention };
  }
  const plages: Plages = {};
  const brutes = (typeof s.plages === "object" && s.plages !== null ? s.plages : {}) as Record<string, unknown>;
  for (const j of ["1", "2", "3", "4", "5"]) {
    const l = brutes[j];
    if (l === undefined) continue;
    if (!Array.isArray(l) || l.length > 2) return { ok: false, message: "Chaque jour accepte au plus deux plages." };
    const jour: [string, string][] = [];
    for (const p of l) {
      if (!Array.isArray(p) || p.length !== 2 || typeof p[0] !== "string" || typeof p[1] !== "string") return { ok: false, message: "Plage horaire invalide." };
      const x = enMinutes(p[0]), y = enMinutes(p[1]);
      if (x === null || y === null || y <= x) return { ok: false, message: "Chaque plage doit aller d'une heure de début à une heure de fin plus tardive (HH:MM)." };
      jour.push([p[0], p[1]]);
    }
    if (jour.length === 2 && enMinutes(jour[1][0])! < enMinutes(jour[0][1])!) return { ok: false, message: "Les deux plages d'un même jour ne doivent pas se chevaucher." };
    if (jour.length) plages[j] = jour;
  }
  const h = typeof s.heuresHebdo === "number" ? s.heuresHebdo : typeof s.heuresHebdo === "string" ? Number(s.heuresHebdo.replace(",", ".")) : NaN;
  const calcule = heuresDesPlages(plages);
  const heures = Number.isFinite(h) && h > 0 ? Math.round(h * 10) / 10 : calcule;
  if (!(heures > 0) || heures > 60) return { ok: false, message: "Indique la durée hebdomadaire (entre 0,1 et 60 heures) ou saisis les plages." };
  if (Object.keys(plages).length > 0 && Math.abs(calcule - heures) > 0.05) return { ok: false, message: `Les plages font ${calcule} h par semaine, la durée indiquée est de ${heures} h : mets-les d'accord.` };
  return { ok: true, regime: "horaire", dateEffet: d, heuresHebdo: heures, plages: Object.keys(plages).length ? plages : null, cycle, joursForfait: null, accordCollectif: accord, conventionIndividuelle: convention };
}

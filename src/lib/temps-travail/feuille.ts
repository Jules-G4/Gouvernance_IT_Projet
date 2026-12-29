/**
 * Feuille de temps hebdomadaire (RG-GTA-208 à 213, D-705) : calculs et contrôles purs. Pas de pointage ni de badgeur : la personne DÉCLARE ses heures
 * (régime horaire) ou ses journées et demi-journées (forfait jours). Le prévu vient du régime (RG-GTA-203) et est figé à l'enregistrement : une modification
 * ultérieure du planning n'écrase jamais ce qui a été déclaré. Un écart avec le prévu n'est pas une heure supplémentaire (aucun calcul d'heures sup).
 */
import { ajouterJours, estDateIso, estFerie, jourSemaineIso, type DateIso } from "@/lib/absences/calendrier";
import { heuresDesPlages, type Plages, type RegimeEnVigueur } from "./regles";

export type NatureJour = "travail" | "ferie" | "conge";
export type ForfaitJour = "journee" | "demi" | "aucun";
export type PlagesJour = [string, string][];
export const DELAI_SEMAINES_PASSEES = 8;

/** Lundi de la semaine de la date donnée. */
export const lundiDe = (d: DateIso): DateIso => ajouterJours(d, -(jourSemaineIso(d) - 1));
/** Les cinq jours ouvrés (lundi à vendredi) d'une semaine. */
export const joursDeSemaine = (lundi: DateIso): DateIso[] => [0, 1, 2, 3, 4].map((i) => ajouterJours(lundi, i));

/** RG-GTA-209 : un jour férié est « Férié » ; un jour couvert par une absence validée est « Congé » (il ne compte pas comme temps travaillé). */
export const natureDuJour = (jour: DateIso, conges: ReadonlySet<DateIso>): NatureJour => (estFerie(jour) ? "ferie" : conges.has(jour) ? "conge" : "travail");

/** Prévu d'un jour selon le régime : plages du jour (horaire) ou « journée » (forfait jours). */
export function prevuDuJour(r: RegimeEnVigueur, jour: DateIso): PlagesJour | ForfaitJour {
  if (r.regime === "forfait_jours") return "journee";
  return (r.plages as Plages | null)?.[String(jourSemaineIso(jour))] ?? [];
}

export const heuresDuJour = (p: PlagesJour): number => heuresDesPlages({ "1": p });
export const valeurForfait = (f: ForfaitJour): number => (f === "journee" ? 1 : f === "demi" ? 0.5 : 0);

export interface JourEnregistre {
  regime: "horaire" | "forfait_jours";
  prevu: PlagesJour | ForfaitJour;
  conforme: boolean;
  declare: PlagesJour | ForfaitJour;
}
export interface JourContexte { jour: DateIso; nature: NatureJour; regime: RegimeEnVigueur }
export type SaisieJours = Record<string, { conforme?: unknown; declare?: unknown }>;

const HEURE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));

function plagesValides(v: unknown): PlagesJour | null {
  if (!Array.isArray(v) || v.length > 2) return null;
  const out: PlagesJour = [];
  for (const p of v) {
    if (!Array.isArray(p) || p.length !== 2 || typeof p[0] !== "string" || typeof p[1] !== "string" || !HEURE.test(p[0]) || !HEURE.test(p[1]) || minutes(p[1]) <= minutes(p[0])) return null;
    out.push([p[0], p[1]]);
  }
  if (out.length === 2 && minutes(out[1][0]) < minutes(out[0][1])) return null;
  return out;
}

export type ResultatJours = { ok: true; jours: Record<string, JourEnregistre | { nature: "ferie" | "conge" }> } | { ok: false; message: string };

/**
 * RG-GTA-208 : contrôle de la saisie d'une semaine. « Conforme au planning » reprend le prévu ; sinon la personne corrige les plages (horaire) ou choisit
 * journée, demi-journée ou aucun (forfait jours). Les jours fériés et les congés validés ne se déclarent pas.
 */
export function controlerJours(saisie: unknown, contexte: JourContexte[]): ResultatJours {
  const brut = (typeof saisie === "object" && saisie !== null ? saisie : {}) as SaisieJours;
  const jours: Record<string, JourEnregistre | { nature: "ferie" | "conge" }> = {};
  for (const c of contexte) {
    if (c.nature !== "travail") { jours[c.jour] = { nature: c.nature }; continue; }
    const e = brut[c.jour];
    if (!e) return { ok: false, message: `Renseigne le ${c.jour.split("-").reverse().join("/")} : conforme au planning, ou corrige-le.` };
    const prevu = prevuDuJour(c.regime, c.jour);
    if (e.conforme === true) { jours[c.jour] = { regime: c.regime.regime, prevu, conforme: true, declare: prevu }; continue; }
    if (c.regime.regime === "forfait_jours") {
      if (e.declare !== "journee" && e.declare !== "demi" && e.declare !== "aucun") return { ok: false, message: "Au forfait jours, choisis journée, demi-journée ou aucun." };
      jours[c.jour] = { regime: "forfait_jours", prevu, conforme: false, declare: e.declare };
    } else {
      const p = plagesValides(e.declare);
      if (!p) return { ok: false, message: "Chaque plage va d'une heure de début à une heure de fin plus tardive (HH:MM), deux plages au plus par jour, sans chevauchement." };
      jours[c.jour] = { regime: "horaire", prevu, conforme: false, declare: p };
    }
  }
  return { ok: true, jours };
}

export interface TotauxSemaine { prevuHeures: number; realiseHeures: number; prevuJours: number; realiseJours: number }

/** Totaux de la semaine : heures (régime horaire) et jours (forfait jours), jamais mélangés. Les fériés et congés comptent 0. */
export function totauxSemaine(jours: Record<string, JourEnregistre | { nature: "ferie" | "conge" } | undefined>): TotauxSemaine {
  const t: TotauxSemaine = { prevuHeures: 0, realiseHeures: 0, prevuJours: 0, realiseJours: 0 };
  for (const j of Object.values(jours)) {
    if (!j || !("regime" in j)) continue;
    if (j.regime === "horaire") {
      t.prevuHeures += heuresDuJour(j.prevu as PlagesJour);
      t.realiseHeures += heuresDuJour(j.declare as PlagesJour);
    } else {
      t.prevuJours += valeurForfait(j.prevu as ForfaitJour);
      t.realiseJours += valeurForfait(j.declare as ForfaitJour);
    }
  }
  const r = (n: number) => Math.round(n * 10) / 10;
  return { prevuHeures: r(t.prevuHeures), realiseHeures: r(t.realiseHeures), prevuJours: t.prevuJours, realiseJours: t.realiseJours };
}

/** Semaine déclarable : lundi, pas dans le futur, au plus 8 semaines en arrière. */
export function semaineDeclarable(semaine: unknown, aujourdhui: DateIso): semaine is DateIso {
  if (typeof semaine !== "string" || !estDateIso(semaine) || jourSemaineIso(semaine) !== 1) return false;
  const courante = lundiDe(aujourdhui);
  return semaine <= courante && semaine >= ajouterJours(courante, -7 * DELAI_SEMAINES_PASSEES);
}

export const SEMAINES_A_VENIR = 4;
/** RG-GTA-220 : semaine consultable (lecture) : lundi, de 8 semaines en arrière à 4 semaines en avant ; seule une semaine passée ou en cours se déclare. */
export function semaineConsultable(semaine: unknown, aujourdhui: DateIso): semaine is DateIso {
  if (typeof semaine !== "string" || !estDateIso(semaine) || jourSemaineIso(semaine) !== 1) return false;
  const courante = lundiDe(aujourdhui);
  return semaine <= ajouterJours(courante, 7 * SEMAINES_A_VENIR) && semaine >= ajouterJours(courante, -7 * DELAI_SEMAINES_PASSEES);
}

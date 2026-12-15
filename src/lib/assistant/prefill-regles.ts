/**
 * Jules expert, lot L6 (D-472) : formulaires préremplis (niveau N1 du cadrage D-340). Calculs PURS : Jules ne fait que PRÉPARER l'adresse d'un écran avec
 * des valeurs de départ ; rien n'est enregistré, le serveur de l'écran revalide tout à l'envoi (durée, solde, chevauchement, droits).
 * Paramètres d'adresse en liste fermée : `debut`, `fin` (AAAA-MM-JJ, relus par datesPrereremplies) et `poste` (intitulé qui doit figurer dans la liste
 * des postes de référence de la personne RH, sinon ignoré). Jamais d'identifiant de personne, jamais de texte libre.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { datesPrereremplies } from "@/lib/absences/prefill";
import { jetons } from "./comprehension";

const MOIS: Record<string, number> = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
const sans = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const iso = (a: number, m: number, j: number) => `${String(a).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;
const MOTS_AVANT_JOUR = new Set(["du", "le", "au", "a", "et", "jusqu", "jusquau", "partir", "depuis"]);

interface Trouve { jour: number; mois: number | null; annee: number | null }

/**
 * Une ou deux dates écrites dans la phrase : « du 21 au 24 décembre », « le 05/01 », « du 21/12 au 24/12/2026 », « demain », « 2026-12-21 ».
 * Sans année : l'année de la date de référence, ou la suivante si la date serait déjà passée de plus de trente jours. Rien de valide : null.
 */
export function datesDansLaPhrase(texte: string, dateRef: string): { debut: string; fin: string } | null {
  const t = sans(texte);
  const an = Number(dateRef.slice(0, 4));
  if (/\bdemain\b/.test(t) && !/\d/.test(t)) { const d = ajouterJours(dateRef, 1); return datesPrereremplies(d, d); }
  const trouves: Trouve[] = [];
  const re = /\b(\d{4})-(\d{2})-(\d{2})\b|\b(\d{1,2})(?:er)?\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(\d{4}|\d{2}))?\b|\b(\d{1,2})(?:er)?\s+(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?:\s+(\d{4}))?\b|\b(\d{1,2})(?:er)?\b/g;
  for (const m of t.matchAll(re)) {
    if (m[1]) trouves.push({ jour: Number(m[3]), mois: Number(m[2]), annee: Number(m[1]) });
    else if (m[4]) trouves.push({ jour: Number(m[4]), mois: Number(m[5]), annee: m[6] ? (m[6].length === 2 ? 2000 + Number(m[6]) : Number(m[6])) : null });
    else if (m[7]) trouves.push({ jour: Number(m[7]), mois: MOIS[m[8]], annee: m[9] ? Number(m[9]) : null });
    else {
      // jour seul (« du 21 au 24 décembre ») : accepté seulement derrière « du », « au », « le »… ; « 3 jours » n'est pas une date
      const avant = t.slice(0, m.index).trim().split(/[^a-z]+/).filter(Boolean).pop() ?? "";
      const apres = t.slice((m.index ?? 0) + m[0].length);
      if (Number(m[10]) <= 31 && !/^\s*(min|minute|heure|h\b|jour|semaine|mois|an\b)/.test(apres) && MOTS_AVANT_JOUR.has(avant)) trouves.push({ jour: Number(m[10]), mois: null, annee: null });
    }
  }
  if (trouves.length === 0 || trouves.length > 2) return null;
  // un jour seul prend le mois et l'année de la date suivante
  for (let i = trouves.length - 2; i >= 0; i--) if (trouves[i].mois === null) { trouves[i].mois = trouves[i + 1].mois; trouves[i].annee = trouves[i].annee ?? trouves[i + 1].annee; }
  if (trouves.some((x) => x.mois === null)) return null;
  const complet = trouves.map((x) => {
    let a = x.annee ?? an;
    if (x.annee === null && iso(a, x.mois!, x.jour) < ajouterJours(dateRef, -30)) a += 1;
    return iso(a, x.mois!, x.jour);
  });
  return datesPrereremplies(complet[0], complet[complet.length - 1]);
}

const VERBES_POSE = ["poser", "prendre", "demander", "deposer", "reserver", "faire"];
const TYPES_ABSENCE = ["conge", "rtt", "cp", "absence", "vacance", "repos"];
/** « Je voudrais poser des congés du 21 au 24 décembre » : verbe de pose + type d'absence + date. Sans date, c'est une question d'explication (fiches). */
export function veutPoserUneAbsence(texte: string): boolean {
  const m = jetons(texte);
  return m.some((x) => VERBES_POSE.includes(x) || x === "poser") && m.some((x) => TYPES_ABSENCE.includes(x));
}
export const adresseAbsence = (d: { debut: string; fin: string }) => `/absences/nouvelle?debut=${d.debut}&fin=${d.fin}`;

const VERBES_OFFRE = ["creer", "nouvelle", "ouvrir", "lancer", "preparer", "ajouter", "rediger", "publier"];
/** « Crée une offre comme Chargé de paie » : verbe de création + « offre » + intitulé de la liste des postes de référence (le plus long l'emporte ; ex æquo : aucun). */
export function posteDemande(texte: string, postes: readonly string[]): string | null {
  const q = jetons(texte);
  if (!q.includes("offre") || !q.some((x) => VERBES_OFFRE.includes(x) || x.startsWith("recrut"))) return null;
  const trouves = postes.map((p) => ({ p, mots: jetons(p).filter((x) => x.length > 1) })).filter((x) => x.mots.length > 0 && x.mots.every((w) => q.includes(w)));
  if (trouves.length === 0) return null;
  const max = Math.max(...trouves.map((x) => x.mots.length));
  const meilleurs = trouves.filter((x) => x.mots.length === max);
  return meilleurs.length === 1 ? meilleurs[0].p : null;
}
export const adresseOffre = (poste: string) => `/recrutement/offres/nouvelle?poste=${encodeURIComponent(poste)}`;

/**
 * Créneaux d'entretien (E-05, RG-ENT-62, D-452) : calcul PUR. Nettoyage de la saisie de l'évaluateur et fichier .ics d'UN entretien planifié.
 * Heures « flottantes » (heure de Paris, sans fuseau), comme l'invitation du module B ; aucun contenu d'évaluation dans l'invitation.
 */
export const DUREES_CRENEAU = [30, 45, 60, 90] as const;
export const MAX_CRENEAUX = 5;
export interface CreneauSaisie { jour: string; heure: string; duree: number }
export interface CreneauVue { jour: string; heure: string; dureeMin: number; statut: "propose" | "choisi" | "refuse"; reprogramme?: boolean }
export const MAX_MOTIF_REFUS = 200;

export type Planification = "a_proposer" | "propose" | "planifie" | "refuse" | "reprogramme";
export const LIBELLE_PLANIFICATION: Record<Planification, string> = { a_proposer: "À proposer", propose: "Proposé", planifie: "Planifié", refuse: "Refusé", reprogramme: "Reprogrammé" };

/** Statut de planification d'un entretien (RG-ENT-71) : un créneau choisi = Planifié ; sinon des créneaux proposés = Proposé (Reprogrammé s'ils remplacent un accord) ;
 *  sinon des créneaux refusés = Refusé (à reproposer) ; sinon À proposer. Calcul pur sur les créneaux, jamais saisi par le navigateur. */
export function statutPlanification(creneaux: readonly Pick<CreneauVue, "statut" | "reprogramme">[]): Planification {
  if (creneaux.some((x) => x.statut === "choisi")) return "planifie";
  const proposes = creneaux.filter((x) => x.statut === "propose");
  if (proposes.length > 0) return proposes.some((x) => x.reprogramme) ? "reprogramme" : "propose";
  return creneaux.some((x) => x.statut === "refuse") ? "refuse" : "a_proposer";
}

/** Motif de refus nettoyé : facultatif, 200 caractères au plus (RG-ENT-71). */
export function nettoyerMotif(brut: unknown): { ok: true; motif: string | null } | { ok: false } {
  if (brut === undefined || brut === null) return { ok: true, motif: null };
  if (typeof brut !== "string") return { ok: false };
  const m = brut.trim();
  return m.length > MAX_MOTIF_REFUS ? { ok: false } : { ok: true, motif: m || null };
}

const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const HEURE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

/** Renvoie les créneaux nettoyés (sans doublon), ou un code d'erreur : 1 à 5 créneaux, durée autorisée, jour réel et pas dans le passé. */
export function nettoyerCreneaux(brut: unknown, aujourdhui: string): { ok: true; creneaux: CreneauSaisie[] } | { ok: false; code: "ENT_CRENEAUX" | "ENT_CRENEAU_PASSE" } {
  if (!Array.isArray(brut) || brut.length < 1 || brut.length > MAX_CRENEAUX) return { ok: false, code: "ENT_CRENEAUX" };
  const vus = new Set<string>();
  const out: CreneauSaisie[] = [];
  for (const x of brut) {
    const c = x as Record<string, unknown>;
    const duree = Number(c?.duree);
    if (typeof c?.jour !== "string" || !JOUR.test(c.jour) || Number.isNaN(Date.parse(`${c.jour}T00:00:00Z`)) || new Date(`${c.jour}T00:00:00Z`).toISOString().slice(0, 10) !== c.jour
      || typeof c?.heure !== "string" || !HEURE.test(c.heure) || !(DUREES_CRENEAU as readonly number[]).includes(duree)) return { ok: false, code: "ENT_CRENEAUX" };
    if (c.jour < aujourdhui) return { ok: false, code: "ENT_CRENEAU_PASSE" };
    const cle = `${c.jour} ${c.heure}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    out.push({ jour: c.jour, heure: c.heure, duree });
  }
  return { ok: true, creneaux: out.sort((a, b) => `${a.jour} ${a.heure}`.localeCompare(`${b.jour} ${b.heure}`)) };
}

const echapper = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const dateHeure = (jour: string, heure: string, plusMinutes = 0) => {
  const [a, m, j] = jour.split("-").map(Number);
  const [h, mi] = heure.split(":").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j, h, mi + plusMinutes));
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}T${z(d.getUTCHours())}${z(d.getUTCMinutes())}00`;
};

/** Invitation .ics d'un entretien planifié : titre « Entretien annuel · <nom de la personne> » ; pas de contenu d'évaluation. */
export function icsEntretien(e: { id: string; typeLibelle: string; avec: string; creneau: { jour: string; heure: string; dureeMin: number } }, horodatage: string): string {
  const lignes = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jules SIRH//Entretiens//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${e.id}@jules-sirh-entretien`, `DTSTAMP:${horodatage}`,
    `DTSTART:${dateHeure(e.creneau.jour, e.creneau.heure)}`, `DTEND:${dateHeure(e.creneau.jour, e.creneau.heure, e.creneau.dureeMin)}`,
    `SUMMARY:${echapper(`${e.typeLibelle} · ${e.avec}`)}`, "END:VEVENT", "END:VCALENDAR",
  ];
  return `${lignes.join("\r\n")}\r\n`;
}

/** Occupation d'agenda croisée avec les autres modules (RG-ENT-72) : jamais de titre ni de détail, seulement « absence » ou « rendez-vous ». */
export interface Occupation { jour: string; debutMin: number; finMin: number; de: "toi" | "autre"; nature: "absence" | "rendez-vous" }
const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

/** Occupations qui chevauchent un créneau (même jour, plages qui se recouvrent). Calcul pur. */
export function conflitsDe(c: { jour: string; heure: string; duree: number }, occupations: readonly Occupation[]): Occupation[] {
  const d = minutes(c.heure), f = d + c.duree;
  return occupations.filter((o) => o.jour === c.jour && o.debutMin < f && d < o.finMin);
}

/** Phrase lisible d'un conflit, du point de vue de la personne qui regarde. */
export function phraseConflit(o: Occupation, role: "evalue" | "evaluateur"): string {
  const autre = role === "evaluateur" ? "La personne évaluée" : "Ton manager";
  const sujet = o.de === "toi" ? "Tu as" : `${autre} a`;
  return o.nature === "absence" ? `${sujet} une absence ce jour-là.` : `${sujet} déjà un rendez-vous à ce moment.`;
}

/** Absences validées en plages d'agenda : journée entière, ou demi-journée de début (après-midi) et de fin (matin). */
export function plagesAbsence(a: { debut: string; fin: string; debutApresMidi: boolean; finAMidi: boolean }, du: string, au: string): { jour: string; debutMin: number; finMin: number }[] {
  const out: { jour: string; debutMin: number; finMin: number }[] = [];
  for (let t = Date.parse(`${a.debut}T00:00:00Z`); t <= Date.parse(`${a.fin}T00:00:00Z`); t += 86400000) {
    const jour = new Date(t).toISOString().slice(0, 10);
    if (jour < du || jour > au) continue;
    const apresMidiSeul = jour === a.debut && a.debutApresMidi, matinSeul = jour === a.fin && a.finAMidi;
    out.push({ jour, debutMin: apresMidiSeul ? 720 : 0, finMin: matinSeul && !apresMidiSeul ? 720 : 1440 });
  }
  return out;
}

/** Agenda de programmation (RG-ENT-72) : lundi de la semaine d'une date, et les cinq jours ouvrés qui suivent. Calcul pur, en UTC (jours calendaires). */
export function lundiDe(jour: string): string {
  const d = new Date(`${jour}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7;   // lundi = 0
  return new Date(d.getTime() - dow * 86400000).toISOString().slice(0, 10);
}
export const joursOuvresDeLaSemaine = (lundi: string): string[] => [0, 1, 2, 3, 4].map((n) => new Date(Date.parse(`${lundi}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10));
export const decalerJours = (jour: string, n: number): string => new Date(Date.parse(`${jour}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
/** Demi-heures affichées dans l'agenda : de 8 h 00 à 17 h 30 (créneau de 30 min). */
export const DEMI_HEURES: string[] = Array.from({ length: 20 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

/**
 * Créneaux d'entretien (E-05, RG-ENT-62, D-452) : calcul PUR. Nettoyage de la saisie de l'évaluateur et fichier .ics d'UN entretien planifié.
 * Heures « flottantes » (heure de Paris, sans fuseau), comme l'invitation du module B ; aucun contenu d'évaluation dans l'invitation.
 */
export const DUREES_CRENEAU = [30, 45, 60, 90] as const;
export const MAX_CRENEAUX = 5;
export interface CreneauSaisie { jour: string; heure: string; duree: number }
export interface CreneauVue { jour: string; heure: string; dureeMin: number; statut: "propose" | "choisi" }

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

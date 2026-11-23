/**
 * Fichier .ics d'une absence validée (D-048, D-078) : titre « Absent(e) » seulement, jamais le type ni le motif,
 * jamais le nom du valideur (RG-GTA-85). Événement sur journée entière.
 */
import { ajouterJours } from "./calendrier";
import { VUE_PARTAGEE } from "./messages";

const compact = (d: string) => d.replace(/-/g, "");
const echapperIcs = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function fichierIcs(e: { idCollaborateur: number; prenom: string; nom: string; debut: string; fin: string }, genereLe: Date = new Date()): string {
  const estampille = genereLe.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jules SIRH//Agenda//FR",
    "BEGIN:VEVENT",
    `UID:absence-${e.idCollaborateur}-${compact(e.debut)}@jules.local`,
    `DTSTAMP:${estampille}`,
    `DTSTART;VALUE=DATE:${compact(e.debut)}`,
    `DTEND;VALUE=DATE:${compact(ajouterJours(e.fin, 1))}`,
    `SUMMARY:${echapperIcs(VUE_PARTAGEE)}`,
    `DESCRIPTION:${echapperIcs(`${e.prenom} ${e.nom}`)}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export const lienIcs = (e: Parameters<typeof fichierIcs>[0]) => `data:text/calendar;charset=utf-8,${encodeURIComponent(fichierIcs(e))}`;

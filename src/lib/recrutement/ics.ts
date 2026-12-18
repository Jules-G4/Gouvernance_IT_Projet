/**
 * D-241 (M6) : export .ics (RFC 5545) des entretiens visibles par la personne : calcul PUR, sans accès aux données.
 * Heures « flottantes » (sans fuseau, heure locale de Paris comme dans l'application). Aucun lien de visio ni e-mail n'est écrit.
 * RG-REC-126 (D-293) : invitation d'UN entretien jointe au courriel de confirmation envoyé au candidat (seule exception : le lien de visio,
 * déjà présent dans le texte du courriel, est repris en LOCATION). Jamais un interlocuteur, une note ni une appréciation.
 */
import type { CreneauVue } from "./entretiens";
import { utcVersParis } from "./regles";

const echapper = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** RFC 5545 : lignes de 75 octets au plus ; suite = CRLF + espace. */
function plier(ligne: string): string {
  const out: string[] = [];
  let reste = ligne;
  while (Buffer.byteLength(reste) > 75) {
    let n = 75;
    while (Buffer.byteLength(reste.slice(0, n)) > 75) n -= 1;
    out.push(reste.slice(0, n));
    reste = ` ${reste.slice(n)}`;
  }
  out.push(reste);
  return out.join("\r\n");
}
const dateHeure = (date: string, heure: string, plusMinutes = 0) => {
  const [a, m, j] = date.split("-").map(Number);
  const [h, mi] = heure.split(":").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j, h, mi + plusMinutes));
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}T${z(d.getUTCHours())}${z(d.getUTCMinutes())}00`;
};

export interface InvitationEntretien { id: string; debut: string; dureeMinutes: number; type: string; poste: string; lienVisio: string | null; /** D-630 : adresse de l'entretien en présentiel. */ lieu?: string | null; /** D-645 : numéro de la candidature (CAN-…), repris dans la description. */ reference?: string | null }

/** RG-REC-126 : fichier .ics d'un seul entretien, pour le candidat (titre = poste, lieu = lien de visio s'il y en a un). */
export function icsInvitation(e: InvitationEntretien, horodatage: string): string {
  const { date, heure } = utcVersParis(e.debut);
  const lignes = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jules SIRH//Recrutement//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${e.id}@jules-sirh`, `DTSTAMP:${horodatage}`, `DTSTART:${dateHeure(date, heure)}`, `DTEND:${dateHeure(date, heure, e.dureeMinutes)}`,
    `SUMMARY:${echapper(`Entretien pour le poste de ${e.poste}`)}`, `DESCRIPTION:${echapper(`Entretien ${e.type.toLowerCase()}${e.reference ? ` · Réf. ${e.reference}` : ""}`)}`,
    ...(e.type === "Visio" && e.lienVisio ? [`LOCATION:${echapper(e.lienVisio)}`] : e.type === "Présentiel" && e.lieu ? [`LOCATION:${echapper(e.lieu)}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ];
  return `${lignes.map(plier).join("\r\n")}\r\n`;
}

/**
 * `anonyme` (D-329, flux d'agenda abonnable lu par un service tiers : Google, Outlook) : le titre est « Entretien · poste » ; ni nom de candidat, ni interlocuteur.
 * Le nom reste visible dans l'application, au clic.
 */
export function construireIcs(creneaux: CreneauVue[], horodatage: string, options: { anonyme?: boolean; nom?: string } = {}): string {
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jules SIRH//Recrutement//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...(options.nom ? [`X-WR-CALNAME:${echapper(options.nom)}`, "REFRESH-INTERVAL;VALUE=DURATION:PT1H"] : [])];
  for (const x of creneaux) {
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${x.id}@jules-sirh`,
      `DTSTAMP:${horodatage}`,
      `DTSTART:${dateHeure(x.date, x.heure)}`,
      `DTEND:${dateHeure(x.date, x.heure, x.dureeMinutes)}`,
      `SUMMARY:${echapper(options.anonyme ? `Entretien · ${x.poste}` : `Entretien ${x.candidat}`)}`,
      `DESCRIPTION:${echapper(options.anonyme ? x.type : `${x.type} · ${x.poste}`)}`,
      "END:VEVENT",
    );
  }
  lignes.push("END:VCALENDAR");
  return `${lignes.map(plier).join("\r\n")}\r\n`;
}

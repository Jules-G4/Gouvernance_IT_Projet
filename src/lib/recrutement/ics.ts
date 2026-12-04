/**
 * D-241 (M6) : export .ics (RFC 5545) des entretiens visibles par la personne : calcul PUR, sans accès aux données.
 * Heures « flottantes » (sans fuseau, heure locale de Paris comme dans l'application). Aucun lien de visio ni e-mail n'est écrit.
 */
import type { CreneauVue } from "./entretiens";

const echapper = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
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

export function construireIcs(creneaux: CreneauVue[], horodatage: string): string {
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jules SIRH//Recrutement//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const x of creneaux) {
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${x.id}@jules-sirh`,
      `DTSTAMP:${horodatage}`,
      `DTSTART:${dateHeure(x.date, x.heure)}`,
      `DTEND:${dateHeure(x.date, x.heure, x.dureeMinutes)}`,
      `SUMMARY:${echapper(`Entretien ${x.candidat}`)}`,
      `DESCRIPTION:${echapper(`${x.type} · ${x.poste}`)}`,
      "END:VEVENT",
    );
  }
  lignes.push("END:VCALENDAR");
  return `${lignes.map(plier).join("\r\n")}\r\n`;
}

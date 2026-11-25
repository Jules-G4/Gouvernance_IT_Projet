/** Mise en forme partagée (serveur et navigateur). */

const FORMAT_DATE_HEURE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
});

/** « 30/11/2026 à 10:15 » (heure de Paris). */
export function dateHeure(iso: string): string {
  const parties = Object.fromEntries(FORMAT_DATE_HEURE.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parties.day}/${parties.month}/${parties.year} à ${parties.hour}:${parties.minute}`;
}

/** Taille lisible : « 20 Ko environ », « 1,4 Mo ». */
export function tailleLisible(octets: number): string {
  if (octets < 1024 * 1024) return `${Math.max(1, Math.round(octets / 1024))} Ko environ`;
  return `${(octets / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

/** « 2026-11-30 » → « 30/11/2026 ». */
export function dateCourte(iso: string): string {
  const [a, m, j] = iso.slice(0, 10).split("-");
  return `${j}/${m}/${a}`;
}

/** Accord « mot seul » : pluriel(1, "campagne", "campagnes") → « campagne » ; pluriel(2, …) → « campagnes ». */
export const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

/** Nombre et mot accordé : nombreAvecMot(2, "campagne") → « 2 campagnes » ; nombreAvecMot(0, "campagne") → « 0 campagne ». */
export const nombreAvecMot = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** Suffixe seul, à coller après le mot : « signé{s} » → « signé » ou « signés ». */
export const suffixePluriel = (n: number) => (n > 1 ? "s" : "");

/** Date d'affichage « JJ/MM/AAAA » (D-124, variante V4 : tolère null, ignore l'heure éventuelle). Référence unique de dateFr. */
export const dateFr = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

/** Nombre à la française : 0.8 → « 0,8 ». */
export const nombreFrancais = (n: number) => String(n).replace(".", ",");

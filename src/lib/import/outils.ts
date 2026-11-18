/**
 * Outils purs de l'import : décodage, découpage CSV, dates, nombres.
 * Aucune dépendance au navigateur ni à la base : testables isolément.
 */

// ---------------------------------------------------------------------------
// Encodage (RG-GTA-05)
// ---------------------------------------------------------------------------

export type Encodage = "UTF-8" | "Windows-1252";

export interface ResultatDecodage {
  texte: string;
  encodage: Encodage;
  /** true si le fichier n'est pas un texte (classeur, PDF, binaire) — RG-GTA-04. */
  illisible: boolean;
}

/** Signatures de fichiers binaires courants renommés en .csv (CT-IMP-15). */
function estBinaireConnu(octets: Uint8Array): boolean {
  const debut = (n: number[]) => n.every((v, i) => octets[i] === v);
  return (
    debut([0x50, 0x4b, 0x03, 0x04]) || // zip (xlsx, docx)
    debut([0x25, 0x50, 0x44, 0x46]) || // %PDF
    debut([0xd0, 0xcf, 0x11, 0xe0]) // ancien format Office (xls)
  );
}

/**
 * RG-GTA-05 : UTF-8 valide (BOM retiré) sinon Windows-1252 converti en UTF-8.
 * Un fichier qui contient des caractères de contrôle (octet nul, etc.) n'est pas un CSV lisible.
 */
export function decoderFichier(octets: Uint8Array): ResultatDecodage {
  if (estBinaireConnu(octets)) return { texte: "", encodage: "UTF-8", illisible: true };
  let texte: string;
  let encodage: Encodage;
  try {
    texte = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(octets);
    encodage = "UTF-8";
  } catch {
    texte = new TextDecoder("windows-1252").decode(octets);
    encodage = "Windows-1252";
  }
  if (texte.charCodeAt(0) === 0xfeff) texte = texte.slice(1);
  // Caractères de contrôle autres que tabulation, retour chariot et saut de ligne → binaire.
  // eslint-disable-next-line no-control-regex
  const illisible = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(texte);
  return { texte, encodage, illisible };
}

// ---------------------------------------------------------------------------
// Découpage CSV (RG-GTA-06, RG-GTA-08)
// ---------------------------------------------------------------------------

export interface LigneBrute {
  /** Numéro de ligne physique (l'en-tête est la ligne 1). */
  numero: number;
  texte: string;
}

/** Découpe le texte en lignes physiques et repère les lignes vides (RG-GTA-04). */
export function decouperLignes(texte: string): LigneBrute[] {
  return texte.split(/\r\n|\n|\r/).map((t, i) => ({ numero: i + 1, texte: t }));
}

/** Une ligne « entièrement vide » : rien d'autre que des espaces et des séparateurs. */
export function estLigneVide(texte: string): boolean {
  return /^[\s,;]*$/.test(texte);
}

/**
 * Découpe une ligne selon le séparateur, en respectant les guillemets ("" = guillemet littéral).
 * Retourne null si un guillemet n'est jamais fermé (ligne malformée, RG-GTA-08).
 */
export function decouperChamps(ligne: string, sep: string): string[] | null {
  const champs: string[] = [];
  let courant = "";
  let entreGuillemets = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (entreGuillemets) {
      if (c === '"') {
        if (ligne[i + 1] === '"') {
          courant += '"';
          i++;
        } else {
          entreGuillemets = false;
        }
      } else {
        courant += c;
      }
    } else if (c === '"') {
      entreGuillemets = true;
    } else if (c === sep) {
      champs.push(courant);
      courant = "";
    } else {
      courant += c;
    }
  }
  if (entreGuillemets) return null;
  champs.push(courant);
  return champs;
}

// ---------------------------------------------------------------------------
// Dates (RG-GTA-10, RG-GTA-11)
// ---------------------------------------------------------------------------

export type LectureDate =
  | { statut: "ok"; iso: string; convertie: boolean }
  | { statut: "invalide" } // format reconnu, date inexistante
  | { statut: "non_reconnue" }; // format inconnu

function estBissextile(a: number): boolean {
  return (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
}

export function joursDansMois(annee: number, mois: number): number {
  return [31, estBissextile(annee) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mois - 1];
}

function dateExiste(a: number, m: number, j: number): boolean {
  return a >= 1 && m >= 1 && m <= 12 && j >= 1 && j <= joursDansMois(a, m);
}

const pad = (n: number, l = 2) => String(n).padStart(l, "0");

/** RG-GTA-10 : AAAA-MM-JJ accepté ; JJ/MM/AAAA converti ; autre format non reconnu. */
export function lireDate(valeur: string): LectureDate {
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valeur);
  if (m) {
    const [a, mo, j] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return dateExiste(a, mo, j) ? { statut: "ok", iso: valeur, convertie: false } : { statut: "invalide" };
  }
  m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valeur);
  if (m) {
    const [j, mo, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return dateExiste(a, mo, j)
      ? { statut: "ok", iso: `${pad(a, 4)}-${pad(mo)}-${pad(j)}`, convertie: true }
      : { statut: "invalide" };
  }
  return { statut: "non_reconnue" };
}

/** AAAA-MM-JJ → JJ/MM/AAAA (affichage). */
export function dateFr(iso: string): string {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

/** Âge révolu à une date (dates ISO). */
export function ageA(naissanceIso: string, dateIso: string): number {
  const [an, mn, jn] = naissanceIso.split("-").map(Number);
  const [a, m, j] = dateIso.split("-").map(Number);
  let age = a - an;
  if (m < mn || (m === mn && j < jn)) age--;
  return age;
}

/** Date du jour à Paris, au format AAAA-MM-JJ (D-014 : statut recalculé chaque jour). */
export function dateDuJourParis(maintenant: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(maintenant);
  const v = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${v("year")}-${v("month")}-${v("day")}`;
}

// ---------------------------------------------------------------------------
// Nombres (RG-GTA-17)
// ---------------------------------------------------------------------------

/** Nombre décimal avec point (signe moins permis). */
export function lireDecimal(valeur: string): number | null {
  return /^-?\d+(\.\d+)?$/.test(valeur) ? Number(valeur) : null;
}

/** Entier positif (01042 → 1042). */
export function lireEntierPositif(valeur: string): number | null {
  if (!/^\d+$/.test(valeur)) return null;
  const n = Number(valeur);
  return n > 0 && Number.isSafeInteger(n) ? n : null;
}

/** Affichage d'un solde ou d'un nombre « à la française » avec une décimale minimum (13.4 → 13,4). */
export function nombreFr(n: number, decimales = 1): string {
  return n.toLocaleString("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: 3 });
}

/** Valeur du fichier pour les messages des soldes ignorés : « 5.5 », « 0.0 » (texte du fichier). */
export function nombreFichier(n: number): string {
  return Number.isInteger(n) ? n.toFixed(1) : String(n);
}

/** Normalisation de comparaison : minuscules, sans accents, espaces autour retirés. */
export function cleSansAccents(v: string): string {
  return v
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Tronque une valeur fautive très longue pour l'affichage (RG-GTA-03 : 50 caractères + « … »). */
export function tronquer(v: string, n = 50): string {
  const car = Array.from(v);
  return car.length > n ? car.slice(0, n).join("") + "…" : v;
}

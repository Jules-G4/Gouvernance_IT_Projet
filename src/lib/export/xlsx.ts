/**
 * Écriture d'un classeur Excel (.xlsx) sans dépendance : un fichier .xlsx est une archive ZIP de petits fichiers XML.
 * Pas de formule, pas de lien externe, pas de macro (RG-GTA-107 ; jamais .xlsm). Fonction pure : le fichier n'est
 * jamais écrit sur le disque du serveur (RG-GTA-107 point 4), il est fabriqué en mémoire puis envoyé.
 *
 * Neutralisation des formules (RG-GTA-107 point 1, rgpd §5.3) : tout texte est écrit comme TEXTE (cellule « chaîne en ligne »,
 * jamais une formule). En plus, si le texte commence (après d'éventuels espaces ou caractères invisibles) par = + - @
 * ou une tabulation / un retour chariot, la cellule porte l'attribut Excel « apostrophe » (quotePrefix) : le texte reste
 * lisible tel quel, ne se calcule pas, et même une modification de la cellule ne le transforme pas en formule.
 */
import { crc32 } from "node:zlib";

export type Cellule = string | number | { date: string } | null | undefined;
export interface ColonneFeuille { titre: string; /** Format des nombres : « 0.0 » (soldes), « 0% » (taux) ; absent = nombre entier ou texte. */ format?: "decimal" | "pourcentage" }
export interface Feuille { nom: string; colonnes: ColonneFeuille[]; lignes: Cellule[][] }

const STYLE = { texte: 0, apostrophe: 1, date: 2, decimal: 3, entete: 4, pourcentage: 5 } as const;

const INVISIBLES = new RegExp("^[\\s\\u00A0\\u180E\\u200B-\\u200F\\u2028\\u2029\\u202A-\\u202E\\u2060-\\u2064\\uFEFF]*");
/** Un texte pourrait-il être pris pour une formule par un tableur ? */
export const ressembleFormule = (t: string) => /^[=+\-@\t\r]/.test(t.replace(INVISIBLES, "")) || /^[=+\-@\t\r]/.test(t);

const CARACTERES_INTERDITS = new RegExp("[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\uFFFE\\uFFFF]", "g");
const echapper = (t: string) => t.replace(CARACTERES_INTERDITS, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function lettre(i: number): string {
  let n = i + 1, s = "";
  while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/** Numéro de série Excel d'une date AAAA-MM-JJ (jours depuis le 30/12/1899). */
export function serieExcel(iso: string): number {
  const [a, m, j] = iso.split("-").map(Number);
  return Math.round((Date.UTC(a, m - 1, j) - Date.UTC(1899, 11, 30)) / 86400000);
}

function cellule(ref: string, c: Cellule, colonne: ColonneFeuille | null): string {
  if (c === null || c === undefined || c === "") return "";
  if (typeof c === "number") {
    if (!Number.isFinite(c)) return "";
    const s = colonne?.format === "decimal" ? STYLE.decimal : colonne?.format === "pourcentage" ? STYLE.pourcentage : STYLE.texte;
    return `<c r="${ref}" s="${s}"><v>${c}</v></c>`;
  }
  if (typeof c === "object") return `<c r="${ref}" s="${STYLE.date}"><v>${serieExcel(c.date)}</v></c>`;
  const s = ressembleFormule(c) ? STYLE.apostrophe : STYLE.texte;
  return `<c r="${ref}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${echapper(c)}</t></is></c>`;
}

function xmlFeuille(f: Feuille): string {
  const rows: string[] = [];
  rows.push(`<row r="1" ht="24" customHeight="1">${f.colonnes.map((c, i) => `<c r="${lettre(i)}1" t="inlineStr" s="${STYLE.entete}"><is><t xml:space="preserve">${echapper(c.titre)}</t></is></c>`).join("")}</row>`);
  f.lignes.forEach((l, r) => {
    rows.push(`<row r="${r + 2}">${l.map((c, i) => cellule(`${lettre(i)}${r + 2}`, c, f.colonnes[i] ?? null)).join("")}</row>`);
  });
  // D-398 : largeur de colonne adaptée au contenu (12 à 60 caractères), pour que les intitulés soient lisibles sans élargir à la main
  const largeur = (i: number) => {
    const long = (c: Cellule) => (typeof c === "string" ? Math.max(...c.split("\n").map((x) => x.length)) : typeof c === "number" ? String(c).length + 2 : c && typeof c === "object" ? 11 : 0);
    const m = Math.max(f.colonnes[i].titre.length, ...f.lignes.map((l) => long(l[i])));
    return Math.min(60, Math.max(12, Math.ceil(m * 1.1) + 2));
  };
  const cols = f.colonnes.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${largeur(i)}" customWidth="1"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${rows.join("")}</sheetData>${f.colonnes.length > 0 ? `<autoFilter ref="A1:${lettre(f.colonnes.length - 1)}${Math.max(1, f.lignes.length + 1)}"/>` : ""}</worksheet>`;
}

/** D-201 : couleurs du site reprises dans les classeurs (indigo d'action pour l'en-tête, filets crème des cartes) ; le CSV, texte brut, ne porte aucune mise en forme. */
const COULEUR_ENTETE = "FFB5472A";
const COULEUR_FILET = "FFE4DBCF";
const BORD = `<border><left style="thin"><color rgb="${COULEUR_FILET}"/></left><right style="thin"><color rgb="${COULEUR_FILET}"/></right><top style="thin"><color rgb="${COULEUR_FILET}"/></top><bottom style="thin"><color rgb="${COULEUR_FILET}"/></bottom><diagonal/></border>`;
const xf = (numFmt: number, extra = "") => `<xf numFmtId="${numFmt}" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"${numFmt ? ' applyNumberFormat="1"' : ""}${extra}><alignment vertical="center"/></xf>`;
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="0.0"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="${COULEUR_ENTETE}"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${BORD}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6">${xf(0)}${xf(49, ' quotePrefix="1"')}${xf(164)}${xf(165)}<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>${xf(9)}</cellXfs></styleSheet>`;

// ---- ZIP sans compression (méthode « stockée »), suffisant pour un classeur de quelques centaines de Ko ----
function zip(fichiers: { nom: string; contenu: Uint8Array }[]): Uint8Array {
  const morceaux: Uint8Array[] = [];
  const centrale: Uint8Array[] = [];
  let decalage = 0;
  const u16 = (n: number) => new Uint8Array([n & 255, (n >> 8) & 255]);
  const u32 = (n: number) => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
  const concat = (...p: Uint8Array[]) => { const o = new Uint8Array(p.reduce((t, x) => t + x.length, 0)); let d = 0; for (const x of p) { o.set(x, d); d += x.length; } return o; };
  for (const f of fichiers) {
    const nom = new TextEncoder().encode(f.nom);
    const crc = crc32(f.contenu) >>> 0;
    const entete = concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(f.contenu.length), u32(f.contenu.length), u16(nom.length), u16(0), nom);
    morceaux.push(entete, f.contenu);
    centrale.push(concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(f.contenu.length), u32(f.contenu.length), u16(nom.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(decalage), nom));
    decalage += entete.length + f.contenu.length;
  }
  const dir = concat(...centrale);
  return concat(...morceaux, dir, u32(0x06054b50), u16(0), u16(0), u16(fichiers.length), u16(fichiers.length), u32(dir.length), u32(decalage), u16(0));
}

/** Construit le classeur. Propriétés du document génériques : aucun nom de personne (rgpd §5.3 point 5). */
export function construireXlsx(feuilles: Feuille[]): Uint8Array {
  const t = (s: string) => new TextEncoder().encode(s);
  const noms = feuilles.map((f, i) => `<sheet name="${echapper(f.nom.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("");
  const rels = feuilles.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("");
  const types = feuilles.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  return zip([
    { nom: "[Content_Types].xml", contenu: t(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${types}</Types>`) },
    { nom: "_rels/.rels", contenu: t(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`) },
    { nom: "docProps/core.xml", contenu: t(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Export jules.</dc:title><dc:creator>jules.</dc:creator></cp:coreProperties>`) },
    { nom: "xl/workbook.xml", contenu: t(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${noms}</sheets></workbook>`) },
    { nom: "xl/_rels/workbook.xml.rels", contenu: t(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}<Relationship Id="rId${feuilles.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`) },
    { nom: "xl/styles.xml", contenu: t(STYLES) },
    ...feuilles.map((f, i) => ({ nom: `xl/worksheets/sheet${i + 1}.xml`, contenu: t(xmlFeuille(f)) })),
  ]);
}

/** Lecture minimale d'une archive « stockée » : sert aux tests (relire ce qui a été écrit, sans dépendance). */
export function lireZip(octets: Uint8Array): Record<string, string> {
  const v = new DataView(octets.buffer, octets.byteOffset, octets.byteLength);
  const res: Record<string, string> = {};
  let p = 0;
  while (p + 30 <= octets.length && v.getUint32(p, true) === 0x04034b50) {
    const taille = v.getUint32(p + 18, true);
    const ln = v.getUint16(p + 26, true);
    const le = v.getUint16(p + 28, true);
    const nom = new TextDecoder().decode(octets.subarray(p + 30, p + 30 + ln));
    res[nom] = new TextDecoder().decode(octets.subarray(p + 30 + ln + le, p + 30 + ln + le + taille));
    p += 30 + ln + le + taille;
  }
  return res;
}

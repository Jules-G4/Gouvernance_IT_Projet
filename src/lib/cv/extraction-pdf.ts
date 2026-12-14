/**
 * D-185 : extraction du TEXTE d'un CV en PDF, sans bibliothèque externe (CLAUDE.md §5). Fonctionne dans le navigateur et sur le serveur
 * (DecompressionStream). Couvre les PDF « texte » courants : flux non compressés ou Flate, textes (…) Tj / [...] TJ, polices à codage simple
 * et polices à deux octets avec table ToUnicode (Word, Google Docs). Ne couvre PAS : PDF scannés (images), polices sans table ToUnicode, PDF chiffrés.
 * Dans ces cas, le texte vide est renvoyé : l'appelant le dit (« CV non lisible automatiquement ») et ne devine rien.
 * Fonction sans effet de bord : le texte n'est ni enregistré ni journalisé par ce module.
 */

const dec = new TextDecoder("latin1");
const MAX_FLUX = 8 * 1024 * 1024;

async function inflater(octets: Uint8Array): Promise<Uint8Array | null> {
  try {
    if (typeof DecompressionStream === "undefined") return null;
    const flux = new Blob([octets as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate"));
    const buf = new Uint8Array(await new Response(flux).arrayBuffer());
    return buf.length > MAX_FLUX ? null : buf;
  } catch {
    return null;
  }
}

/** D-416 : ASCII85 (réservé aux PDF générés par ReportLab, fréquents dans les CV de test et ceux de certains générateurs) ; null si le flux est invalide. */
function ascii85(brut: Uint8Array): Uint8Array | null {
  let t = dec.decode(brut).replace(/\s+/g, "");
  if (t.startsWith("<~")) t = t.slice(2);
  const fin = t.indexOf("~>");
  if (fin !== -1) t = t.slice(0, fin);
  const sortie: number[] = [];
  let groupe: number[] = [];
  const vider = (n: number) => {
    let v = 0;
    for (let i = 0; i < 5; i++) v = v * 85 + (groupe[i] ?? 84);
    for (let i = 0; i < n; i++) sortie.push(Math.floor(v / 256 ** (3 - i)) % 256);
  };
  for (const ch of t) {
    if (ch === "z" && groupe.length === 0) { sortie.push(0, 0, 0, 0); continue; }
    const c = ch.charCodeAt(0) - 33;
    if (c < 0 || c > 84) return null;
    groupe.push(c);
    if (groupe.length === 5) { vider(4); groupe = []; }
  }
  if (groupe.length > 1) vider(groupe.length - 1);
  return new Uint8Array(sortie);
}

function asciiHex(brut: Uint8Array): Uint8Array | null {
  const h = dec.decode(brut).replace(/>.*$/s, "").replace(/\s+/g, "");
  if (/[^0-9A-Fa-f]/.test(h)) return null;
  const sortie = new Uint8Array(Math.ceil(h.length / 2));
  for (let i = 0; i < sortie.length; i++) sortie[i] = parseInt(h.slice(2 * i, 2 * i + 2).padEnd(2, "0"), 16);
  return sortie;
}

/** D-416 : applique la chaîne de filtres du dictionnaire dans l'ordre (ex. [/ASCII85Decode /FlateDecode]). null si un filtre n'est pas pris en charge. */
async function decoderFiltres(dict: string, brut: Uint8Array): Promise<Uint8Array | null> {
  const m = /\/Filter\s*(\[[^\]]*\]|\/[A-Za-z0-9]+)/.exec(dict);
  if (!m) return brut;
  let cur: Uint8Array | null = brut;
  for (const f of m[1].match(/\/[A-Za-z0-9]+/g) ?? []) {
    if (!cur) return null;
    if (f === "/FlateDecode" || f === "/Fl") cur = await inflater(cur);
    else if (f === "/ASCII85Decode" || f === "/A85") cur = ascii85(cur);
    else if (f === "/ASCIIHexDecode" || f === "/AHx") cur = asciiHex(cur);
    else return null;
  }
  return cur;
}

interface Objet { dict: string; flux: Uint8Array | null }

async function lireObjets(octets: Uint8Array): Promise<Map<number, Objet>> {
  const bin = dec.decode(octets);
  const objets = new Map<number, Objet>();
  const re = /(\d+)\s+(\d+)\s+obj\b/g;
  let m: RegExpExecArray | null;
  const debuts: { num: number; pos: number }[] = [];
  while ((m = re.exec(bin))) debuts.push({ num: Number(m[1]), pos: m.index + m[0].length });
  for (let i = 0; i < debuts.length; i++) {
    const { num, pos } = debuts[i];
    const fin = bin.indexOf("endobj", pos);
    const corps = bin.slice(pos, fin === -1 ? undefined : fin);
    const iFlux = corps.indexOf("stream");
    let dict = corps;
    let flux: Uint8Array | null = null;
    if (iFlux !== -1) {
      dict = corps.slice(0, iFlux);
      let debut = pos + iFlux + "stream".length;
      if (bin[debut] === "\r") debut++;
      if (bin[debut] === "\n") debut++;
      let finFlux = bin.indexOf("endstream", debut);
      if (finFlux === -1) finFlux = fin === -1 ? bin.length : fin;
      // longueur annoncée quand elle est directe ; sinon on retire le retour à la ligne qui précède « endstream »
      const longueur = /\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(dict);
      let brut = longueur && debut + Number(longueur[1]) <= finFlux ? octets.slice(debut, debut + Number(longueur[1])) : octets.slice(debut, finFlux);
      if (!longueur) { let n = brut.length; while (n > 0 && (brut[n - 1] === 10 || brut[n - 1] === 13)) n--; brut = brut.slice(0, n); }
      flux = await decoderFiltres(dict, brut);
    }
    objets.set(num, { dict, flux });
  }
  // D-406 : PDF récents (Word, LibreOffice, Chromium récents) : les dictionnaires (polices, pages, ressources) sont rangés dans des flux d'objets compressés
  for (const o of [...objets.values()]) {
    if (!o.flux || !/\/Type\s*\/ObjStm/.test(o.dict)) continue;
    const n = Number(/\/N\s+(\d+)/.exec(o.dict)?.[1] ?? 0);
    const premier = Number(/\/First\s+(\d+)/.exec(o.dict)?.[1] ?? 0);
    if (!n || !premier) continue;
    const texte = dec.decode(o.flux);
    const entete = texte.slice(0, premier).trim().split(/\s+/).map(Number);
    for (let i = 0; i < n && 2 * i + 1 < entete.length; i++) {
      const debut = premier + entete[2 * i + 1];
      const fin = 2 * i + 3 < entete.length ? premier + entete[2 * i + 3] : texte.length;
      if (!objets.has(entete[2 * i])) objets.set(entete[2 * i], { dict: texte.slice(debut, fin), flux: null });
    }
  }
  return objets;
}

/** Table ToUnicode : code (entier) → texte ; `octets` = largeur des codes (1 ou 2). */
interface TableCodes { map: Map<number, string>; octets: 1 | 2 }

function hexVersTexte(h: string): string {
  let r = "";
  for (let i = 0; i + 3 < h.length + 1; i += 4) { const c = parseInt(h.slice(i, i + 4), 16); if (!Number.isNaN(c)) r += String.fromCharCode(c); }
  return r;
}

function lireToUnicode(texte: string): TableCodes {
  const map = new Map<number, string>();
  let octets: 1 | 2 = 1;
  const espace = /begincodespacerange\s*<([0-9A-Fa-f]+)>/.exec(texte);
  if (espace && espace[1].length >= 4) octets = 2;
  for (const bloc of texte.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const p of bloc[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) map.set(parseInt(p[1], 16), hexVersTexte(p[2].padStart(4, "0")));
  }
  for (const bloc of texte.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const p of bloc[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]+)>|\[([^\]]*)\])/g)) {
      const a = parseInt(p[1], 16), b = parseInt(p[2], 16);
      if (b < a || b - a > 65535) continue;
      if (p[3] !== undefined) {
        const base = parseInt(p[3], 16);
        for (let c = a; c <= b; c++) map.set(c, String.fromCharCode(base + (c - a)));
      } else if (p[4] !== undefined) {
        const liste = [...p[4].matchAll(/<([0-9A-Fa-f]+)>/g)].map((x) => hexVersTexte(x[1].padStart(4, "0")));
        for (let c = a; c <= b && c - a < liste.length; c++) map.set(c, liste[c - a]);
      }
    }
  }
  return { map, octets };
}

function chaineLitterale(s: string): string {
  // contenu entre parenthèses : séquences d'échappement du PDF
  let r = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c !== "\\") { r += c; continue; }
    const n = s[++i];
    if (n === "n") r += "\n"; else if (n === "r") r += "\r"; else if (n === "t") r += "\t"; else if (n === "b") r += "\b"; else if (n === "f") r += "\f";
    else if (n >= "0" && n <= "7") { let o = n; while (o.length < 3 && s[i + 1] >= "0" && s[i + 1] <= "7") o += s[++i]; r += String.fromCharCode(parseInt(o, 8)); }
    else if (n === "\n" || n === "\r") { /* continuation de ligne */ }
    else r += n ?? "";
  }
  return r;
}

const NET = (t: string) => t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

function decoderChaine(brut: string, table: TableCodes | null, hex: boolean): string {
  let octets: number[];
  if (hex) {
    const h = brut.replace(/\s+/g, "");
    const largeur = table?.octets === 2 ? 4 : 2;
    octets = [];
    for (let i = 0; i < h.length; i += largeur) octets.push(parseInt(h.slice(i, i + largeur).padEnd(largeur, "0"), 16));
  } else {
    const l = chaineLitterale(brut);
    if (table?.octets === 2) { octets = []; for (let i = 0; i + 1 < l.length; i += 2) octets.push((l.charCodeAt(i) << 8) | l.charCodeAt(i + 1)); }
    else octets = [...l].map((c) => c.charCodeAt(0));
  }
  if (table && table.map.size) return octets.map((c) => table.map.get(c) ?? "").join("");
  return octets.map((c) => (c > 255 ? "" : String.fromCharCode(c))).join("");
}

function texteDuFlux(contenu: string, polices: Map<string, TableCodes>): string {
  let sortie = "";
  let table: TableCodes | null = null;
  let taille = 10;
  let derniereY: number | null = null;
  // D-406 : un saut de ligne seulement quand la position verticale change ; un déplacement horizontal sur la même ligne (lettres ou mots placés un à un) ne coupe pas le mot
  const fin = (c: string) => sortie.length === 0 || sortie.endsWith("\n") || sortie.endsWith(c);
  const num = "(-?\\d*\\.?\\d+)";
  const jetons = new RegExp(
    `\\/([A-Za-z0-9_.+-]+)\\s+([\\d.]+)\\s+Tf|\\[((?:[^\\]\\\\]|\\\\.)*)\\]\\s*TJ|\\(((?:[^()\\\\]|\\\\.|\\((?:[^()\\\\]|\\\\.)*\\))*)\\)\\s*(?:Tj|'|")|<([0-9A-Fa-f\\s]+)>\\s*Tj|${num}\\s+${num}\\s+(Td|TD)\\b|${num}\\s+${num}\\s+${num}\\s+${num}\\s+${num}\\s+${num}\\s+Tm\\b|(T\\*|ET)\\b`, "g");
  let m: RegExpExecArray | null;
  while ((m = jetons.exec(contenu))) {
    if (m[1] !== undefined) { table = polices.get(m[1]) ?? null; taille = Number(m[2]) || taille; }
    else if (m[3] !== undefined) {
      for (const p of m[3].matchAll(/\(((?:[^()\\]|\\.)*)\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)/g)) {
        if (p[1] !== undefined) sortie += decoderChaine(p[1], table, false);
        else if (p[2] !== undefined) sortie += decoderChaine(p[2], table, true);
        else if (p[3] !== undefined && Number(p[3]) < -200 && !fin(" ")) sortie += " ";
      }
    } else if (m[4] !== undefined) sortie += decoderChaine(m[4], table, false);
    else if (m[5] !== undefined) sortie += decoderChaine(m[5], table, true);
    else if (m[6] !== undefined) {
      const tx = Number(m[6]), ty = Number(m[7]);
      if (Math.abs(ty) > 0.5) { if (!fin("\n")) sortie += "\n"; }
      else if (tx > 4 * taille && !fin(" ")) sortie += " ";
    } else if (m[9] !== undefined) {
      const y = Number(m[14]);
      if (derniereY !== null && Math.abs(y - derniereY) > 0.5) { if (!fin("\n")) sortie += "\n"; }
      else if (derniereY !== null && !fin(" ")) sortie += " ";
      derniereY = y;
    } else if (m[15] !== undefined) { if (m[15] === "T*" && !fin("\n")) sortie += "\n"; }
  }
  return NET(sortie);
}

/** Texte brut d'un PDF (vide si rien de lisible). Jamais d'exception : un fichier illisible donne "". */
export async function extraireTextePdf(octets: Uint8Array): Promise<string> {
  try {
    if (octets.length < 8 || dec.decode(octets.slice(0, 5)) !== "%PDF-") return "";
    const objets = await lireObjets(octets);
    // 1. tables ToUnicode par police, puis noms de police -> table (premier nom rencontré gagne)
    const tablesObjet = new Map<number, TableCodes>();
    const tableDePolice = new Map<number, TableCodes>();
    for (const [num, o] of objets) {
      const tu = /\/ToUnicode\s+(\d+)\s+\d+\s+R/.exec(o.dict);
      if (tu && /\/Type\s*\/Font/.test(o.dict)) {
        const cible = objets.get(Number(tu[1]));
        if (cible?.flux) {
          if (!tablesObjet.has(Number(tu[1]))) tablesObjet.set(Number(tu[1]), lireToUnicode(dec.decode(cible.flux)));
          tableDePolice.set(num, tablesObjet.get(Number(tu[1]))!);
        }
      }
    }
    const polices = new Map<string, TableCodes>();
    const lirePolices = (bloc: string) => {
      for (const p of bloc.matchAll(/\/([A-Za-z0-9_.+-]+)\s+(\d+)\s+\d+\s+R/g)) {
        const t = tableDePolice.get(Number(p[2]));
        if (t && !polices.has(p[1])) polices.set(p[1], t);
      }
    };
    for (const o of objets.values()) {
      for (const bloc of o.dict.matchAll(/\/Font\s*<<([^>]*(?:<<[^>]*>>[^>]*)*)>>/g)) lirePolices(bloc[1]);
      // D-406 : dictionnaire de polices référencé (/Font 24 0 R), cas de LibreOffice
      for (const ref of o.dict.matchAll(/\/Font\s+(\d+)\s+\d+\s+R/g)) {
        const cible = objets.get(Number(ref[1]));
        if (cible) lirePolices(cible.dict);
      }
    }
    // 2. flux de contenu (ceux qui contiennent un bloc de texte)
    const morceaux: string[] = [];
    for (const o of objets.values()) {
      if (!o.flux || /\/Type\s*\/(XObject|Font|FontDescriptor)|\/Subtype\s*\/(Image|Type1C|CIDFontType0C|OpenType)|\/Length1\b/.test(o.dict)) continue;
      const c = dec.decode(o.flux);
      if (!c.includes("BT")) continue;
      const t = texteDuFlux(c, polices);
      if (t.trim()) morceaux.push(t);
    }
    return morceaux.join("\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 200_000);
  } catch {
    return "";
  }
}

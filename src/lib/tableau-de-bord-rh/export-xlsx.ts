/**
 * D-485 (RG-PA-RAP-08) : export Excel (.xlsx) d'un rapport de People analytics, avec son graphique en colonnes (valeurs affichées). Calcul PUR, sans bibliothèque :
 * un .xlsx est une archive zip de fichiers XML ; on l'écrit « sans compression » (méthode 0), ce qu'Excel et LibreOffice lisent sans réserve.
 * Les textes sont écrits en chaînes en ligne (jamais interprétés comme formule). Le rapport reçu est déjà confidentialisé (groupes < 5 réunis ou masqués) : rien n'est recalculé ici.
 */
import type { Rapport } from "./rapports-regles";

const enc = new TextEncoder();
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

const TABLE_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export const crc32 = (d: Uint8Array): number => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = TABLE_CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** Archive zip sans compression (suffisant pour un classeur de quelques Ko). */
export function zipSansCompression(fichiers: { nom: string; contenu: string }[]): Uint8Array {
  const parts: Uint8Array[] = [], central: Uint8Array[] = [];
  let decalage = 0;
  const u16 = (v: number) => [v & 255, (v >>> 8) & 255], u32 = (v: number) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const f of fichiers) {
    const nom = enc.encode(f.nom), data = enc.encode(f.contenu), crc = crc32(data);
    const commun = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nom.length), ...u16(0)];
    parts.push(Uint8Array.from([0x50, 0x4b, 3, 4, ...commun]), nom, data);
    central.push(Uint8Array.from([0x50, 0x4b, 1, 2, ...u16(20), ...commun.slice(0, 26), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(decalage)]), nom);
    decalage += 30 + nom.length + data.length;
  }
  const tailleCentral = central.reduce((s, x) => s + x.length, 0);
  const fin = Uint8Array.from([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(fichiers.length), ...u16(fichiers.length), ...u32(tailleCentral), ...u32(decalage), ...u16(0)]);
  const tout = [...parts, ...central, fin];
  const sortie = new Uint8Array(tout.reduce((s, x) => s + x.length, 0));
  let o = 0; for (const x of tout) { sortie.set(x, o); o += x.length; }
  return sortie;
}

const col = (i: number) => String.fromCharCode(65 + i);
const texte = (ref: string, t: string, style = 0) => `<c r="${ref}" t="inlineStr"${style ? ` s="${style}"` : ""}><is><t xml:space="preserve">${esc(t)}</t></is></c>`;
const nombre = (ref: string, v: number | null, style = 0) => (v === null ? texte(ref, "n.d.", style) : `<c r="${ref}"${style ? ` s="${style}"` : ""}><v>${v}</v></c>`);

export interface ClasseurDonnees { titre: string; perimetre?: string; libelleDimension: string; libelleEffectif: string; colonnes: { libelle: string; unite: string }[]; lignes: { libelle: string; valeurs: (number | null)[]; effectif: number }[]; total: { libelle: string; valeurs: (number | null)[]; effectif: number } }

/** Rapport simple (une mesure) : même classeur que le sur mesure à une colonne. */
export function rapportXlsx(r: Rapport): Uint8Array {
  return classeurXlsx({ titre: `${r.libelleMesure} par ${r.libelleDimension.toLowerCase()}`, perimetre: r.perimetre, libelleDimension: r.libelleDimension, libelleEffectif: r.libelleEffectif ?? "Nombre de personnes", colonnes: [{ libelle: r.libelleMesure, unite: r.unite }],
    lignes: r.lignes.map((l) => ({ libelle: l.libelle, valeurs: [l.valeur], effectif: l.effectif })), total: { libelle: "Total", valeurs: [r.total.valeur], effectif: r.total.effectif } });
}

/** D-486 : classeur d'une feuille « Rapport » : en-tête (titre, périmètre, unités, confidentialité), tableau à N colonnes, total et graphique en colonnes (une série par colonne, valeurs affichées). */
export function classeurXlsx(d: ClasseurDonnees): Uint8Array {
  const { titre, libelleDimension, colonnes } = d;
  const nc = colonnes.length, cEff = col(nc + 1);
  const lignes: string[] = [];
  const meta: [string, string][] = [["Rapport", titre], ["Périmètre", d.perimetre ?? ""], ["Unités", colonnes.map((c) => `${c.libelle} : ${c.unite}`).join(" · ")], ["Confidentialité", "Les groupes de moins de 5 sont regroupés ou masqués (n.d.)."]];
  meta.forEach(([k, v], i) => lignes.push(`<row r="${i + 1}">${texte(`A${i + 1}`, k, 1)}${texte(`B${i + 1}`, v)}</row>`));
  const h = 6;
  lignes.push(`<row r="${h}">${texte(`A${h}`, libelleDimension, 1)}${colonnes.map((c, k) => texte(`${col(k + 1)}${h}`, `${c.libelle} (${c.unite})`, 1)).join("")}${texte(`${cEff}${h}`, d.libelleEffectif, 1)}</row>`);
  const cellules = (n: number, valeurs: (number | null)[], effectif: number, style = 0) => valeurs.map((v, k) => nombre(`${col(k + 1)}${n}`, v, style)).join("") + nombre(`${cEff}${n}`, effectif, style);
  d.lignes.forEach((l, i) => { const n = h + 1 + i; lignes.push(`<row r="${n}">${texte(`A${n}`, l.libelle)}${cellules(n, l.valeurs, l.effectif)}</row>`); });
  const nt = h + 1 + d.lignes.length;
  lignes.push(`<row r="${nt}">${texte(`A${nt}`, "Total", 1)}${cellules(nt, d.total.valeurs, d.total.effectif, 1)}</row>`);
  const a = h + 1, b = h + d.lignes.length;
  const r = { lignes: d.lignes };
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const avecGraph = r.lignes.length > 0;
  const feuille = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ${NS}><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="${nc + 2}" width="28" customWidth="1"/></cols><sheetData>${lignes.join("")}</sheetData>${avecGraph ? '<drawing r:id="rId1"/>' : ""}</worksheet>`;
  const cats = r.lignes.map((l, i) => `<c:pt idx="${i}"><c:v>${esc(l.libelle)}</c:v></c:pt>`).join("");
  const serie = (k: number) => { const L = col(k + 1); const vals = d.lignes.map((l, i) => (l.valeurs[k] === null ? "" : `<c:pt idx="${i}"><c:v>${l.valeurs[k]}</c:v></c:pt>`)).join(""); return `<c:ser><c:idx val="${k}"/><c:order val="${k}"/><c:tx><c:strRef><c:f>Rapport!$${L}$${h}</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${esc(`${colonnes[k].libelle} (${colonnes[k].unite})`)}</c:v></c:pt></c:strCache></c:strRef></c:tx><c:dLbls><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>Rapport!$A$${a}:$A$${b}</c:f><c:strCache><c:ptCount val="${r.lignes.length}"/>${cats}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>Rapport!$${L}$${a}:$${L}$${b}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${r.lignes.length}"/>${vals}</c:numCache></c:numRef></c:val></c:ser>`; };
  const series = colonnes.map((_, k) => serie(k)).join("");
  const graphique = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${esc(titre)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>${series}<c:gapWidth val="80"/><c:axId val="111"/><c:axId val="112"/></c:barChart><c:catAx><c:axId val="111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:crossAx val="112"/></c:catAx><c:valAx><c:axId val="112"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines/><c:crossAx val="111"/></c:valAx></c:plotArea>${nc > 1 ? '<c:legend><c:legendPos val="b"/></c:legend>' : ""}<c:plotVisOnly val="1"/></c:chart></c:chartSpace>`;
  const dessin = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"><xdr:twoCellAnchor><xdr:from><xdr:col>4</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${h - 1}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>13</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${h + 19}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Graphique"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`;
  const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const rels = (items: [string, string, string][]) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.map(([id, type, cible]) => `<Relationship Id="${id}" Type="${type}" Target="${cible}"/>`).join("")}</Relationships>`;
  const fichiers = [
    { nom: "[Content_Types].xml", contenu: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${avecGraph ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/><Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>' : ""}</Types>` },
    { nom: "_rels/.rels", contenu: rels([["rId1", `${REL}/officeDocument`, "xl/workbook.xml"]]) },
    { nom: "xl/workbook.xml", contenu: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${NS}><sheets><sheet name="Rapport" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { nom: "xl/_rels/workbook.xml.rels", contenu: rels([["rId1", `${REL}/worksheet`, "worksheets/sheet1.xml"], ["rId2", `${REL}/styles`, "styles.xml"]]) },
    { nom: "xl/styles.xml", contenu: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>` },
    { nom: "xl/worksheets/sheet1.xml", contenu: feuille },
  ];
  if (avecGraph) fichiers.push(
    { nom: "xl/worksheets/_rels/sheet1.xml.rels", contenu: rels([["rId1", `${REL}/drawing`, "../drawings/drawing1.xml"]]) },
    { nom: "xl/drawings/drawing1.xml", contenu: dessin },
    { nom: "xl/drawings/_rels/drawing1.xml.rels", contenu: rels([["rId1", `${REL}/chart`, "../charts/chart1.xml"]]) },
    { nom: "xl/charts/chart1.xml", contenu: graphique },
  );
  return zipSansCompression(fichiers);
}

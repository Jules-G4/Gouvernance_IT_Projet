/**
 * D-662, RG-REC-IA-10 : extraction du texte d'un CV PDF côté SERVEUR, robuste au producteur du PDF (Qt/wkhtmltopdf, LibreOffice, Word, Chrome…).
 * 1. lecteur pdf.js (unpdf), page par page, qui lit les polices et encodages courants ; 2. repli : extracteur maison (extraction-pdf.ts, D-185).
 * Jamais d'exception : un PDF sans couche de texte (scan) donne un texte vide, l'appelant le dit. Rien n'est enregistré ni journalisé ici.
 */
import { extraireTextePdf } from "./extraction-pdf";

export interface TexteCv { texte: string; pages: string[]; moteur: "pdfjs" | "maison" | "aucun" }
const SEUIL = 20;
const utile = (t: string) => t.replace(/\s+/g, "").length >= SEUIL;
/** Un texte « lu » mais fait de caractères de remplacement ou de symboles n'est pas utilisable (police sans table Unicode). */
export function texteExploitable(t: string): boolean {
  const s = t.replace(/\s+/g, "");
  if (s.length < SEUIL) return false;
  const lettres = (s.match(/[\p{L}\p{N}]/gu) ?? []).length;
  return lettres / s.length >= 0.6 && !s.includes("\uFFFD".repeat(3));
}

async function viaPdfJs(octets: Uint8Array): Promise<string[]> {
  const { getDocumentProxy, extractText } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(octets));
  const r = await extractText(pdf, { mergePages: false });
  return (Array.isArray(r.text) ? r.text : [r.text]).map((p) => p.replace(/[ \t]+\n/g, "\n").trim());
}

export async function extraireTexteCv(octets: Uint8Array): Promise<TexteCv> {
  try {
    const pages = await viaPdfJs(octets);
    const texte = pages.join("\n\n").trim();
    if (texteExploitable(texte)) return { texte, pages, moteur: "pdfjs" };
  } catch { /* repli ci-dessous */ }
  try {
    const t = (await extraireTextePdf(octets)).trim();
    if (texteExploitable(t)) return { texte: t, pages: [t], moteur: "maison" };
  } catch { /* texte vide */ }
  return { texte: "", pages: [], moteur: "aucun" };
}

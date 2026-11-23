/**
 * Primitives de génération PDF partagées (RG-REC-33, RG-ENT-10) : encodage WinAnsi du texte, échappement des
 * chaînes PDF (parenthèses et barre oblique) et concaténation d'octets. Fonctions pures, sans dépendance.
 * Code déplacé à l'identique depuis recrutement/pdf.ts et entretiens/pdf.ts (factorisation, même comportement).
 */

const SPECIAUX: Record<string, number> = { "—": 0x97, "–": 0x96, "’": 0x92, "…": 0x85, "œ": 0x9c, "Œ": 0x8c, "€": 0x80, "“": 0x93, "”": 0x94 };

/** Texte → octets WinAnsi (Latin-1 + quelques signes) ; caractère inconnu → « ? ». */
export function enWinAnsi(t: string): Uint8Array {
  const o: number[] = [];
  for (const ch of t.normalize("NFC")) {
    const c = ch.codePointAt(0)!;
    if (SPECIAUX[ch] !== undefined) o.push(SPECIAUX[ch]);
    else if (c >= 0x20 && c <= 0x7e) o.push(c);
    else if (c >= 0xa0 && c <= 0xff) o.push(c);
    else o.push(0x3f);
  }
  return Uint8Array.from(o);
}
export const echapperChainePdf = (b: Uint8Array) => {
  const o: number[] = [];
  for (const x of b) { if (x === 0x28 || x === 0x29 || x === 0x5c) o.push(0x5c); o.push(x); }
  return Uint8Array.from(o);
};
export const octets = (...parties: (string | Uint8Array)[]) => {
  const l = parties.map((p) => (typeof p === "string" ? new TextEncoder().encode(p) : p));
  const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of l) { r.set(x, i); i += x.length; }
  return r;
};

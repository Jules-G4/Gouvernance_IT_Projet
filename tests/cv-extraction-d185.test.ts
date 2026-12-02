// D-185, RG-REC-80, 81 : extraction du texte d'un CV (PDF maison, sans bibliothèque) et repérage de compétences
import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { extraireTextePdf } from "@/lib/cv/extraction-pdf";
import { detecterCompetences } from "@/lib/cv/competences-cv";

const enc = new TextEncoder();
/** Assemble un PDF minimal à partir d'objets déjà écrits (les flux sont fournis en octets). */
function pdf(objets: { num: number; dict: string; flux?: Uint8Array }[]): Uint8Array {
  const morceaux: Uint8Array[] = [enc.encode("%PDF-1.4\n")];
  for (const o of objets) {
    morceaux.push(enc.encode(`${o.num} 0 obj\n<<${o.dict}${o.flux ? ` /Length ${o.flux.length}` : ""}>>\n`));
    if (o.flux) { morceaux.push(enc.encode("stream\n"), o.flux, enc.encode("\nendstream\n")); }
    morceaux.push(enc.encode("endobj\n"));
  }
  morceaux.push(enc.encode("%%EOF"));
  const n = morceaux.reduce((s, m) => s + m.length, 0);
  const sortie = new Uint8Array(n);
  let p = 0;
  for (const m of morceaux) { sortie.set(m, p); p += m.length; }
  return sortie;
}

const CONTENU = "BT /F1 12 Tf 72 700 Td (Gestionnaire de paie) Tj 0 -20 Td [(Ma\\357trise de l'Excel et du ) -300 (SIRH)] TJ ET";

describe("RG-REC-80 : extraction du texte", () => {
  it("flux non compressé : textes Tj et TJ, octal (\\357 = ï), espace sur un grand décalage", async () => {
    const t = await extraireTextePdf(pdf([{ num: 4, dict: "", flux: enc.encode(CONTENU) }]));
    expect(t).toContain("Gestionnaire de paie");
    expect(t).toContain("Maïtrise de l'Excel et du SIRH");
  });
  it("flux Flate", async () => {
    const t = await extraireTextePdf(pdf([{ num: 4, dict: "/Filter /FlateDecode", flux: new Uint8Array(deflateSync(Buffer.from(CONTENU, "latin1"))) }]));
    expect(t).toContain("Gestionnaire de paie");
  });
  it("police à deux octets avec table ToUnicode (hexadécimal)", async () => {
    const cmap = "/CIDInit begincmap 1 begincodespacerange <0000> <FFFF> endcodespacerange 2 beginbfchar <0003> <0045> <0004> <0078> endbfchar 1 beginbfrange <0005> <0007> <0063> endbfrange endcmap";
    const contenu = "BT /F9 12 Tf <00030004000500060007> Tj ET";
    const t = await extraireTextePdf(pdf([
      { num: 5, dict: "/Type /Font /Subtype /Type0 /ToUnicode 6 0 R" },
      { num: 6, dict: "", flux: enc.encode(cmap) },
      { num: 3, dict: "/Type /Page /Resources << /Font << /F9 5 0 R >> >>" },
      { num: 4, dict: "", flux: enc.encode(contenu) },
    ]));
    expect(t).toBe("Excde"); // 3→E, 4→x, 5 à 7→c, d, e
    expect(t.length).toBe(5);
  });
  it("fichier qui n'est pas un PDF, PDF sans texte, PDF tronqué : texte vide, jamais d'exception", async () => {
    expect(await extraireTextePdf(enc.encode("MZ pas un pdf"))).toBe("");
    expect(await extraireTextePdf(pdf([{ num: 4, dict: "/Type /XObject /Subtype /Image", flux: new Uint8Array([1, 2, 3]) }]))).toBe("");
    expect(await extraireTextePdf(enc.encode("%PDF-1.4\n4 0 obj\n<<>>\nstream\nBT (abc"))).toBe("");
  });
});

describe("RG-REC-81 : compétences repérées", () => {
  it("référentiel et compétences de l'offre ; mot entier, sans casse ni accents ; pas de faux positif dans un mot", () => {
    const texte = "Maîtrise d'EXCEL et du SIRH. Anglais courant. Excellence opérationnelle. Droit social.";
    const r = detecterCompetences(texte, ["SIRH", "Recrutement"]);
    expect(r).toEqual(expect.arrayContaining(["SIRH", "Excel", "Anglais", "Droit social"]));
    expect(r).not.toContain("Recrutement");
    expect(detecterCompetences("Excellence et excellente gestion", []).includes("Excel")).toBe(false);
  });
  it("texte vide : aucune compétence ; 40 au plus", () => {
    expect(detecterCompetences("   ", ["SIRH"])).toEqual([]);
    expect(detecterCompetences("sirh ".repeat(5), Array.from({ length: 60 }, (_, i) => `Competence${i}`)).length).toBeLessThanOrEqual(40);
  });
});

// Lecture du texte d'un CV PDF (RG-REC-54, RG-REC-57 ; avis analyse-cv ACV-S1, ACV-M4 ; D-140)
import { describe, expect, it } from "vitest";
import { avecDelai, lireTextePdf } from "../src/lib/recrutement/cv-lecture";
import { calculerCorrespondance, motsClesReference } from "../src/lib/recrutement/correspondance";

/** PDF minimal d'une page ; `lignes` vides = page sans texte (comme un CV scanné). Données fictives. */
function pdf(lignes: string[]): Uint8Array {
  const contenu = lignes.map((l, i) => `BT /F1 11 Tf 40 ${780 - i * 16} Td (${l.replace(/[()\\]/g, "\\$&")}) Tj ET`).join("\n");
  const objs = [
    "<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>",
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>", `<</Length ${contenu.length}>>stream\n${contenu}\nendstream`,
  ];
  let s = "%PDF-1.4\n";
  const off: number[] = [];
  objs.forEach((o, i) => { off.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = s.length;
  s += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${off.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  s += `trailer<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(s, "latin1"));
}

describe("RG-REC-54 : lecture du texte d'un CV PDF", () => {
  it("un PDF texte est lu, et le pourcentage se calcule sur son texte (critère de RG-REC-56)", async () => {
    const l = await lireTextePdf(pdf(["Samir TEST - Gestionnaire paie", "SIRH Oracle, paie de 120 salariés", "Recrutement des saisonniers, communication interne"]));
    expect(l.lisible).toBe(true);
    if (!l.lisible) return;
    expect(l.texte).toContain("Gestionnaire paie");
    const mots = motsClesReference(["SIRH", "Paie"], ["Communication|SIRH|Recrutement|GPEC|Gestion admin RH"]);
    expect(calculerCorrespondance(l.texte, mots)).toMatchObject({ etat: "calcule", pourcentage: 67 });
  });
  it("RG-REC-57 : un PDF sans texte (scanné) n'est pas lisible → « Non calculé », jamais 0 %", async () => {
    expect(await lireTextePdf(pdf([]))).toEqual({ lisible: false });
  });
  it("RG-REC-54 point 3 : un fichier corrompu ne lève pas d'erreur", async () => {
    expect(await lireTextePdf(new Uint8Array(Buffer.from("%PDF-1.4\nceci n'est pas un PDF")))).toEqual({ lisible: false });
    expect(await lireTextePdf(new Uint8Array())).toEqual({ lisible: false });
  });
  it("ACV-S1 : délai dépassé → illisible, sans attendre la fin de la lecture", async () => {
    const t0 = Date.now();
    expect(await avecDelai(() => new Promise(() => {}), 50)).toEqual({ lisible: false }); // lecture qui ne finit jamais
    expect(Date.now() - t0).toBeLessThan(2000);
    expect(await avecDelai(() => Promise.reject(new Error("x")), 1000)).toEqual({ lisible: false });
  });
});

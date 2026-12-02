// D-201 : classeur Excel aux couleurs du site (en-tête indigo, texte blanc, filets, filtre) ; neutralisation des formules inchangée (RG-GTA-107)
import { describe, expect, it } from "vitest";
import { construireXlsx, lireZip } from "@/lib/export/xlsx";

describe("D-201 : mise en forme du classeur", () => {
  const f = lireZip(construireXlsx([{ nom: "Test", colonnes: [{ titre: "Nom" }, { titre: "Taux", format: "pourcentage" }], lignes: [["=cmd", 0.5], ["Léa", 0.25]] }]));
  it("l'en-tête porte la couleur d'action du site, texte blanc, et les cellules des filets", () => {
    expect(f["xl/styles.xml"]).toContain('rgb="FF3F4C8C"');
    expect(f["xl/styles.xml"]).toContain('rgb="FFFFFFFF"');
    expect(f["xl/styles.xml"]).toContain('style="thin"');
  });
  it("un filtre automatique couvre le tableau ; la cellule qui ressemble à une formule reste du texte", () => {
    const feuille = f["xl/worksheets/sheet1.xml"];
    expect(feuille).toContain('<autoFilter ref="A1:B3"/>');
    expect(feuille).toContain('t="inlineStr" s="1"');
    expect(f["xl/styles.xml"]).toContain('quotePrefix="1"');
  });
});

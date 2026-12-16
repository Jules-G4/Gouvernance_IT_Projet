/** D-485 : refonte People analytics (RG-PA-RAP-08, RG-PA-RAP-09), valeurs sur les graphiques, onglets Général / Talent / Gestion. */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { BarresEntreesSorties, CourbeEffectifs } from "@/components/tableau-de-bord-rh/GraphiquesSynthese";
import { crc32, rapportXlsx, zipSansCompression } from "@/lib/tableau-de-bord-rh/export-xlsx";
import { DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, RAPPORTS_PREDEFINIS, type Rapport } from "@/lib/tableau-de-bord-rh/rapports-regles";

const rapport: Rapport = { lignes: [{ libelle: "Informatique & Co", valeur: 12.5, effectif: 20 }, { libelle: "RH", valeur: null, effectif: 6 }], total: { libelle: "Total", valeur: 10, effectif: 26 }, masques: 0, unite: "ans", libelleMesure: "Ancienneté moyenne", libelleDimension: "Service", perimetre: "Actifs" };
const texte = (u: Uint8Array) => new TextDecoder().decode(u);

describe("D-485 valeurs sur les graphiques", () => {
  it("la courbe écrit la valeur de chaque point", () => {
    const h = renderToStaticMarkup(createElement(CourbeEffectifs, { points: [{ libelle: "janv.", valeur: 41 }, { libelle: "févr.", valeur: 44 }, { libelle: "mars", valeur: 47 }], resume: "r" }));
    for (const v of ["41", "44", "47"]) expect(h).toMatch(new RegExp(`valeurPoint[^>]*>${v}<`));
  });
  it("les barres écrivent les valeurs exactes et jamais un chiffre masqué (< 5)", () => {
    const h = renderToStaticMarkup(createElement(BarresEntreesSorties, { resume: "r", points: [{ libelle: "janv.", entrees: 7, sorties: 3, entreesPetit: false, sortiesPetit: true }, { libelle: "févr.", entrees: 0, sorties: 6, entreesPetit: false, sortiesPetit: false }] }));
    expect(h).toMatch(/valeurPoint[^>]*>7</);
    expect(h).toMatch(/valeurPoint[^>]*>6</);
    expect(h).not.toMatch(/valeurPoint[^>]*>3</);
  });
});

describe("D-485 onglets", () => {
  const src = readFileSync("src/app/(app)/people-analytics/page.tsx", "utf8");
  it("trois tableaux de bord puis Rapports, anciennes adresses en alias", () => {
    for (const l of ['libelle: "Général"', 'libelle: "Talent"', 'libelle: "Gestion"', 'libelle: "Rapports"']) expect(src).toContain(l);
    expect(src).toContain('synthese: "general"');
    expect(src).toContain('recrutement: "talent"');
    expect(src).toContain('effectifs: "gestion"');
    expect(src).toContain('insights: "gestion"');
  });
});

describe("D-485 rapports prêts à l'emploi (RG-PA-RAP-09)", () => {
  it("12 rapports, 6 Talent et 6 Gestion, codes uniques, dimension et mesure existantes", () => {
    expect(RAPPORTS_PREDEFINIS).toHaveLength(12);
    expect(new Set(RAPPORTS_PREDEFINIS.map((r) => r.code)).size).toBe(12);
    expect(RAPPORTS_PREDEFINIS.filter((r) => r.categorie === "talent")).toHaveLength(6);
    for (const r of RAPPORTS_PREDEFINIS) {
      const dims = r.jeu === "effectifs" ? DIMENSIONS_EFFECTIFS : DIMENSIONS_RECRUTEMENT, mes = r.jeu === "effectifs" ? MESURES_EFFECTIFS : MESURES_RECRUTEMENT;
      expect(dims.some((d) => d.code === r.dimension), r.code).toBe(true);
      expect(mes.some((m) => m.code === r.mesure), r.code).toBe(true);
      expect(r.jeu === "effectifs", r.code).toBe(r.categorie === "gestion");
    }
  });
});

describe("D-485 export Excel (RG-PA-RAP-08)", () => {
  const z = rapportXlsx(rapport);
  const t = texte(z);
  it("archive zip valide : signature, fin de répertoire, crc32 connu", () => {
    expect(Array.from(z.slice(0, 4))).toEqual([0x50, 0x4b, 3, 4]);
    expect(t).toContain("xl/charts/chart1.xml");
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    expect(zipSansCompression([]).length).toBe(22);
  });
  it("contient les lignes, le « n.d. » du groupe masqué, le total et le graphique avec valeurs", () => {
    expect(t).toContain("Informatique &amp; Co");
    expect(t).toContain("n.d.");
    expect(t).toContain("<c:showVal val=\"1\"/>");
    expect(t).toContain("Les groupes de moins de 5");
  });
  it("sans ligne, pas de graphique", () => {
    expect(texte(rapportXlsx({ ...rapport, lignes: [] }))).not.toContain("chart1.xml");
  });
});

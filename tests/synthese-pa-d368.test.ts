// D-368 : tableau de bord People analytics, calculs purs (filtres d'adresse, fenêtre, variation, courbe)
import { describe, expect, it } from "vitest";
import { debutFenetre, lireFiltreSynthese, pointsCourbe, variationPct, versRechercheSynthese } from "@/lib/tableau-de-bord-rh/synthese-pa";

describe("D-368 filtres", () => {
  it("valeurs inconnues ignorées", () => {
    expect(lireFiltreSynthese({ service: "XX", periode: "5" })).toEqual({ service: null, periode: 12 });
    expect(lireFiltreSynthese({ service: "IT", periode: "6" })).toEqual({ service: "IT", periode: 6 });
  });
  it("adresse minimale", () => {
    expect(versRechercheSynthese({ service: null, periode: 12 })).toBe("");
    expect(versRechercheSynthese({ service: "RH", periode: 3 })).toBe("service=RH&periode=3");
  });
  it("fenêtre de n mois, y compris à cheval sur l'année", () => {
    expect(debutFenetre("2026-12-09", 3)).toBe("2026-10-01");
    expect(debutFenetre("2026-02-10", 12)).toBe("2025-03-01");
    expect(debutFenetre("2026-12-09", 12)).toBe("2026-01-01");
  });
});
describe("D-368 calculs", () => {
  it("variation", () => {
    expect(variationPct(110, 100)).toBe(10);
    expect(variationPct(5, 0)).toBeNull();
    expect(variationPct(null, 3)).toBeNull();
  });
  it("courbe : bornes et série constante", () => {
    const p = pointsCourbe([1, 2, 3], 100, 50);
    expect(p[0].x).toBe(8); expect(p[2].x).toBe(92);
    expect(p[0].y).toBeGreaterThan(p[2].y);
    expect(pointsCourbe([4, 4], 100, 50).map((q) => q.y)).toEqual([25, 25]);
    expect(pointsCourbe([], 10, 10)).toEqual([]);
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { BarresEntreesSorties, CourbeEffectifs } from "@/components/tableau-de-bord-rh/GraphiquesSynthese";

describe("D-368 graphiques : texte alternatif et seuil de 5", () => {
  it("la courbe a un résumé écrit et une image décorative", () => {
    const h = renderToStaticMarkup(createElement(CourbeEffectifs, { points: [{ libelle: "oct. 26", valeur: 100 }, { libelle: "nov. 26", valeur: 104 }], resume: "Effectif de 100 à 104." }));
    expect(h).toContain("Effectif de 100 à 104.");
    expect(h).toContain('aria-hidden="true"');
  });
  it("un petit nombre masqué n'expose jamais de valeur exacte", () => {
    const h = renderToStaticMarkup(createElement(BarresEntreesSorties, { points: [{ libelle: "oct. 26", entrees: 0, sorties: 0, entreesPetit: true, sortiesPetit: true }], resume: "r" }));
    expect(h).toContain("moins de 5");
    expect(h).not.toMatch(/: [1-4] (entrée|sortie)/);
  });
});

import { toutMasque } from "@/lib/tableau-de-bord-rh/synthese-pa";
describe("D-372 flux masqués", () => {
  it("tout sous le seuil : message au lieu d'un graphique vide", () => {
    expect(toutMasque([{ entrees: { petit: true }, sorties: { exact: 0 } }])).toBe(true);
    expect(toutMasque([{ entrees: { exact: 6 }, sorties: { exact: 0 } }])).toBe(false);
  });
});

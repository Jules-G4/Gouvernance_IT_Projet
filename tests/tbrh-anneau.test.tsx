// RG-TBRH-05, 06 ; D-099, D-144 : répartitions en anneau SVG accessible (légende en texte, aplats unis, « Autres » en gris, seuil de 5 inchangé)
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));
import { Anneau } from "@/components/tableau-de-bord-rh/Anneau";
import { CorpsRepartition } from "@/components/tableau-de-bord-rh/corps";

const h = (e: React.ReactElement) => renderToString(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");

describe("Anneau accessible", () => {
  const parts = [{ libelle: "RH", valeur: "7 · 9,6 %", nombre: 7 }, { libelle: "IT", valeur: "5 · 6,8 %", nombre: 5 }, { libelle: "Autres (effectifs réduits)", valeur: "6 · 8,2 %", nombre: 6, hachure: true }];
  const x = h(<Anneau resume="Répartition : RH 7, IT 5." parts={parts} />);
  it("le SVG est décoratif, jamais l'unique porteur de l'information : légende en liste avec valeurs et pourcentages", () => {
    expect(x).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(x).not.toContain('role="img"');
    for (const t of ["RH", "7 · 9,6 %", "IT", "5 · 6,8 %", "Autres (effectifs réduits)", "6 · 8,2 %"]) expect(x).toContain(t);
    expect(x).toContain("Répartition : RH 7, IT 5.");
  });
  it("D-144 : aplats unis, plus aucun motif ; chaque part reste nommée dans la légende ; « Autres » en gris neutre", () => {
    expect(x).not.toContain("<pattern");
    expect(x).toContain("cAutres");
    expect((x.match(/<li/g) ?? []).length).toBe(3);
  });
  it("couleurs de la palette seulement (aucune couleur en dur)", () => {
    const css = readFileSync("src/components/tableau-de-bord-rh/tbrh.module.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(/);
    expect(readFileSync("src/components/tableau-de-bord-rh/Anneau.tsx", "utf8")).not.toMatch(/#[0-9a-fA-F]{6}\b|rgb\(/);
  });
});

describe("Répartition : liens vers la liste filtrée", () => {
  const d = {
    statut: "ok", nbServices: 2,
    services: { statut: "ok", lignes: [{ libelle: "RH", nombre: 7, pourcent: 70, regroupe: false }, { libelle: "Autres (effectifs réduits)", nombre: 3, pourcent: 30, regroupe: true }] },
    contrats: { statut: "ok", lignes: [{ libelle: "CDI", nombre: 10, pourcent: 100, regroupe: false }] },
  } as never;
  it("un service ouvre la liste « service RH · actifs » ; « Autres » ne mène nulle part (seuil de 5)", () => {
    const x = h(<CorpsRepartition d={d} />);
    expect(x).toContain('href="/collaborateurs?service=RH&amp;statut=actif"');
    expect(x).toContain('href="/collaborateurs?contrat=CDI&amp;statut=actif"');
    expect(x).not.toMatch(/href="[^"]*Autres/);
  });
});

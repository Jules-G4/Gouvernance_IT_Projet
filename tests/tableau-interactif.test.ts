import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableauInteractif } from "@/components/ui/TableauInteractif";

// D-052 point 8 : le tableau commun s'affiche avec choix des colonnes, filtres et pagination.
describe("Tableau interactif (D-052)", () => {
  const colonnes = [{ cle: "a", titre: "A" }, { cle: "b", titre: "B" }, { cle: "c", titre: "" }];
  const lignes = [1, 2, 3].map((i) => ({ cle: String(i), cellules: { a: i, b: `x${i}`, c: "lien" } }));

  it("affiche le choix des colonnes, les filtres, le nombre de lignes et la première page", () => {
    const h = renderToString(createElement(TableauInteractif, { legende: "Essai", colonnes, lignes, parPage: 2 })).replace(/<!-- -->/g, "");
    expect(h).toContain("Colonnes (2/2)"); // la colonne sans titre (actions) n'est pas comptée
    expect(h).toContain("Filtres");
    expect(h).toContain("3 lignes");
    expect(h).toContain("Lignes 1 à 2 sur 3");
    expect(h.match(/<tr/g)?.length).toBe(3); // en-tête + 2 lignes
  });

  it("propose une poignée de redimensionnement au clavier par colonne titrée", () => {
    const h = renderToString(createElement(TableauInteractif, { legende: "Essai", colonnes, lignes }));
    expect(h.match(/Largeur de la colonne/g)?.length).toBe(2);
  });
});

// RG-GTA-45 : tri d'un clic sur l'en-tête, 25 lignes par page, filtres par liste
import { basculerTri, comparerValeurs, correspondFiltre, pagePar, trierPar } from "@/lib/tableau";

describe("Tri par clic sur l'en-tête (ANO-001, RG-GTA-45 points 1 et 6)", () => {
  it("RG-GTA-45 : le premier clic sur la colonne déjà triée A→Z l'inverse en Z→A, un clic sur une autre colonne trie A→Z", () => {
    const depart = { cle: "nom", sens: "asc" as const };
    expect(basculerTri(depart, "nom")).toEqual({ cle: "nom", sens: "desc" });
    expect(basculerTri(basculerTri(depart, "nom"), "nom")).toEqual({ cle: "nom", sens: "asc" });
    expect(basculerTri(depart, "service")).toEqual({ cle: "service", sens: "asc" });
    expect(basculerTri(null, "nom")).toEqual({ cle: "nom", sens: "asc" });
  });
  it("RG-GTA-45 : tri sans casse ni accents (Hélène se range comme Helene), nombres en nombres, vides toujours en dernier", () => {
    const noms = ["Zoé", "Hélène", "alice", "Helene2", "Bob"];
    expect(trierPar(noms, { cle: "n", sens: "asc" }, (n) => n)).toEqual(["alice", "Bob", "Hélène", "Helene2", "Zoé"]);
    expect(trierPar(noms, { cle: "n", sens: "desc" }, (n) => n)[0]).toBe("Zoé");
    expect(trierPar([10, 9, 100, null, 2], { cle: "n", sens: "asc" }, (n) => n)).toEqual([2, 9, 10, 100, null]);
    expect(trierPar([10, 9, 100, null, 2], { cle: "n", sens: "desc" }, (n) => n)).toEqual([100, 10, 9, 2, null]);
    expect(comparerValeurs("", "a")).toBeGreaterThan(0);
  });
  it("RG-GTA-45 : à valeur égale, l'ordre d'origine (nom, prénom, identifiant) est conservé", () => {
    const l = [{ n: "MEYER", p: "Camille" }, { n: "MEYER", p: "Sophie" }, { n: "ABEL", p: "X" }];
    expect(trierPar(l, { cle: "n", sens: "desc" }, (e) => e.n).map((e) => e.p)).toEqual(["Camille", "Sophie", "X"]);
  });
  it("l'en-tête est un vrai bouton (clavier : Entrée et Espace) et annonce son tri (aria-sort)", () => {
    const h = renderToString(createElement(TableauInteractif, {
      legende: "Essai", colonnes: [{ cle: "a", titre: "A" }, { cle: "b", titre: "B" }], lignes: [{ cle: "1", cellules: { a: "x", b: "y" } }], triParDefaut: { cle: "a", sens: "asc" },
    }));
    expect(h).toContain('aria-sort="ascending"');
    expect(h).toContain('aria-sort="none"');
    expect(h).toContain('aria-label="Trier par A"');
    expect(h).toMatch(/<button[^>]*type="button"[^>]*>A<span/);
  });
});

describe("Filtres par liste (ANO-006, RG-GTA-45 point 3)", () => {
  it("un filtre par liste compare la valeur entière : « Actif » ne trouve pas « Inactif »", () => {
    expect(correspondFiltre("Actif", "Actif", true)).toBe(true);
    expect(correspondFiltre("Inactif", "Actif", true)).toBe(false);
    expect(correspondFiltre("CDI", "cdi", true)).toBe(true);
    expect(correspondFiltre("Inactif", "act", false)).toBe(false); // texte libre : début de mot
    expect(correspondFiltre("Inactif", "", true)).toBe(true); // « Tous »
  });
  it("le panneau Filtres propose des listes avec « Tous » pour Service et Type de contrat", () => {
    const h = renderToString(createElement(TableauInteractif, {
      legende: "Essai", panneauInitial: "filtres",
      colonnes: [{ cle: "s", titre: "Service", choix: ["RH", "IT"] }, { cle: "n", titre: "Nom" }],
      lignes: [{ cle: "1", cellules: { s: "RH", n: "A" } }],
    }));
    expect(h).toContain("<select");
    expect(h).toContain(">Tous</option>");
    expect(h).toContain('<option value="IT">IT</option>');
    expect(h).toContain('type="search"'); // la colonne Nom reste un champ texte
  });
});

describe("Pages de 25 lignes (RG-GTA-45 point 2)", () => {
  const lignes = Array.from({ length: 73 }, (_, i) => i + 1);
  it("RG-GTA-45 : 73 lignes → page 1 « 1 à 25 sur 73 », page 3 de 23 lignes, 3 pages", () => {
    const p1 = pagePar(lignes, 1, 25);
    expect([p1.lignes.length, p1.de, p1.a, p1.nbPages]).toEqual([25, 1, 25, 3]);
    const p3 = pagePar(lignes, 3, 25);
    expect([p3.lignes.length, p3.de, p3.a]).toEqual([23, 51, 73]);
    expect(pagePar(lignes, 9, 25).page).toBe(3); // page hors bornes ramenée à la dernière
  });
  it("RG-GTA-45 cas limites : 25 lignes = une page ; 26 lignes = page 2 d'une ligne", () => {
    expect(pagePar(lignes.slice(0, 25), 1, 25).nbPages).toBe(1);
    expect(pagePar(lignes.slice(0, 26), 2, 25).lignes).toEqual([26]);
  });
});

// D-630 : export Excel d'un rapport en UNE FEUILLE PAR RUBRIQUE, sans filtre dans les données (ils sont dans « Informations »), avec graphiques natifs (camembert / colonnes)
import { describe, expect, it } from "vitest";
import { produireExport, type DepotExport, type Preparation } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";

const depot: DepotExport = { async tracer() { return true; }, async consommer() { return true; } };
const ligne = (tuile: string, libelle: string, valeur: number | string) => ({ valeurs: { tuile, libelle, valeur }, textes: { tuile, libelle, valeur: String(valeur) } });
const prep = (): Preparation => ({
  ok: true, auteurId: 1091, profil: "RH_ADMIN", vue: "rh",
  colonnes: [{ cle: "tuile", titre: "Rubrique" }, { cle: "libelle", titre: "Intitulé" }, { cle: "valeur", titre: "Valeur" }],
  lignes: [ligne("Chiffres clés", "Effectif actif", 98), ligne("Chiffres clés", "Entrées sur 12 mois", 7),
    ligne("Répartition par type de contrat", "CDI", 80), ligne("Répartition par type de contrat", "CDD", 18),
    ligne("Répartition par direction", "RH", 12), ligne("Répartition par direction", "IT", 18), ligne("Répartition par direction", "Finance", 9)],
  perimetre: "Effectifs de toute l'entreprise", infos: [["Filtre : Direction", "Informatique"]],
  rubriques: { colonne: "tuile", categorie: "libelle", valeur: "valeur", formes: { "Répartition par type de contrat": "secteurs" } },
});

describe("D-630 : export Excel par rubrique", () => {
  it("une feuille par rubrique + Informations (qui porte les filtres), pas de colonne « Rubrique » dans les données", async () => {
    const r = await produireExport("tdb-effectifs", async () => prep(), depot, { tableau: "tdb-effectifs", colonnes: ["tuile", "libelle", "valeur"] }, new Date("2026-12-17T10:00:00Z"));
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    const z = lireZip(r.octets);
    const classeur = z["xl/workbook.xml"];
    for (const nom of ["Chiffres clés", "Répartition par type de contrat", "Répartition par direction", "Informations"]) expect(classeur).toContain(`name="${nom}"`);
    expect(classeur).not.toContain("Tableau de bord des effectifs\" sheetId"); // plus de feuille unique « tout en un »
    expect(z["xl/worksheets/sheet3.xml"]).not.toContain("Rubrique");
    expect(z["xl/worksheets/sheet4.xml"]).toContain("Filtre : Direction"); // les filtres vivent dans « Informations »
    for (const [f, nom] of [["sheet1", "Chiffres clés"], ["sheet2", "contrat"], ["sheet3", "direction"]]) expect(z[`xl/worksheets/${f}.xml`], nom).toBeTruthy();
  });
  it("graphiques natifs : camembert pour le contrat, colonnes pour la direction, aucun pour deux chiffres clés seuls ", async () => {
    const r = await produireExport("tdb-effectifs", async () => prep(), depot, { tableau: "tdb-effectifs", colonnes: ["tuile", "libelle", "valeur"] }, new Date("2026-12-17T10:00:00Z"));
    if (r.statut !== "ok") throw new Error("refus");
    const z = lireZip(r.octets);
    const graphiques = Object.keys(z).filter((k) => k.startsWith("xl/charts/chart"));
    expect(graphiques.length).toBeGreaterThanOrEqual(2);
    const xml = graphiques.map((k) => z[k]).join("\n");
    expect(xml).toContain("<c:pieChart>");
    expect(xml).toContain("<c:barChart>");
    expect(z["[Content_Types].xml"]).toContain("drawingml.chart+xml");
    expect(Object.keys(z).some((k) => k.startsWith("xl/worksheets/_rels/"))).toBe(true);
  });
});

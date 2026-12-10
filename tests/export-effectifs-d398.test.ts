// D-398 : contenu EXACT de l'export des effectifs (intitulés en clair, date française, répartitions honnêtes, sommes cohérentes) ; cas réel d'Elsa : filtre IT, 18 actifs
import { describe, expect, it } from "vitest";
import { lignesExportEffectifs, tableauEffectifs, type PersonneEffectif } from "@/lib/tableau-de-bord-rh/effectifs";
import { COLONNES_EFFECTIFS } from "@/lib/tableau-de-bord-rh/export-effectifs";

let n = 0;
const p = (x: Partial<PersonneEffectif> = {}): PersonneEffectif => ({
  id: ++n, dateNaissance: "1990-06-01", dateEmbauche: "2018-01-01", dateFin: null, typeContrat: "CDI", codeService: "IT", categorie: "Employé", taux: 1, ...x,
});
const J = "2026-12-10";
const it18 = () => [
  ...Array.from({ length: 12 }, () => p({ categorie: "Cadre" })),
  ...Array.from({ length: 3 }, () => p({ typeContrat: "CDD", categorie: "TAM" })),
  p({ typeContrat: "Alternance" }), p({ typeContrat: "Stage" }), p({ typeContrat: "Freelance" }),
];

describe("D-398 : export des effectifs lisible", () => {
  const l = lignesExportEffectifs(tableauEffectifs(it18(), { directions: "IT" }, J));
  const val = (tuile: string, libelle: string) => l.find((x) => x.tuile === tuile && x.libelle === libelle)?.valeur;
  it("en-têtes de colonnes en clair", () => expect(COLONNES_EFFECTIFS.map((c) => c.titre)).toEqual(["Rubrique", "Intitulé", "Valeur"]));
  it("filtres : intitulés lisibles, valeur en clair (Informatique, pas IT), date au format français", () => {
    expect(val("Filtres", "Date de référence")).toBe("10/12/2026");
    expect(val("Filtres", "Direction")).toBe("Informatique");
    for (const k of ["Type de contrat", "Statut", "Temps de travail", "Ancienneté", "Tranche d'âge"]) expect(val("Filtres", k)).toBe("Tous");
    expect(l.some((x) => ["directions", "contrats", "anciennetes", "ages", "Jour"].includes(x.libelle))).toBe(false);
  });
  it("aucune clé technique, aucun « Tuile »", () => expect(l.every((x) => !/^(Par |Tuile)/.test(x.tuile))).toBe(true));
  it("une répartition sans information (un seul groupe, ou « Autres » seul) est dite en clair, jamais « Autres » seul", () => {
    const temps = l.filter((x) => x.tuile === "Répartition par temps de travail");
    expect(temps).toEqual([{ tuile: "Répartition par temps de travail", libelle: "Tous : Temps plein", valeur: 18 }]);
  });
  it("une répartition détaillée a une somme égale à l'effectif (aucune personne perdue ni comptée deux fois)", () => {
    const eff = Number(val("Chiffres clés", "Effectif actif"));
    for (const t of ["Répartition par type de contrat", "Répartition par statut"]) {
      const lignes = l.filter((x) => x.tuile === t && typeof x.valeur === "number");
      if (lignes.length && lignes.every((x) => !x.libelle.startsWith("Tous"))) expect(lignes.reduce((s, x) => s + Number(x.valeur), 0)).toBe(eff);
    }
  });
});

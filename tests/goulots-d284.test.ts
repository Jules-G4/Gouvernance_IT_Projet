/** RG-REC-122 (D-284) : goulots du tunnel de recrutement (passages par étape, durées moyennes, en cours, goulot principal ; agrégats seulement). */
import { describe, expect, it } from "vitest";
import { goulots, passagesCarte, SEUIL_GOULOT } from "@/lib/recrutement/goulots-regles";

describe("RG-REC-122 point 1 : passages d'une candidature", () => {
  it("Nouveau 3 j → Présélectionné 5 j → Entretien planifié, encore en cours (2 j)", () => {
    expect(passagesCarte("2026-12-01", [{ jour: "2026-12-04", vers: "Présélectionné" }, { jour: "2026-12-09", vers: "Entretien planifié" }], "2026-12-11")).toEqual([
      { etape: "Nouveau", jours: 3, termine: true }, { etape: "Présélectionné", jours: 5, termine: true }, { etape: "Entretien planifié", jours: 2, termine: false },
    ]);
  });
  it("refus ou intégration : l'étape se termine, rien n'est en cours ; mouvement vers la même colonne ou inconnu ignoré ; ordre rétabli", () => {
    expect(passagesCarte("2026-12-01", [{ jour: "2026-12-03", vers: "Refusé" }, { jour: "2026-12-02", vers: "Nouveau" }, { jour: "2026-12-02", vers: "???" }], "2026-12-20"))
      .toEqual([{ etape: "Nouveau", jours: 2, termine: true }]);
    expect(passagesCarte("2026-12-01", [{ jour: "2026-12-10", vers: "Offre envoyée" }, { jour: "2026-12-15", vers: "Intégré" }], "2026-12-20"))
      .toEqual([{ etape: "Nouveau", jours: 9, termine: true }, { etape: "Offre envoyée", jours: 5, termine: true }]);
  });
  it("aucun mouvement : en cours dans « Nouveau » depuis la candidature", () => {
    expect(passagesCarte("2026-12-01", [], "2026-12-08")).toEqual([{ etape: "Nouveau", jours: 7, termine: false }]);
  });
});

describe("RG-REC-122 points 2 et 3 : lignes et goulot principal", () => {
  const taux = [{ de: "Nouveau" as const, pourcent: 50 }, { de: "Présélectionné" as const, pourcent: 40 }];
  it("durée moyenne des sorties, en cours et ancienneté, taux de passage ; goulot = étape la plus longue avec au moins 3 sorties", () => {
    const p = [
      ...[2, 4, 6].map((j) => [{ etape: "Nouveau" as const, jours: j, termine: true }]),
      ...[10, 20, 30].map((j) => [{ etape: "Présélectionné" as const, jours: j, termine: true }]),
      [{ etape: "Présélectionné" as const, jours: 12, termine: false }],
      [{ etape: "Entretien planifié" as const, jours: 90, termine: true }], // une seule sortie : jamais goulot
    ];
    const g = goulots(p, taux);
    expect(g.lignes.map((l) => l.etape)).toEqual(["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"]);
    expect(g.lignes[0]).toMatchObject({ dureeMoyenne: 4, sorties: 3, enCours: 0, ancienneteMoyenne: null, tauxSuivante: 50 });
    expect(g.lignes[1]).toMatchObject({ dureeMoyenne: 20, sorties: 3, enCours: 1, ancienneteMoyenne: 12, tauxSuivante: 40 });
    expect(g.lignes[3]).toMatchObject({ dureeMoyenne: null, sorties: 0, tauxSuivante: null });
    expect(g.principal?.etape).toBe("Présélectionné");
    expect(SEUIL_GOULOT).toBe(3);
  });
  it("pas assez de sorties : aucun goulot désigné", () => {
    expect(goulots([[{ etape: "Nouveau", jours: 5, termine: true }]], taux).principal).toBeNull();
  });
  it("agrégats seulement : aucune donnée nominative dans le résultat", () => {
    expect(JSON.stringify(goulots([], taux))).not.toMatch(/nom|email|motif|note/i);
  });
});

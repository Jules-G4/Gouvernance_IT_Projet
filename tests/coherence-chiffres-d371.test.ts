// D-371 : cohérence des chiffres entre écrans : chaque indicateur à périmètre ambigu l'écrit sur l'écran
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLONNES_ACTIVES } from "@/lib/recrutement/regles";
const lire = (f: string) => readFileSync(f, "utf8");

describe("D-371 périmètres écrits", () => {
  it("accueil RH : candidatures à trier = mes offres, avec le total", () => {
    const c = lire("src/components/accueil/ChiffresDuJourRh.tsx");
    expect(c).toContain("sur mes offres");
    expect(c).toContain("au total");
  });
  it("PA effectifs : candidatures en cours = toutes offres", () => {
    expect(lire("src/components/tableau-de-bord-rh/BlocEffectifsRh.tsx")).toContain("toutes offres");
    expect(lire("src/lib/libelles-tableau-rh.ts")).toContain("toutes offres, hors refusées et intégrées");
  });
  it("PA recrutement : candidatures reçues = toutes offres, refusées comprises", () => {
    expect(lire("src/components/recrutement/StatistiquesRecrutement.tsx")).toContain("toutes offres confondues (y compris refusées)");
  });
  it("ancienneté : la population (freelances) est dite des deux côtés", () => {
    expect(lire("src/lib/libelles-people-insights.ts")).toContain("Les freelances ne sont pas comptés");
    expect(lire("src/components/tableau-de-bord-rh/RapportsPa.tsx")).toContain("freelances compris");
  });
});
describe("D-371 mêmes étapes actives partout", () => {
  it("les candidatures en cours excluent Refusé et Intégré", () => {
    expect(COLONNES_ACTIVES).not.toContain("Refusé");
    expect(COLONNES_ACTIVES).not.toContain("Intégré");
    expect(COLONNES_ACTIVES).toContain("Nouveau");
  });
});

import { trierOnboardings } from "@/lib/recrutement/onboarding";
describe("D-371 liste Onboarding triée", () => {
  it("arrivée la plus proche d'abord, collaborateurs créés en dernier", () => {
    const r = trierOnboardings([{ statut: "collaborateur_cree", arrivee: "2026-01-01" }, { statut: "en_cours", arrivee: "2026-12-10" }, { statut: "arrivee_a_venir", arrivee: "2026-12-01" }]);
    expect(r.map((x) => x.arrivee)).toEqual(["2026-12-01", "2026-12-10", "2026-01-01"]);
  });
});

import { clePoste, dedoublonnerPostes } from "@/lib/recrutement/postes-regles";
import { introJules } from "@/lib/accueil-phrases";
describe("D-373 postes de référence et salutation", () => {
  it("quasi-doublons fusionnés, forme épicène gardée", () => {
    const r = dedoublonnerPostes(["Chargé de recrutement", "Chargé(e) de recrutement", "Assistante de direction", "Assistant(e) de direction", "Ingénieur commercial", "Ingénieur commercial", "Data RH (copie)"]);
    expect(r).toEqual(["Assistant(e) de direction", "Chargé(e) de recrutement", "Data RH", "Ingénieur commercial"]);
    expect(clePoste("Responsable commerciale")).toBe(clePoste("Responsable commercial"));
  });
  it("le soir n'est pas « après-midi »", () => {
    for (let j = 1; j <= 12; j++) expect(introJules(`2026-12-${String(j).padStart(2, "0")}`, 20, false)).not.toMatch(/après-midi/i);
  });
});

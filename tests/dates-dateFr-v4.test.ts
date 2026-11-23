import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dateFr } from "@/lib/format";
import { dateFr as dateFrAbsencesMessages } from "@/lib/absences/messages";
import { dateFr as dateFrAbsencesEcrans } from "@/lib/absences/ecrans";
import { dateFr as dateFrEntretiens } from "@/lib/entretiens/regles";
import { dateFr as dateFrRecrutement } from "@/lib/recrutement/regles";
import { dateFr as dateFrImport } from "@/lib/import/outils";

// D-124, étape 6 : une seule implémentation de dateFr (variante V4), réexportée par tous les modules qui l'exposaient.

describe("dateFr : référence unique (V4)", () => {
  it("tous les modules exposent la même fonction que src/lib/format.ts", () => {
    for (const autre of [dateFrAbsencesMessages, dateFrAbsencesEcrans, dateFrEntretiens, dateFrRecrutement, dateFrImport]) {
      expect(autre).toBe(dateFr);
    }
  });

  it("date pure AAAA-MM-JJ : JJ/MM/AAAA", () => {
    expect(dateFr("2026-11-23")).toBe("23/11/2026");
  });

  it("horodatage : seule la date est gardée, sans fuseau ni heure", () => {
    expect(dateFr("2026-11-23T09:30:00Z")).toBe("23/11/2026");
  });

  it("valeur absente (null, undefined, chaîne vide) : chaîne vide, pas d'exception", () => {
    expect(dateFr(null)).toBe("");
    expect(dateFr(undefined)).toBe("");
    expect(dateFr("")).toBe("");
  });
});

describe("dateFr : plus aucune définition locale", () => {
  it("les trois anciennes définitions locales ont disparu", () => {
    const fichiers = [
      "src/app/(app)/administration/import/rapports/[id]/AnomaliesClient.tsx",
      "src/lib/recrutement/smic.ts",
      "src/lib/libelles-people-insights.ts",
    ];
    for (const f of fichiers) {
      expect(readFileSync(f, "utf8")).not.toMatch(/const dateFr\s*=/);
    }
  });
});

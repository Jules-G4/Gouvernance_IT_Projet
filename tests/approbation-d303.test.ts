// D-303 : approbation de l'offre (RG-REC-131 à 133)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ecartMediane, envoiOffrePermis, mediane, peutDecider } from "@/lib/recrutement/approbation-regles";

describe("RG-REC-132 contrôles", () => {
  it("médiane seulement à partir de 3 salaires", () => {
    expect(mediane([2000, 3000])).toBeNull();
    expect(mediane([3000, 2000, 2500])).toBe(2500);
    expect(mediane([2000, 2400, 2600, 3000])).toBe(2500);
  });
  it("écart en % à la médiane", () => {
    expect(ecartMediane(2750, 2500)).toBe(10);
    expect(ecartMediane(2750, null)).toBeNull();
  });
});

describe("RG-REC-131 décision et envoi", () => {
  it("« Offre envoyée » seulement si approuvée", () => {
    expect(envoiOffrePermis("approuvee")).toBe(true);
    for (const s of ["en_attente", "refusee", null] as const) expect(envoiOffrePermis(s)).toBe(false);
  });
  it("décide le manager de l'offre ; le RH seulement en secours", () => {
    expect(peutDecider({ moi: 7, estRh: false, managerOffre: 7, managerAbsent: false })).toBe(true);
    expect(peutDecider({ moi: 1, estRh: true, managerOffre: 7, managerAbsent: false })).toBe(false);
    expect(peutDecider({ moi: 1, estRh: true, managerOffre: 7, managerAbsent: true })).toBe(true);
    expect(peutDecider({ moi: 1, estRh: true, managerOffre: null, managerAbsent: false })).toBe(true);
    expect(peutDecider({ moi: 8, estRh: false, managerOffre: 7, managerAbsent: true })).toBe(false);
  });
});

describe("RG-REC-133 et droits", () => {
  const sql = readFileSync("supabase/migrations/20261205000031_approbation_offre.sql", "utf8");
  it("un nouveau salaire remet en attente ; journal sans salaire ni motif", () => {
    expect(sql).toContain("statut = 'en_attente'");
    expect(sql).toMatch(/rec_journaliser\('approbation_demandee', p_auteur, p_libelle, c\.offre_id, c\.id\)/);
  });
  it("D-420 : l'approbation de salaire n'est plus exigée avant « Offre envoyée » (fonctionnalité retirée de l'écran)", () => {
    expect(readFileSync("src/lib/recrutement/candidats.ts", "utf8")).not.toContain("REC_APPROBATION_REQUISE");
  });
});

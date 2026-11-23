import { describe, expect, it } from "vitest";
import { plageChoisie } from "@/lib/absences/prefill";
import { messageAjoutVivier } from "@/lib/recrutement/vivier-regles";
import { messageRefusCorrection } from "@/lib/import/corrections";
import { COR } from "@/lib/libelles";

// D-124, sécurisation avant migration de dateFr : cas problématiques des sites 14, 41 et 60 du recensement.

describe("site 14 : lien « Poser ces congés » sans date de fin choisie", () => {
  it("sans fin, la plage se réduit au jour choisi (jamais une fin vide)", () => {
    expect(plageChoisie("2026-12-21", "")).toEqual({ debut: "2026-12-21", fin: "2026-12-21" });
  });
  it("avec une fin, la plage garde la fin choisie", () => {
    expect(plageChoisie("2026-12-21", "2026-12-23")).toEqual({ debut: "2026-12-21", fin: "2026-12-23" });
  });
});

describe("site 41 : message après ajout au vivier sans date de fin renvoyée", () => {
  const sansDate = "Ada Lovelace est dans le vivier. Sa candidature d'origine n'a pas changé.";
  it("date absente (undefined) : pas d'exception, pas de « undefined » dans le message", () => {
    const m = messageAjoutVivier("Ada", "Lovelace", undefined);
    expect(m).toBe(sansDate);
    expect(m).not.toContain("undefined");
  });
  it("date vide (null) : même message, sans date", () => {
    expect(messageAjoutVivier("Ada", "Lovelace", null)).toBe(sansDate);
  });
  it("date présente : la date de fin est affichée au format JJ/MM/AAAA", () => {
    expect(messageAjoutVivier("Ada", "Lovelace", "2028-11-23")).toBe(
      "Ada Lovelace est dans le vivier jusqu'au 23/11/2028. Sa candidature d'origine n'a pas changé.",
    );
  });
});

describe("site 60 : refus de correction M-IMP-35 sans date de fin", () => {
  it("date de fin vide : message générique, jamais « undefined/undefined »", () => {
    const m = messageRefusCorrection("M-IMP-35", "date_fin_contrat", { date_embauche: "2026-12-01", date_fin_contrat: null });
    expect(m).toBe(COR.titreRefus);
    expect(m).not.toContain("undefined");
  });
  it("date de fin présente : message « fin avant embauche » avec les deux dates", () => {
    expect(messageRefusCorrection("M-IMP-35", "date_fin_contrat", { date_embauche: "2026-12-01", date_fin_contrat: "2026-11-30" })).toBe(
      COR.finAvantEmbauche("30/11/2026", "01/12/2026"),
    );
  });
  it("les autres codes gardent leur message", () => {
    expect(messageRefusCorrection("M-IMP-22", "date_naissance", { date_embauche: "2026-12-01", date_fin_contrat: null })).toBe(COR.dateInvalide);
    expect(messageRefusCorrection(undefined, "id_manager", { date_embauche: "2026-12-01", date_fin_contrat: null })).toBe(COR.managerIndisponible);
  });
});

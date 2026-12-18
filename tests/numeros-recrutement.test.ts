/**
 * D-645 : numéros OFF-AAAA-NNNN / CAN-AAAA-NNNN — lecture, reconnaissance, recherche avec ou sans préfixe, zones de recherche des candidatures.
 */
import { describe, expect, it } from "vitest";
import { lireNumero, numeroCorrespond, numerosDuTexte, ressembleANumero } from "@/lib/recrutement/numeros";
import { correspond, lireMots, zonesCandidature } from "@/lib/recrutement/mots";

describe("numéros (D-645)", () => {
  it("lit un numéro complet sans tenir compte de la casse", () => {
    expect(lireNumero("où en est can-2026-0044 ?")).toEqual({ type: "CAN", numero: "CAN-2026-0044" });
    expect(lireNumero("OFF-2026-00012")).toEqual({ type: "OFF", numero: "OFF-2026-00012" });
    expect(lireNumero("candidature 12")).toBeNull();
  });
  it("trouve tous les numéros d'un texte", () => {
    expect(numerosDuTexte("OFF-2026-0001 et can-2025-0102")).toEqual(["OFF-2026-0001", "CAN-2025-0102"]);
  });
  it("reconnaît une saisie qui ressemble à un numéro", () => {
    for (const s of ["OFF-", "can-2026", "2026-0001", "OFF-2026-0001"]) expect(ressembleANumero(s)).toBe(true);
    for (const s of ["Dupont", "excel paie"]) expect(ressembleANumero(s)).toBe(false);
  });
  it("recherche complète, partielle, avec ou sans préfixe", () => {
    const n = "OFF-2026-0001";
    for (const s of ["off-2026-0001", "OFF-2026", "2026-0001", "0001", "OFF", "1"]) expect(numeroCorrespond(n, s)).toBe(true);
    for (const s of ["CAN-2026-0001", "0002", "2025-0001", ""]) expect(numeroCorrespond(n, s)).toBe(false);
    expect(numeroCorrespond(null, "0001")).toBe(false);
  });
  it("la recherche par mots (RG-FIL-02/03) retrouve une candidature par son numéro", () => {
    const zones = zonesCandidature({ numero: "CAN-2026-0007", nom: "Martin", prenom: "Léa", competences: ["Excel"] });
    for (const saisie of ["CAN-2026-0007", "can 2026 0007", "0007", "2026-0007"]) {
      const l = lireMots(saisie);
      expect(l.ok && correspond(l.mots, zones)).toBe(true);
    }
    const autre = lireMots("CAN-2026-0008");
    expect(autre.ok && correspond(autre.mots, zones)).toBe(false);
  });
});

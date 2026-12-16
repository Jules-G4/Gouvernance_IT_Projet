// D-620 : indicateurs d'onboarding et d'offboarding de People analytics (RG-PA-PAR-01 à 10), seuil de 5 (RG-PA-RAP-01)
import { describe, expect, it } from "vitest";
import { compte, indicateursArrivees, indicateursDeparts, type LigneArrivee, type LigneDepart } from "@/lib/tableau-de-bord-rh/parcours-regles";

const arr = (o: Partial<LigneArrivee> = {}): LigneArrivee => ({ service: "Informatique", contrat: "CDI", arrivee: "2026-09-01", faites: 6, total: 6, derniereTache: "2026-09-11T10:00:00Z", reponses: [4, 3, 4, 3, 4], j60: true, j90: true, ...o });
const dep = (o: Partial<LigneDepart> = {}): LigneDepart => ({ service: "Informatique", motif: "Démission", dateDepart: "2026-10-31", statut: "termine", ouvertLe: "2026-10-01T09:00:00Z", anciennete: 4, obligatoiresFaites: 8, obligatoiresTotal: 8, courriel: true, ...o });

describe("compte (RG-PA-RAP-01)", () => {
  it("masque 1 à 4", () => { expect(compte(3)).toEqual({ petit: true }); expect(compte(0)).toEqual({ exact: 0 }); expect(compte(5)).toEqual({ exact: 5 }); });
});

describe("indicateursArrivees (RG-PA-PAR-01 à 05)", () => {
  const jour = "2026-12-16";
  it("calcule durée, complétion, suivi 30-60-90 et satisfaction avec 5 dossiers", () => {
    const i = indicateursArrivees(Array.from({ length: 5 }, () => arr()), "2026-01-01", jour);
    expect(i.nouveaux).toEqual({ exact: 5 });
    expect(i.completionPct).toBe(100);
    expect(i.dureeIntegrationJours).toBe(10);
    expect(i.questionnairePct).toBe(100);
    expect(i.j90Pct).toBe(100);
    expect(i.satisfaction).toBe(3.6);
  });
  it("n.d. sous 5 dossiers, et une arrivée à venir n'est pas une arrivée", () => {
    const i = indicateursArrivees([arr(), arr(), arr({ arrivee: "2027-01-05" })], "2026-01-01", jour);
    expect(i.nouveaux).toEqual({ petit: true });
    expect(i.aVenir).toEqual({ petit: true });
    expect(i.completionPct).toBeNull();
    expect(i.parService.lignes).toHaveLength(0);
  });
  it("n'attend pas le bilan à 90 jours d'une arrivée récente", () => {
    const i = indicateursArrivees(Array.from({ length: 5 }, () => arr({ arrivee: "2026-12-01", j60: false, j90: false, reponses: null })), "2026-01-01", jour);
    expect(i.j90Pct).toBeNull();
    expect(i.enCours).toEqual({ exact: 5 });
  });
});

describe("indicateursDeparts (RG-PA-PAR-06 à 10)", () => {
  const jour = "2026-12-16";
  it("calcule anticipation, ancienneté, dossiers complets et documents envoyés", () => {
    const i = indicateursDeparts([...Array.from({ length: 5 }, () => dep()), dep({ obligatoiresFaites: 3, courriel: false })], "2026-01-01", jour);
    expect(i.departs).toEqual({ exact: 6 });
    expect(i.anciennetePartantsAns).toBe(4);
    expect(i.anticipationJours).toBe(30);
    expect(i.dossiersCompletsPct).toBe(83.3);
    expect(i.documentsEnvoyesPct).toBe(83.3);
    expect(i.parMotif.lignes[0].libelle).toBe("Démission");
  });
  it("n.d. sous 5 départs et motifs rares non isolés", () => {
    const i = indicateursDeparts([dep(), dep({ motif: "Retraite" })], "2026-01-01", jour);
    expect(i.departs).toEqual({ petit: true });
    expect(i.anticipationJours).toBeNull();
    expect(i.parMotif.lignes).toHaveLength(0);
  });
  it("ignore les départs hors période", () => {
    expect(indicateursDeparts([dep({ dateDepart: "2025-01-01" })], "2026-01-01", jour).departs).toEqual({ exact: 0 });
  });
});

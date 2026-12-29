/**
 * Règles pures du temps de travail : RG-GTA-203 (régime par défaut), 204 (RTT au-delà de 35 h), 205 (repos du forfait), 206 (alertes), 207 (saisie).
 */
import { describe, expect, it } from "vitest";
import {
  alertesTempsTravail, controlerSaisieTempsTravail, heuresDesPlages, PLAGES_STANDARD, proratiseAnnee, regimeParDefaut, reposTheoriquesForfait, rttACrediter, rttAnnuels,
} from "@/lib/temps-travail/regles";

describe("RG-GTA-203 : régime par défaut", () => {
  it("les plages standard font 35 h", () => expect(heuresDesPlages(PLAGES_STANDARD)).toBe(35));
  it("un Cadre est au forfait jours", () => expect(regimeParDefaut("Cadre", 1).regime).toBe("forfait_jours"));
  it("un Employé est au régime horaire, 35 h et plages standard", () => {
    const r = regimeParDefaut("Employé N3", 1);
    expect(r).toMatchObject({ regime: "horaire", heuresHebdo: 35 });
    expect(r.plages).toEqual(PLAGES_STANDARD);
  });
  it("un TAM à 80 % : 28 h, plages à saisir", () => expect(regimeParDefaut("TAM N2", 0.8)).toMatchObject({ regime: "horaire", heuresHebdo: 28, plages: null }));
});

describe("RG-GTA-204 : RTT au-delà de 35 h (option B)", () => {
  it("aucune acquisition à 35 h", () => { expect(rttAnnuels(35)).toBe(0); expect(rttACrediter(35, "2027-01-01", 0)).toBe(0); });
  it("39 h : 24 jours par an", () => expect(rttAnnuels(39)).toBe(24));
  it("crédit complet au 01/01/2027", () => expect(rttACrediter(39, "2027-01-01", 0)).toBe(24));
  it("crédit proratisé au 01/07/2027", () => {
    expect(proratiseAnnee("2027-07-01")).toBeCloseTo(184 / 365, 5);
    expect(rttACrediter(39, "2027-07-01", 0)).toBe(12);
  });
  it("jamais de double crédit la même année", () => expect(rttACrediter(39, "2027-01-01", 24)).toBe(0));
  it("complément si la durée augmente", () => expect(rttACrediter(39, "2027-01-01", 12)).toBe(12));
});

describe("RG-GTA-205 : repos théoriques du forfait jours (indicatif)", () => {
  it("2027, forfait de 218 jours", () => {
    // 365 − 104 week-ends − 25 CP − fériés ouvrés (voir JOURS_FERIES) − 218
    const r = reposTheoriquesForfait(2027, 218);
    expect(r).toBeGreaterThanOrEqual(0);
    expect(r).toBeLessThan(15);
  });
  it("jamais négatif", () => expect(reposTheoriquesForfait(2027, 366)).toBe(0));
});

describe("RG-GTA-206 : alertes RH", () => {
  const forfait = { regime: "forfait_jours" as const, heuresHebdo: null, plages: null, joursForfait: null, accordCollectif: false, conventionIndividuelle: false, parDefaut: true };
  it("forfait jours sans jours, sans accord ni convention", () => {
    const a = alertesTempsTravail({ regime: forfait, niveauClassification: "Cadre", soldeRttFichier: 3, taux: 1 });
    expect(a).toHaveLength(2);
  });
  it("forfait jours complet : aucune alerte", () => {
    expect(alertesTempsTravail({ regime: { ...forfait, joursForfait: 218, accordCollectif: true, conventionIndividuelle: true }, niveauClassification: "Cadre", soldeRttFichier: 3, taux: 1 })).toEqual([]);
  });
  it("horaire à 35 h avec un solde RTT dans le fichier : signalé sans bloquer", () => {
    const a = alertesTempsTravail({ regime: { ...forfait, regime: "horaire", heuresHebdo: 35, plages: PLAGES_STANDARD }, niveauClassification: "Employé N3", soldeRttFichier: 4, taux: 1 });
    expect(a).toHaveLength(1);
    expect(a[0]).toContain("4 j");
  });
});

describe("RG-GTA-207 : contrôle de la saisie", () => {
  const base = { regime: "horaire", dateEffet: "2027-01-04", heuresHebdo: "35", plages: PLAGES_STANDARD, cycle: "", joursForfait: "", accordCollectif: false, conventionIndividuelle: false };
  it("saisie horaire valide", () => expect(controlerSaisieTempsTravail(base).ok).toBe(true));
  it("plages et durée incohérentes", () => expect(controlerSaisieTempsTravail({ ...base, heuresHebdo: "39" })).toMatchObject({ ok: false }));
  it("fin avant le début", () => expect(controlerSaisieTempsTravail({ ...base, plages: { "1": [["12:00", "09:00"]] } })).toMatchObject({ ok: false }));
  it("forfait jours : entier de 1 à 366", () => {
    expect(controlerSaisieTempsTravail({ ...base, regime: "forfait_jours", joursForfait: "218" })).toMatchObject({ ok: true, joursForfait: 218 });
    expect(controlerSaisieTempsTravail({ ...base, regime: "forfait_jours", joursForfait: "0" })).toMatchObject({ ok: false });
  });
  it("régime inconnu et date invalide refusés", () => {
    expect(controlerSaisieTempsTravail({ ...base, regime: "autre" }).ok).toBe(false);
    expect(controlerSaisieTempsTravail({ ...base, dateEffet: "2027-02-30" }).ok).toBe(false);
  });
});

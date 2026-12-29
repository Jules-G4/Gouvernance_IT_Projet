/**
 * Services du bloc « Temps de travail » avec un dépôt simulé : droits (RG-GTA-203, 207), crédit de RTT au-delà de 35 h sans double crédit (RG-GTA-204),
 * alertes réservées au RH (RG-GTA-206), aucun effet rétroactif, jamais pour soi-même.
 */
import { describe, expect, it } from "vitest";
import { enregistrerTempsTravail, lireTempsTravail, type ContexteTT, type DepotTT, type LigneTT } from "@/lib/temps-travail/services";
import { PLAGES_STANDARD } from "@/lib/temps-travail/regles";

function ctx(profil: string, vue: "rh" | "manager" | "collaborateur", id = 1000, historique: LigneTT[] = []): { c: ContexteTT; ecrits: unknown[] } {
  const ecrits: unknown[] = [];
  const depot: DepotTT = {
    async personne(i) { return i === 1001 ? { id: 1001, niveauClassification: "Employé N3", taux: 1, soldeRtt: 4, actif: true } : i === 1002 ? { id: 1002, niveauClassification: "Cadre", taux: 1, soldeRtt: 3, actif: true } : null; },
    async historique() { return historique; },
    async enregistrer(a) { ecrits.push(a); return { ok: true, rttCredites: a.rttCredit }; },
  };
  return { c: { moi: { id, profil, prenom: "A", nom: "B" }, vue, dateRef: "2027-01-04", depot }, ecrits };
}
const horaire39 = { regime: "horaire", dateEffet: "2027-01-04", heuresHebdo: "39", plages: null, cycle: "", joursForfait: "", accordCollectif: false, conventionIndividuelle: false };

describe("RG-GTA-203 : lecture", () => {
  it("un Employé sans régime enregistré : horaire 35 h par défaut ; alertes et historique pour le RH", async () => {
    const b = await lireTempsTravail(ctx("RH_ADMIN", "rh").c, 1001, true);
    expect(b?.vigueur).toMatchObject({ regime: "horaire", heuresHebdo: 35, parDefaut: true });
    expect(b?.peutModifier).toBe(true);
    expect(b?.alertes.some((a) => a.includes("4 j"))).toBe(true);
  });
  it("un Cadre : forfait jours par défaut", async () => expect((await lireTempsTravail(ctx("RH_ADMIN", "rh").c, 1002, true))?.vigueur.regime).toBe("forfait_jours"));
  it("un collaborateur lit sa fiche sans alertes ni droit de modifier", async () => {
    const b = await lireTempsTravail(ctx("COLLABORATEUR", "collaborateur", 1001).c, 1001, true);
    expect(b?.alertes).toEqual([]);
    expect(b?.peutModifier).toBe(false);
  });
  it("sans périmètre vérifié, un collaborateur ne lit pas la fiche d'un autre", async () => expect(await lireTempsTravail(ctx("COLLABORATEUR", "collaborateur", 1001).c, 1002, false)).toBeNull());
});

describe("RG-GTA-204 et 207 : écriture", () => {
  it("39 h au 04/01/2027 : 24 j de RTT crédités", async () => {
    const { c, ecrits } = ctx("RH_ADMIN", "rh");
    expect(await enregistrerTempsTravail(c, 1001, horaire39)).toEqual({ statut: "ok", rttCredites: 24 });
    expect(ecrits).toHaveLength(1);
  });
  it("un second enregistrement la même année ne recrédite pas", async () => {
    const h: LigneTT = { id: "x", regime: "horaire", dateEffet: "2027-01-04", heuresHebdo: 39, plages: null, cycle: null, joursForfait: null, accordCollectif: false, conventionIndividuelle: false, rttCredites: 24, auteurLibelle: "RH", creeLe: "2027-01-04T08:00:00Z" };
    const { c } = ctx("RH_ADMIN", "rh", 1000, [h]);
    expect(await enregistrerTempsTravail(c, 1001, horaire39)).toEqual({ statut: "ok", rttCredites: 0 });
  });
  it("à 35 h : aucun RTT", async () => expect(await enregistrerTempsTravail(ctx("RH_ADMIN", "rh").c, 1001, { ...horaire39, heuresHebdo: "35", plages: PLAGES_STANDARD })).toEqual({ statut: "ok", rttCredites: 0 }));
  it("forfait jours : aucun crédit", async () => expect(await enregistrerTempsTravail(ctx("RH_ADMIN", "rh").c, 1002, { ...horaire39, regime: "forfait_jours", joursForfait: "218" })).toEqual({ statut: "ok", rttCredites: 0 }));
  it("date dans le passé : refusée (aucun effet rétroactif)", async () => expect(await enregistrerTempsTravail(ctx("RH_ADMIN", "rh").c, 1001, { ...horaire39, dateEffet: "2027-01-01" })).toMatchObject({ statut: "echec" }));
  it("un manager, un collaborateur, ou le RH en vue manager : refus neutre", async () => {
    for (const [p, v] of [["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "manager"]] as const) {
      expect(await enregistrerTempsTravail(ctx(p, v).c, 1001, horaire39)).toEqual({ statut: "refuse" });
    }
  });
  it("jamais pour soi-même, ni pour une personne inconnue", async () => {
    expect(await enregistrerTempsTravail(ctx("RH_ADMIN", "rh", 1001).c, 1001, horaire39)).toEqual({ statut: "refuse" });
    expect(await enregistrerTempsTravail(ctx("RH_ADMIN", "rh").c, 9999, horaire39)).toEqual({ statut: "refuse" });
  });
});

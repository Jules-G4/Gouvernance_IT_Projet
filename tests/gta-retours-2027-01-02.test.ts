/**
 * Retours de Marie-Lou du 02/01/2027 : RG-GTA-248 (libellés), RG-GTA-254 (temps relatif), RG-GTA-260 (notifications de feuille), RG-GTA-261 (manager non vidé au réimport).
 */
import { describe, expect, test } from "vitest";
import { ECRAN } from "@/lib/absences/ecrans";
import { ilYA } from "@/components/temps-absences/FileATraiterClient";
import { lignesFeuilles } from "@/lib/temps-travail/notifications-feuille";
import { fusionnerAvecExistant } from "@/lib/import/moteur";

describe("RG-GTA-248 : un seul « j »", () => {
  test("CP réservé : « 1 j réservé sur 8 j. »", () => {
    const t = ECRAN.reserveCp("1", "8");
    expect(t).not.toMatch(/j j/);
    expect(t).toContain("1 j réservé sur 8 j.");
  });
});

describe("RG-GTA-254 : temps relatif", () => {
  const maintenant = Date.parse("2027-01-02T12:00:00Z");
  test.each([
    ["2027-01-02T11:59:50Z", "à l'instant"], ["2027-01-02T11:30:00Z", "il y a 30 min"], ["2027-01-02T10:00:00Z", "il y a 2 h"], ["2026-12-30T12:00:00Z", "il y a 3 j"],
  ])("%s → %s", (iso, attendu) => expect(ilYA(iso, maintenant)).toBe(attendu));
  test("avant le montage : rien (pas d'écart serveur/navigateur)", () => expect(ilYA("2027-01-02T10:00:00Z", null)).toBe(""));
});

describe("RG-GTA-260 : notifications de feuille", () => {
  test("validée récemment → information ; à corriger → action ; validée il y a 20 jours → rien", () => {
    const l = lignesFeuilles([
      { id: "a", semaine: "2026-12-28", statut: "validee", decideLe: "2027-01-01T09:00:00Z", motif: null },
      { id: "b", semaine: "2026-12-21", statut: "a_corriger", decideLe: null, motif: "Une absence validée modifie ta semaine" },
      { id: "c", semaine: "2026-12-07", statut: "validee", decideLe: "2026-12-12T09:00:00Z", motif: null },
    ], "2027-01-02");
    expect(l.map((x) => x.id)).toEqual(["feuille-validee-a", "feuille-corriger-b"]);
    expect(l[0].information).toBe(true);
    expect(l[1].texte).toContain("à renvoyer");
  });
});

describe("RG-GTA-261 : réimport", () => {
  test("id_manager vide dans le fichier : le manager enregistré est gardé, sans changement annoncé", () => {
    const avant = { id_collaborateur: 1001, id_manager: 1002, solde_cp: 5, solde_rtt: 2 } as never;
    const nouveau = { ...(avant as object), id_manager: null } as never;
    const r = fusionnerAvecExistant(nouveau, avant);
    expect(r.apres.id_manager).toBe(1002);
    expect(r.champs).not.toContain("id_manager");
  });
  test("id_manager renseigné : il s'applique", () => {
    const avant = { id_collaborateur: 1001, id_manager: 1002, solde_cp: 5, solde_rtt: 2 } as never;
    const r = fusionnerAvecExistant({ ...(avant as object), id_manager: 1006 } as never, avant);
    expect(r.apres.id_manager).toBe(1006);
    expect(r.champs).toContain("id_manager");
  });
});

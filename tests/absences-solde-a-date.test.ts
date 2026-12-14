// RG-GTA-182 : solde à une date
import { describe, expect, it } from "vitest";
import { dateParDefaut, soldeALaDate, type DemandeEnAttente } from "@/lib/absences/solde-a-date";

const cp = (debut: string, fin: string): DemandeEnAttente => ({ type: "CP", debut, fin, debutApresMidi: false, finAMidi: false }) as DemandeEnAttente;

describe("RG-GTA-182 solde à une date", () => {
  it("date par défaut : 31/12 de l'année en cours", () => expect(dateParDefaut("2026-12-14" as never)).toBe("2026-12-31"));
  it("1004 : CP 13,4 j, 3 jours ouvrés en attente du 14 au 16/12 : 10,4 j case cochée, 13,4 j décochée", () => {
    const e = [cp("2026-12-14", "2026-12-16")];
    expect(soldeALaDate(13.4, "CP", e, "2026-12-31" as never, true)).toBe(10.4);
    expect(soldeALaDate(13.4, "CP", e, "2026-12-31" as never, false)).toBe(13.4);
  });
  it("demande à cheval : seuls les jours jusqu'à la date comptent", () => {
    expect(soldeALaDate(13.4, "CP", [cp("2026-12-14", "2026-12-16")], "2026-12-15" as never, true)).toBe(11.4);
  });
  it("demande après la date ou d'un autre type : ignorée", () => {
    expect(soldeALaDate(13.4, "CP", [cp("2027-01-04", "2027-01-05")], "2026-12-31" as never, true)).toBe(13.4);
    expect(soldeALaDate(2, "RTT", [cp("2026-12-14", "2026-12-16")], "2026-12-31" as never, true)).toBe(2);
  });
});

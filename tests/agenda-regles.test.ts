// RG-CAL-01..04 (agenda commun, lot 1, D-492) : calculs purs.
import { describe, expect, it } from "vitest";
import { evenementsDuJour, lireDate, lireModules, lireVue, lienAgenda, lundiDe, MODULES, navigation, periode, type EvenementAgenda } from "@/lib/agenda/regles";

describe("agenda commun : règles pures", () => {
  it("RG-CAL-01 : la grille du mois commence un lundi et finit un dimanche", () => {
    const p = periode("mois", "2026-12-15");
    expect(p.du).toBe("2026-11-30");
    expect(p.au).toBe("2027-01-03");
    expect(p.jours).toHaveLength(35);
  });
  it("RG-CAL-01 : la semaine va du lundi au dimanche", () => {
    expect(lundiDe("2026-12-20")).toBe("2026-12-14");
    expect(periode("semaine", "2026-12-15").jours).toHaveLength(7);
  });
  it("RG-CAL-02 : paramètres inconnus ou hors bornes ramenés à une valeur sûre", () => {
    expect(lireVue("x")).toBe("mois");
    expect(lireDate("2030-01-01", "2026-12-15")).toBe("2026-12-15");
    expect(lireDate("n'importe quoi", "2026-12-15")).toBe("2026-12-15");
    expect(lireModules("absences,piratage")).toEqual(["absences"]);
    expect(lireModules("rien")).toEqual([...MODULES]);
    expect(lireModules("recrutement,absences")).toEqual(["absences", "recrutement"]);
  });
  it("RG-CAL-02 : navigation bornée à 2026-2027", () => {
    expect(navigation("mois", "2026-01-10").precedent).toBeNull();
    expect(navigation("mois", "2027-12-10").suivant).toBeNull();
    expect(navigation("mois", "2026-12-15").suivant).toBe("2027-01-01");
  });
  it("RG-CAL-03 : événements d'un jour, triés par heure, période multi-jours incluse", () => {
    const e = (id: string, debut: string, fin: string, heure?: string): EvenementAgenda => ({ id, module: "absences", titre: id, debut, fin, heure });
    const l = evenementsDuJour([e("b", "2026-12-15", "2026-12-15", "14:00"), e("a", "2026-12-14", "2026-12-16", "09:00"), e("c", "2026-12-20", "2026-12-20")], "2026-12-15");
    expect(l.map((x) => x.id)).toEqual(["a", "b"]);
  });
  it("RG-CAL-04 : l'adresse garde les filtres", () => {
    expect(lienAgenda("mois", "2026-12-15", MODULES)).toBe("/calendrier?vue=mois&date=2026-12-15");
    expect(lienAgenda("semaine", "2026-12-15", ["entretiens"])).toContain("modules=entretiens");
  });
});

describe("D-493 : absences des autres seulement sur « Mon équipe »", () => {
  it("l'adresse porte equipe=1 seulement quand demandé", () => {
    expect(lienAgenda("mois", "2026-12-15", MODULES)).not.toContain("equipe");
    expect(lienAgenda("mois", "2026-12-15", MODULES, true)).toContain("equipe=1");
  });
});

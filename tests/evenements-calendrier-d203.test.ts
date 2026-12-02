// D-203 : chevauchement d'un créneau proposé avec l'agenda (avertissement, jamais un blocage)
import { describe, expect, it } from "vitest";
import { DUREES_EVENEMENT, chevauche } from "@/lib/recrutement/evenements-calendrier-regles";

describe("D-203 : agenda du jour et créneau proposé", () => {
  const reunion = { heure: "10:00", dureeMinutes: 60 };
  it("un créneau qui empiète sur une réunion est signalé", () => {
    expect(chevauche("09:30", 45, reunion)).toBe(true);
    expect(chevauche("10:30", 30, reunion)).toBe(true);
    expect(chevauche("10:00", 60, reunion)).toBe(true);
  });
  it("un créneau qui se touche sans se recouvrir est libre", () => {
    expect(chevauche("09:00", 60, reunion)).toBe(false);
    expect(chevauche("11:00", 45, reunion)).toBe(false);
    expect(chevauche("14:00", 45, reunion)).toBe(false);
  });
  it("durées proposées : de 15 minutes à 8 heures", () => {
    expect(DUREES_EVENEMENT[0]).toBe(15);
    expect(DUREES_EVENEMENT[DUREES_EVENEMENT.length - 1]).toBe(480);
  });
});

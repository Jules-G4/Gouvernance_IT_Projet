// RG-CAL-06 (D-721) : heure tapée à la main
import { describe, expect, it } from "vitest";
import { lireHeure, QUARTS } from "@/lib/agenda/heure";

describe("RG-CAL-06 : saisie d'une heure", () => {
  it("accepte les écritures courantes", () => {
    for (const [t, h] of [["9h", "09:00"], ["10H", "10:00"], ["9 h 30", "09:30"], ["9h15", "09:15"], ["930", "09:30"], ["14", "14:00"], ["09:45", "09:45"]]) expect(lireHeure(t)).toBe(h);
  });
  it("refuse hors quart d'heure et ce qui n'est pas une heure", () => {
    for (const t of ["", "h", "9h10", "25h", "midi", "9:5"]) expect(lireHeure(t)).toBeNull();
    expect(QUARTS).toHaveLength(96);
  });
});

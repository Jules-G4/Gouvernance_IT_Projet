/** RG-GTA-243 : champ d'heure 24 h, indépendant de la langue du navigateur. */
import { describe, expect, it } from "vitest";
import { normaliserHeure } from "@/components/ui/ChampHeure24";

describe("RG-GTA-243 : normaliserHeure", () => {
  it("complète et valide", () => {
    expect(normaliserHeure("9")).toBe("09:00");
    expect(normaliserHeure("930")).toBe("09:30");
    expect(normaliserHeure("9:5")).toBe("09:05");
    expect(normaliserHeure("17h30")).toBe("17:30");
    expect(normaliserHeure("14:00")).toBe("14:00");
  });
  it("refuse les heures impossibles et le format AM/PM", () => {
    expect(normaliserHeure("24:00")).toBeNull();
    expect(normaliserHeure("12:60")).toBeNull();
    expect(normaliserHeure("09:00 AM")).toBeNull();
    expect(normaliserHeure("abc")).toBeNull();
  });
});

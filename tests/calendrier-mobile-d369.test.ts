// D-369 : calendrier en vue Jour par défaut sur mobile
import { describe, expect, it } from "vitest";
import { basculerEnJour } from "@/components/recrutement/VueJourSurMobile";
describe("D-369", () => {
  it("mobile sans vue explicite : Jour", () => { expect(basculerEnJour(390, null)).toBe(true); });
  it("choix explicite jamais écrasé", () => { expect(basculerEnJour(390, "semaine")).toBe(false); });
  it("tablette et ordinateur inchangés", () => { expect(basculerEnJour(768, null)).toBe(false); expect(basculerEnJour(1440, null)).toBe(false); });
});

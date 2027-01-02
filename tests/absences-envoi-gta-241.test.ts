/** RG-GTA-241 : messages de réservation et de pluriel du solde. */
import { describe, expect, it } from "vitest";
import { ECRAN } from "@/lib/absences/ecrans";
import { M } from "@/lib/absences/messages";

describe("RG-GTA-241 : après l'envoi", () => {
  it("1 jour réservé, débité à la validation ; 2 jours réservés, débités", () => {
    expect(ECRAN.envoyeeReserve("1", false, "Congés payés", "7")).toBe("C'est envoyé. 1 jour réservé, débité à la validation. Il te reste 7 j de Congés payés disponibles.");
    expect(ECRAN.envoyeeReserve("2", true, "RTT", "0,5")).toContain("2 jours réservés, débités à la validation");
  });
  it("« réservé » s'accorde", () => {
    expect(ECRAN.reserveCp("1", "8")).toBe("CP : 1 j réservé sur 8 j.");
    expect(ECRAN.reserveCp("2", "10")).toBe("CP : 2 j réservés sur 10 j.");
  });
  it("RG-GTA-246 : la validation nomme la personne, sans deviner son genre", () => {
    expect(M.valide("Sophie", "CP", 6)).toContain("Sophie le verra dans ses rappels");
    expect(M.valide("Sophie", "CP", 6)).not.toMatch(/\bIl le verra\b/);
  });
});

// RG-CAL-03, D-708 : le calendrier commun ne reprend jamais le type de l'absence d'une autre personne.
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/absences/services", () => ({
  agenda: async () => ({ statut: "ok", creneaux: [
    { idCollaborateur: 1002, prenom: "Adrien", nom: "FRANCOIS", debut: "2026-12-01", fin: "2026-12-02", libelle: "Congés payés" },
    { idCollaborateur: 1004, prenom: "Christophe", nom: "FONTAINE", debut: "2026-12-01", fin: "2026-12-02", libelle: "Maladie" },
  ] }),
}));
vi.mock("@/lib/entretiens/contexte", () => ({}));
vi.mock("@/lib/entretiens/entretien", () => ({}));
vi.mock("@/lib/recrutement/contexte", () => ({}));
vi.mock("@/lib/recrutement/arrivees-manager", () => ({}));
vi.mock("@/lib/recrutement/onboarding", () => ({}));
vi.mock("@/lib/recrutement/evenements-calendrier", () => ({}));
vi.mock("@/lib/recrutement/entretiens", () => ({}));
vi.mock("@/lib/agenda/reunions", () => ({}));

const { FOURNISSEURS } = await import("@/lib/agenda/registre");

describe("RG-CAL-03 : absences dans le calendrier commun", () => {
  it("« Mon équipe » : « Absent(e) » pour autrui, le type pour moi seulement", async () => {
    const r = await FOURNISSEURS.absences({ moi: { id: 1002 } } as never, "2026-12-01", "2026-12-06", true);
    expect(r.map((e) => e.titre)).toEqual(["Moi : Congés payés", "Christophe FONTAINE : Absent(e)"]);
  });
});

// D-308 : relance des grilles d'entretien en retard (RG-REC-138)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { grilleEnRetard } from "@/lib/recrutement/grilles-en-retard";
import { ligneGrillesEnRetard } from "@/lib/accueil-faire-maintenant";

const m = new Date("2026-12-10T12:00:00Z");
const e = (debut: string, o: Partial<{ statut: string; grilleTerminee: boolean; dureeMinutes: number }> = {}) => ({ debut, dureeMinutes: 60, statut: "planifie", grilleTerminee: false, ...o });

describe("RG-REC-138", () => {
  it("plus de 48 h après la FIN de l'entretien", () => {
    expect(grilleEnRetard(e("2026-12-08T10:00:00Z"), m)).toBe(true); // fin 11 h le 08 : 49 h
    expect(grilleEnRetard(e("2026-12-08T11:30:00Z"), m)).toBe(false); // fin 12 h 30 : 47 h 30
  });
  it("grille terminée ou entretien annulé : pas de relance", () => {
    expect(grilleEnRetard(e("2026-12-01T10:00:00Z", { grilleTerminee: true }), m)).toBe(false);
    expect(grilleEnRetard(e("2026-12-01T10:00:00Z", { statut: "annule" }), m)).toBe(false);
  });
  it("ligne : un nombre, aucun nom", () => {
    expect(ligneGrillesEnRetard(0)).toBeNull();
    expect(ligneGrillesEnRetard(2)?.texte).toBe("2 grilles d'entretien à finaliser : l'entretien date de plus de 48 h.");
  });
  it("seulement les entretiens où je suis interlocuteur", () => {
    expect(readFileSync("src/lib/recrutement/grilles-en-retard.ts", "utf8")).toContain('.contains("interlocuteurs", [ctx.moi.id])');
  });
});

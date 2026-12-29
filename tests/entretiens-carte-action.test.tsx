// @vitest-environment node
/** C-15 (RG-ENT-63) : carte d'action de « Mes entretiens » : choix de l'entretien, phrase, date limite ; rien si tout est signé. */
import { describe, expect, it } from "vitest";
import { carteAction } from "@/lib/entretiens/carte-action";

const l = (id: string, statut: string, dateCloture: string, enRetard = false) => ({ id, campagne: `Campagne ${id}`, statut, dateCloture, enRetard, prochaineEtape: null });

describe("Carte d'action (RG-ENT-63)", () => {
  it("aucune carte si tout est signé ou annulé, ou s'il n'y a rien", () => {
    expect(carteAction([])).toBeNull();
    expect(carteAction([l("a", "signe", "2026-12-01"), l("b", "annule", "2026-12-01")])).toBeNull();
  });
  it("choisit l'entretien ouvert dont la clôture est la plus proche, avec sa date limite", () => {
    const c = carteAction([l("a", "signe", "2026-01-10"), l("b", "en_cours", "2027-03-01"), l("c", "brouillon", "2027-02-01", true)])!;
    expect(c.id).toBe("c");
    expect(c.dateLimite).toBe("2027-02-01");
    expect(c.enRetard).toBe(true);
    expect(c.bouton).toBe("Préparer mon entretien");
  });
  it("entretien soumis : invite à lire et à prendre connaissance", () => {
    const c = carteAction([l("a", "soumis", "2027-02-01")])!;
    expect(c.bouton).toBe("Lire mon entretien");
    expect(c.phrase).toContain("Vu et pris connaissance");
  });
});

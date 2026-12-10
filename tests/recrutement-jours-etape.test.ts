/** RG-REC-116 : ancienneté dans l'étape sur les cartes du Kanban (calculs purs). */
import { describe, expect, it } from "vitest";
import { entreeDansEtape, joursDansEtape, mentionEtape } from "@/lib/recrutement/regles";

describe("RG-REC-116 : jours dans l'étape", () => {
  it("jours calendaires entre l'entrée et la date de référence ; horodatage accepté", () => {
    expect(joursDansEtape("2026-11-27", "2026-12-05")).toBe(8);
    expect(joursDansEtape("2026-12-05T09:30:00+00:00", "2026-12-05")).toBe(0);
  });
  it("date future ou illisible : 0 j", () => {
    expect(joursDansEtape("2026-12-10", "2026-12-05")).toBe(0);
    expect(joursDansEtape("n'importe quoi", "2026-12-05")).toBe(0);
  });
  it("entrée = dernier événement arrivé dans l'étape actuelle ; un retour en arrière remet le compteur à la date du retour", () => {
    const ev = [
      { colonne_arrivee: "Nouveau", cree_le: "2026-11-01T10:00:00Z" },
      { colonne_arrivee: "Présélectionné", cree_le: "2026-11-10T10:00:00Z" },
      { colonne_arrivee: "Entretien planifié", cree_le: "2026-11-15T10:00:00Z" },
      { colonne_arrivee: "Présélectionné", cree_le: "2026-11-20T10:00:00Z" },
    ];
    expect(entreeDansEtape("Présélectionné", "2026-11-01", ev)).toBe("2026-11-20T10:00:00Z");
  });
  it("aucun historique : date de candidature", () => {
    expect(entreeDansEtape("Nouveau", "2026-11-01", [])).toBe("2026-11-01");
  });
  it("seuils indicatifs : Nouveau 7 j (8 j = attention), Entretien planifié 14 j (10 j = normal)", () => {
    expect(mentionEtape("Nouveau", 8)).toEqual({ texte: "8 j dans l'étape", attention: true });
    expect(mentionEtape("Nouveau", 7)).toEqual({ texte: "7 j dans l'étape", attention: false });
    expect(mentionEtape("Entretien planifié", 10)).toEqual({ texte: "10 j dans l'étape", attention: false });
    expect(mentionEtape("Offre envoyée", 9)?.attention).toBe(true);
  });
  it("étapes finales : aucune mention", () => {
    expect(mentionEtape("Refusé", 30)).toBeNull();
    expect(mentionEtape("Intégré", 30)).toBeNull();
  });
});

describe("D-390 jour de Paris", () => {
  it("entrée à 00 h 13 (Paris) le jour même = 0 jour, malgré la veille en UTC", () => {
    expect(joursDansEtape("2026-12-09T23:13:00Z", "2026-12-10")).toBe(0);
    expect(joursDansEtape("2026-12-09T09:00:00Z", "2026-12-10")).toBe(1);
  });
});

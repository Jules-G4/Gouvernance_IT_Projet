// D-683 (RG-ONB-PAR-10 à 13, RG-ONB-MGR-10) : parcours par famille de métier et propositions de tâches (règles pures, sans IA)
import { describe, expect, it } from "vitest";
import { familleDuPoste, modeleParCode, OBJECTIFS_90, propositionsDeTaches, SEMAINE_MANAGER } from "@/lib/recrutement/parcours-onboarding-regles";

describe("parcours par famille de métier", () => {
  it("RG-ONB-PAR-10 : famille déduite de l'intitulé, parcours général à défaut", () => {
    expect(familleDuPoste("Contrôleur de gestion", "COMPTA").famille).toBe("finance");
    expect(familleDuPoste("Chargée de formation", "FORMATION").famille).toBe("rh");
    expect(familleDuPoste("Data Analyst RH", "RH").famille).toBe("rh");
    expect(familleDuPoste("Chargé de recrutement").famille).toBe("rh");
    expect(familleDuPoste("Jardinier").famille).toBe("general");
  });
  it("RG-ONB-PAR-11 : trois propositions au plus, chacune avec un extrait et une échéance calculée", () => {
    const p = propositionsDeTaches({ intitule: "Contrôleur de gestion", service: "COMPTA", description: "Il participe à la clôture mensuelle. Il pilote le contrôle de gestion du service.", profil: null, arrivee: "2026-12-24", dejaAjoutees: [] });
    expect(p.propositions).toHaveLength(3);
    expect(p.propositions[0].extrait.length).toBeGreaterThan(0);
    expect(p.propositions.find((x) => x.code === "fin-outils")?.echeance).toBe("2026-12-23");
    expect(p.propositions.find((x) => x.code === "fin-cloture")?.echeance).toBe("2027-03-24");
  });
  it("RG-ONB-PAR-11 : une tâche déjà ajoutée n'est plus proposée ; sans fiche de poste, l'extrait est l'intitulé", () => {
    const p = propositionsDeTaches({ intitule: "Jardinier", service: "X", description: null, profil: null, arrivee: "2027-01-04", dejaAjoutees: ["gen-equipe"] });
    expect(p.propositions.map((x) => x.code)).not.toContain("gen-equipe");
    expect(p.propositions[0].extrait).toContain("Jardinier");
  });
  it("RG-ONB-PAR-12 : le code d'une proposition retrouve son modèle (le navigateur n'envoie que le code)", () => {
    expect(modeleParCode("fin-referent")?.responsable).toBe("Manager");
    expect(modeleParCode("inconnu")).toBeNull();
  });
  it("RG-ONB-MGR-10 : semaine 1 du manager et jalons 30/60/90", () => {
    expect(SEMAINE_MANAGER).toHaveLength(4);
    expect(OBJECTIFS_90.map((o) => o.jalon)).toEqual(["J+30", "J+60", "J+90"]);
  });
});

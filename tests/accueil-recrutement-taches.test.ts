/** « Mes tâches » : entretiens de recrutement et arrivées à préparer, en thème Recrutement, sans nom de personne (R5, R10). */
import { describe, expect, it } from "vitest";
import { ligneArriveesOnboarding, ligneCandidatures, ligneEntretiensRecrutement, themeDe } from "@/lib/accueil-faire-maintenant";

describe("entretiens de recrutement dans « Mes tâches »", () => {
  it("un nombre d'entretiens à venir donne une ligne, avec le calendrier pour lien", () => {
    const l = ligneEntretiensRecrutement(2, 4);
    expect(l).toMatchObject({ id: "entretiens-recrutement", nombre: 2, ordre: 4, lien: { href: "/recrutement/calendrier" } });
    expect(l?.texte).toBe("2 entretiens de recrutement sont prévus dans les 7 prochains jours.");
  });
  it("rien à voir : pas de ligne", () => {
    expect(ligneEntretiensRecrutement(0, 4)).toBeNull();
    expect(ligneEntretiensRecrutement(null, 4)).toBeNull();
  });
  it("le thème est Recrutement, pas une catégorie nouvelle", () => {
    expect(themeDe("/recrutement/calendrier")).toBe("Recrutement");
  });
  it("le texte ne contient aucun nom de personne (un nombre seulement)", () => {
    expect(ligneEntretiensRecrutement(1, 4)?.texte).toBe("1 entretien de recrutement est prévu dans les 7 prochains jours.");
  });
});

describe("arrivées à préparer (RH seulement)", () => {
  it("une arrivée dans les 14 jours avec tâche à cocher donne une ligne d'attention", () => {
    const l = ligneArriveesOnboarding(1, 6);
    expect(l).toMatchObject({ id: "arrivees-onboarding", attention: true, lien: { href: "/recrutement/onboarding" } });
    expect(l?.texte).toBe("1 arrivée est à préparer dans les 14 prochains jours.");
  });
  it("aucune arrivée à préparer : pas de ligne", () => {
    expect(ligneArriveesOnboarding(0, 6)).toBeNull();
  });
});

describe("lien « candidatures à traiter » (R6)", () => {
  it("une seule offre concernée : le lien ouvre cette offre", () => {
    const l = ligneCandidatures(3, 2, "00000000-0000-4000-8000-0000000f0001");
    expect(l?.lien.href).toBe("/recrutement/offres/00000000-0000-4000-8000-0000000f0001");
    expect(l?.lien.libelle).toBe("Voir les candidatures");
  });
  it("plusieurs offres concernées : le lien général reste le tableau", () => {
    expect(ligneCandidatures(3, 2, null)?.lien.href).toBe("/recrutement");
  });
});

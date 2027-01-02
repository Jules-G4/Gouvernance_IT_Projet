/**
 * 6e passe de recette du module C (D-722) : RG-ENT-101 (le manager est prévenu), RG-ENT-102 (textes d'avancement), RG-ENT-103 (réouverture).
 * Paire de recette : Christophe FONTAINE (personne évaluée) et Adrien FRANCOIS (évaluateur).
 */
import { describe, expect, it } from "vitest";
import { plateauEntretien } from "@/lib/entretiens/plateau";
import { lignesRappels, type LigneRappel } from "@/lib/entretiens/rappels";
import { carteAction } from "@/lib/entretiens/carte-action";
import { phraseEtapeParcours } from "@/lib/accueil-phrases";

const base = { role: "evaluateur" as const, annuel: true, dateEntretien: null, preparationFaite: false, vu: false, autre: "Christophe FONTAINE", aujourdhui: "2027-01-02" };

describe("RG-ENT-103 : reprendre la main garde les étapes faites", () => {
  it("Soumis : étapes 1 à 4 faites, étape 5 en cours", () => {
    const c = plateauEntretien({ ...base, statut: "soumis" });
    expect(c.map((x) => x.etat)).toEqual(["fait", "fait", "fait", "fait", "ici", "a_venir"]);
  });
  it("Après réouverture : étapes 1 à 3 faites, Rédaction en cours « À toi », sans date ni préparation enregistrées", () => {
    const c = plateauEntretien({ ...base, statut: "en_cours", repris: true });
    expect(c.map((x) => x.etat)).toEqual(["fait", "fait", "fait", "ici", "a_venir", "a_venir"]);
    expect(c[3].titre).toBe("Rédaction");
    expect(c[3].qui).toBe("À toi");
  });
  it("Sans réouverture, un entretien En cours sans date reste à l'étape 1", () => {
    expect(plateauEntretien({ ...base, statut: "en_cours" })[0].etat).toBe("ici");
  });
});

const ligne = (p: Partial<LigneRappel>): LigneRappel => ({ id: "e1", evalue: "Christophe FONTAINE", evaluateur: "Adrien FRANCOIS", statut: "en_cours", campagne: "Entretien annuel 2027", evaluateurEstMoi: true, annuel: true, ...p });

describe("RG-ENT-101 : le manager est prévenu des avancées", () => {
  const textes = (l: LigneRappel, jour = "2027-01-02") => lignesRappels([l], jour, true).map((x) => x.texte);
  it("créneau choisi le 20/01/2027 à 10 h 00 (au-delà de 7 jours) : une ligne, sans confirmation demandée", () => {
    expect(textes(ligne({ dateEntretien: "2027-01-20 10:00" }))).toContain("Christophe FONTAINE a choisi la date de votre entretien : 20/01 à 10 h 00.");
  });
  it("à 7 jours ou moins, le rappel d'entretien prend le relais (pas de doublon)", () => {
    const t = textes(ligne({ dateEntretien: "2027-01-20 10:00" }), "2027-01-13");
    expect(t.some((x) => x.startsWith("Christophe FONTAINE a choisi"))).toBe(false);
    expect(t.some((x) => x.startsWith("Entretien avec Christophe FONTAINE dans 7 jours"))).toBe(true);
  });
  it("préparation faite : une ligne sans contenu ; absente hors annuel ou une fois Soumis", () => {
    expect(textes(ligne({ preparationFaite: true }))).toContain("Christophe FONTAINE a préparé son entretien.");
    expect(textes(ligne({ preparationFaite: true, annuel: false }))).toEqual([]);
    expect(textes(ligne({ preparationFaite: true, statut: "soumis" })).some((x) => x.includes("préparé"))).toBe(false);
  });
  it("Vu et pris connaissance : ligne « à signer », qui disparaît à la signature", () => {
    expect(textes(ligne({ statut: "soumis", vu: true }))).toContain("Christophe FONTAINE a pris connaissance de son entretien : il est à signer.");
    expect(textes(ligne({ statut: "signe", vu: true }))).toEqual([]);
  });
  it("jamais pour l'évaluateur d'un autre entretien (vue RH) ni pour la personne évaluée", () => {
    expect(textes(ligne({ evaluateurEstMoi: false, statut: "soumis", vu: true }))).toEqual([]);
    expect(lignesRappels([ligne({ statut: "soumis", vu: true })], "2027-01-02", false).some((x) => x.id.startsWith("avance-"))).toBe(false);
  });
});

describe("RG-ENT-102 : textes d'avancement sur 6 étapes", () => {
  it("étape 5 sur 6 (Relecture) pour Christophe", () => {
    expect(phraseEtapeParcours(plateauEntretien({ ...base, role: "evalue", statut: "soumis" }), "soumis")).toBe("Ton entretien : étape 5 sur 6 (Relecture)");
  });
  it("après « Vu » : étape 6 sur 6 (Signature) ; entretien signé ou annulé : aucune phrase", () => {
    expect(phraseEtapeParcours(plateauEntretien({ ...base, role: "evalue", statut: "soumis", vu: true }), "soumis")).toBe("Ton entretien : étape 6 sur 6 (Signature)");
    expect(phraseEtapeParcours(plateauEntretien({ ...base, role: "evalue", statut: "signe", vu: true }), "signe")).toBeNull();
    expect(phraseEtapeParcours(plateauEntretien({ ...base, role: "evalue", statut: "annule" }), "annule")).toBeNull();
  });
  it("la carte ne redemande plus de lire après « Vu »", () => {
    const l = { id: "e1", campagne: "Entretien annuel 2027", statut: "soumis", enRetard: false, prochaineEtape: null };
    expect(carteAction([{ ...l, vu: false }])?.phrase).toContain("lis-le");
    expect(carteAction([{ ...l, vu: true }])?.phrase).toBe("Tu as pris connaissance de ton entretien : il est maintenant à signer par ton manager.");
  });
});

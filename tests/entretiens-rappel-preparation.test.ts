// @vitest-environment node
/** Rappel de préparation à J-3 (RG-ENT-92) : calcul pur. Aucun contenu d'entretien ; ne double pas le rappel des 7 jours. */
import { describe, expect, it } from "vitest";
import { lignesRappels, type LigneRappel } from "@/lib/entretiens/rappels";

const l = (o: Partial<LigneRappel>): LigneRappel => ({ id: "e1", evalue: "Roussel Jean", evaluateur: "Francois Adrien", statut: "en_cours", campagne: "Annuel 2026", annuel: true, preparationFaite: false, dateEntretien: "2027-01-05 10:00", ...o });

describe("RG-ENT-92", () => {
  it("1010, entretien le 05/01/2027, auto-évaluation vide : rappel le 02/01/2027 (J-3), pas le 01/01/2027", () => {
    const r = lignesRappels([l({})], "2027-01-02", false);
    expect(r).toHaveLength(1);                                   // la ligne de préparation remplace celle des 7 jours
    expect(r[0].texte).toBe("Ton entretien avec Francois Adrien a lieu le 05/01/2027 : prépare-le avant.");
    expect(r[0].lien).toEqual({ href: "/entretiens?onglet=mes&ouvrir=e1", libelle: "Préparer mon entretien" });
    const avant = lignesRappels([l({})], "2027-01-01", false);
    expect(avant).toHaveLength(1);
    expect(avant[0].texte).toContain("dans 4 jours");           // simple rappel des 7 jours
  });
  it("préparation déjà faite : ligne des 7 jours seulement", () => {
    const r = lignesRappels([l({ preparationFaite: true })], "2027-01-02", false);
    expect(r[0].texte).toContain("dans 3 jours");
  });
  it("créneau accepté à moins de 3 jours : rappel immédiat ; annuel faux, signé, passé : aucun rappel de préparation", () => {
    expect(lignesRappels([l({})], "2027-01-04", false)[0].texte).toContain("prépare-le avant");
    expect(lignesRappels([l({ annuel: false })], "2027-01-04", false)[0].texte).toContain("demain");
    expect(lignesRappels([l({ statut: "signe" })], "2027-01-04", false)).toEqual([]);
    expect(lignesRappels([l({})], "2027-01-06", false)).toEqual([]);
  });
  it("jamais en vue de gestion (son propre entretien n'y est pas affiché, RG-ENT-28)", () => {
    expect(lignesRappels([l({})], "2027-01-02", true)[0].texte).not.toContain("prépare-le");
  });
  it("RG-ENT-90 et 91 : réouverture et rappel de signature, textes fixes, seulement en vue Collaborateur, disparus quand le statut change", () => {
    const rappel = lignesRappels([l({ statut: "soumis", signal: "rappel_signature", dateEntretien: null })], "2026-12-29", false);
    expect(rappel[0].texte).toBe("Ton entretien t'attend : prends connaissance du formulaire pour le signer.");
    expect(lignesRappels([l({ statut: "signe", signal: "rappel_signature", dateEntretien: null })], "2026-12-29", false)).toEqual([]);
    const reprise = lignesRappels([l({ statut: "en_cours", signal: "reprise", dateEntretien: null })], "2026-12-29", false);
    expect(reprise[0].texte).toBe("Ton manager a rouvert ton entretien pour le corriger. Tu seras prévenu quand il sera de nouveau prêt.");
    expect(lignesRappels([l({ statut: "soumis", signal: "reprise", dateEntretien: null })], "2026-12-29", false)).toEqual([]);
    expect(lignesRappels([l({ statut: "soumis", signal: "rappel_signature", dateEntretien: null })], "2026-12-29", true)).toEqual([]);
    expect(JSON.stringify(rappel)).not.toMatch(/note|évaluation|potentiel/i);
  });
});

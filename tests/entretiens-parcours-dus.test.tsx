// RG-ENT-27 (E-06) : calcul du « dû », cas limites A3 à A6, écran.
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { parcoursDu } from "@/lib/entretiens/regles";
import ParcoursDus, { MESSAGE_AUCUN_PARCOURS_DU } from "@/components/entretiens/ParcoursDus";

const p = (dateEmbauche: string, typeContrat = "CDI", dateFin: string | null = null) => ({ dateEmbauche, dateFin, typeContrat });
const J = "2026-12-14";

describe("RG-ENT-27 : entretien de parcours dû", () => {
  it("1re année : pas d'alerte avant 9 mois, alerte ensuite, échéance à 12 mois (A3)", () => {
    expect(parcoursDu(p("2026-03-15"), null, J)).toBeNull(); // 8 mois et 29 jours
    expect(parcoursDu(p("2026-03-14"), null, J)).toEqual({ motif: "premiere_annee", echeance: "2027-03-14", enRetard: false });
    expect(parcoursDu(p("2025-11-01"), null, J)).toEqual({ motif: "premiere_annee", echeance: "2026-11-01", enRetard: true });
  });
  it("sans aucun parcours depuis l'embauche : dû et en retard dès la 2e année, « jamais fait » au-delà de 4 ans (A4)", () => {
    expect(parcoursDu(p("2023-06-01"), null, J)).toEqual({ motif: "premiere_annee", echeance: "2024-06-01", enRetard: true });
    expect(parcoursDu(p("2022-12-14"), null, J)).toEqual({ motif: "premiere_annee", echeance: "2023-12-14", enRetard: true }); // 4 ans pile : pas encore « jamais fait »
    expect(parcoursDu(p("2021-12-14"), null, J)).toEqual({ motif: "jamais_fait", echeance: "2025-12-14", enRetard: true });
  });
  it("dernier parcours signé : dû dès le lendemain des 4 ans, pas avant", () => {
    expect(parcoursDu(p("2015-01-01"), "2022-12-14", J)).toBeNull(); // échéance le jour même
    expect(parcoursDu(p("2015-01-01"), "2022-12-13", J)).toEqual({ motif: "quatre_ans", echeance: "2026-12-13", enRetard: true });
  });
  it("freelances, stagiaires et sortis exclus (A5)", () => {
    expect(parcoursDu(p("2018-01-02", "Freelance"), null, J)).toBeNull();
    expect(parcoursDu(p("2018-01-02", "Stage"), null, J)).toBeNull();
    expect(parcoursDu(p("2018-01-02", "CDD", "2026-06-30"), null, J)).toBeNull();
  });
});

describe("Écran des parcours dus", () => {
  it("liste vide : message clair", () => {
    expect(renderToString(<ParcoursDus lignes={[]} />).replace(/&#x27;/g, "'")).toContain(MESSAGE_AUCUN_PARCOURS_DU);
  });
  it("compteur et retard dans le titre", () => {
    const h = renderToString(<ParcoursDus lignes={[{ id: 1, nom: "A B", service: "IT", motif: "jamais_fait", echeance: "2025-01-01", enRetard: true, dernierParcours: null }]} />);
    // bandeau : titre, compteur (1) et pastille « 1 en retard » (le texte reste lisible sans la couleur)
    expect(h).toContain("Entretiens de parcours à prévoir");
    expect(h).toMatch(/>1<\/span>/);
    expect(h).toContain("1 en retard");
    expect(h).toContain("/collaborateurs/1");
  });
});

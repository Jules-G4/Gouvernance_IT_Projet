// @vitest-environment node
/** ANO-C4 (recette locale module C) : mise en page du PDF d'entretien signé (RG-ENT-10). */
import { describe, expect, it } from "vitest";
import { couper, genererPdfEntretien } from "@/lib/entretiens/pdf";

const entretien = (bilan: string) => ({
  id: "x", campagne: { nom: "Entretien annuel 2027", type: "annuel", typeLibelle: "Annuel d'évaluation", dateDebut: "2027-01-04", dateCloture: "2027-03-31" },
  evalue: { id: 1042, nom: "Julie MORIN", poste: "Commerciale" }, evaluateur: { id: 1046, nom: "Olivier BERTRAND" }, managerInactif: null, statut: "signe", statutLibelle: "Signé", role: "lecture", masque: false, enRetard: false,
  bilanEvaluateur: bilan, bilanEvalue: "Bilan de la personne évaluée. ".repeat(30), souhaitMobilite: null, souhaitFormation: "Formation", souhaitEvolution: null, actionsFormation: null,
  evaluationGlobale: 3, evaluationLibelle: "Atteint", commentaireEvalue: "Merci", accordEvalue: "accord",
  competences: [{ rang: 1, competence: "Négociation", note: 4, commentaire: null }], objectifs: [{ id: "o", rang: 1, intitule: "Objectif un", indicateur: "CA", echeance: "2027-12-31", poids: 100, statut: "non_demarre", commentaire: null, majLe: null }],
  soumisLe: "2027-02-15T09:00:00Z", vuLe: "2027-02-16T09:00:00Z", finaliseLe: "2027-02-17T09:00:00Z", droits: {},
}) as never;

describe("PDF d'entretien signé : mise en page (RG-ENT-10)", () => {
  it("un mot très long sans espace est coupé : aucune ligne ne dépasse la largeur d'une ligne de texte", () => {
    const lignes = couper(`Début ${"A".repeat(180)} fin`, 100);
    expect(lignes.every((l) => l.length <= 100 && Math.max(...l.split(" ").map((m) => m.length)) <= 60)).toBe(true);
    expect(lignes.join("").replace(/\s/g, "")).toBe(`Début${"A".repeat(180)}fin`);
  });
  it("le titre « Signatures » est toujours sur la même page que les cadres de signature, quelle que soit la longueur du texte", () => {
    for (const n of [0, 5, 10, 15, 20, 25, 30]) {
      const pdf = Buffer.from(genererPdfEntretien(entretien("Ligne de bilan.\n".repeat(n)), new Date("2027-02-17T10:00:00Z"))).toString("latin1");
      const flux = pdf.split("stream").filter((s) => s.includes("(Signatures)"));
      expect(flux).toHaveLength(1);
      expect(flux[0]).toContain("(Date et signature)");
    }
  });
  it("les intertitres du bilan ne sont pas sur la ligne du titre de section", () => {
    const pdf = Buffer.from(genererPdfEntretien(entretien("Bilan."), new Date("2027-02-17T10:00:00Z"))).toString("latin1");
    // bandeau « 1 — Bilan de l'année » (texte indigo à 12 pt), puis intertitre « Évaluateur » : au moins 10 points d'écart
    const ligne = /\/F2 12 Tf 52 ([\d.]+) Td \(1 . Bilan[\s\S]*?\/F2 9 Tf 40 ([\d.]+) Td \(.valuateur\)/.exec(pdf);
    expect(ligne).not.toBeNull();
    expect(Number(ligne![1]) - Number(ligne![2])).toBeGreaterThanOrEqual(10);
  });
});

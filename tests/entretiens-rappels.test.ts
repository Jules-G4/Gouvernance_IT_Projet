// @vitest-environment node
/** Rappels d'entretien dans la cloche (RG-ENT-74) : horizon de 7 jours, personne évaluée et évaluateur, clôture de campagne, aucun contenu d'entretien. */
import { describe, expect, it } from "vitest";
import { lignesRappels, type LigneRappel } from "@/lib/entretiens/rappels";

const J = "2026-12-15";
const l = (o: Partial<LigneRappel>): LigneRappel => ({ id: "e1", evalue: "Adrien Francois", evaluateur: "Isabelle Lefevre", statut: "en_cours", campagne: "Annuel 2026", ...o });

describe("RG-ENT-74", () => {
  it("entretien demain : ligne « attention » avec lien vers l'entretien (évalué)", () => {
    const r = lignesRappels([l({ dateEntretien: "2026-12-16 10:00" })], J, false);
    expect(r).toHaveLength(1);
    expect(r[0].texte).toBe("Ton entretien avec Isabelle Lefevre a lieu demain à 10 h 00 (16/12/2026).");
    expect(r[0].attention).toBe(true);
    expect(r[0].lien.href).toBe("/entretiens?onglet=mes&ouvrir=e1");
  });
  it("évaluateur : nom de la personne évaluée, onglet à réaliser", () => {
    const r = lignesRappels([l({ dateEntretien: "2026-12-18 14:30" })], J, true);
    expect(r[0].texte).toContain("Entretien avec Adrien Francois dans 3 jours à 14 h 30");
    expect(r[0].attention).toBe(false);
    expect(r[0].lien.href).toContain("onglet=a_realiser");
  });
  it("hors horizon, passé, signé ou non planifié : aucun rappel", () => {
    expect(lignesRappels([l({ dateEntretien: "2026-12-23 10:00" }), l({ id: "e2", dateEntretien: "2026-12-14 10:00" }), l({ id: "e3", dateEntretien: "2026-12-16 10:00", statut: "signe" }), l({ id: "e4" })], J, true)).toEqual([]);
  });
  it("clôture de campagne dans 3 jours : une ligne par campagne, avec le nombre d'entretiens à finaliser (évaluateur seulement)", () => {
    const r = lignesRappels([l({ dateCloture: "2026-12-18", evaluateurEstMoi: true }), l({ id: "e2", dateCloture: "2026-12-18", evaluateurEstMoi: true }), l({ id: "e3", dateCloture: "2026-12-18", evaluateurEstMoi: false })], J, true);
    expect(r).toHaveLength(1);
    expect(r[0].texte).toBe("La campagne « Annuel 2026 » se clôture dans 3 jours : 2 entretiens à finaliser.");
    expect(lignesRappels([l({ dateCloture: "2026-12-18" })], J, false)).toEqual([]);
  });
  it("ne contient jamais de contenu d'entretien", () => {
    expect(JSON.stringify(lignesRappels([l({ dateEntretien: "2026-12-16 10:00", dateCloture: "2026-12-16" })], J, true))).not.toMatch(/bilan|note|potentiel|commentaire/i);
  });
});

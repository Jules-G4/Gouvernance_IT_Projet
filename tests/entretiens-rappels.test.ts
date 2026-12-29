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

describe("RG-ENT-71, D-699 : créneaux proposés et refusés dans la cloche et l'accueil", () => {
  const prop: Partial<LigneRappel> = { planification: "propose", creneauxProposes: [{ jour: "2027-01-06", heure: "14:00" }, { jour: "2027-01-08", heure: "11:00" }] };
  it("personne évaluée : une ligne par entretien, avec les créneaux et le lien vers l'entretien", () => {
    const r = lignesRappels([l(prop)], J, false);
    expect(r).toHaveLength(1);
    expect(r[0].texte).toBe("Choisis la date de ton entretien avec Isabelle Lefevre : 06/01 à 14 h 00 ou 08/01 à 11 h 00.");
    expect(r[0].lien).toEqual({ href: "/entretiens?onglet=mes&ouvrir=e1", libelle: "Choisir mon créneau" });
    expect(r[0].information).toBeUndefined();
    expect(r[0].id).toBe("rappel-creneaux-e1");
  });
  it("reprogrammation : même ligne, texte dédié", () => {
    expect(lignesRappels([l({ ...prop, planification: "reprogramme" })], J, false)[0].texte).toContain("Ton manager a reprogrammé ton entretien avec Isabelle Lefevre");
  });
  it("aucune ligne une fois soumis, signé, planifié, ou pour l'évaluateur (qui attend la réponse)", () => {
    expect(lignesRappels([l({ ...prop, statut: "soumis" }), l({ id: "e2", ...prop, statut: "signe" }), l({ id: "e3", planification: "planifie" })], J, false)).toEqual([]);
    expect(lignesRappels([l(prop)], J, true).filter((x) => x.id.startsWith("rappel-creneaux"))).toEqual([]);
  });
  it("évaluateur : créneaux refusés, une ligne par personne puis regroupée, jamais de motif, jamais pour la RH qui ne conduit pas", () => {
    const un = lignesRappels([l({ planification: "refuse", evaluateurEstMoi: true })], J, true);
    expect(un[0].texte).toBe("Créneaux refusés : Adrien Francois n'a pas pu retenir les créneaux proposés.");
    expect(un[0].lien.href).toBe("/entretiens?onglet=a_realiser&ouvrir=e1");
    const deux = lignesRappels([l({ planification: "refuse", evaluateurEstMoi: true }), l({ id: "e2", planification: "refuse", evaluateurEstMoi: true })], J, true);
    expect(deux).toHaveLength(1);
    expect(deux[0].texte).toBe("Créneaux refusés : 2 personnes évaluées n'ont pas pu retenir les créneaux proposés.");
    expect(lignesRappels([l({ planification: "refuse", evaluateurEstMoi: false })], J, true)).toEqual([]);
    expect(lignesRappels([l({ planification: "refuse", evaluateurEstMoi: true })], J, false)).toEqual([]);
  });
});

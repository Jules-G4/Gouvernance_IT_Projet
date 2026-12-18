// D-671 lot 1 : zones de la 9-box (RG-ENT-86), aide « Soumis » (RG-ENT-87), répartition de campagne (RG-ENT-88).
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { ZONES, zoneDe, AIDE_SOUMIS } from "@/lib/entretiens/zones-9box";
import { calculerPilotage } from "@/lib/entretiens/pilotage";
import PastilleStatut from "@/components/entretiens/PastilleStatut";

describe("RG-ENT-86 : zones de la 9-box", () => {
  it("neuf zones nommées, performance forte × potentiel fort = Talent clé (famille talent)", () => {
    expect(ZONES.flat()).toHaveLength(9);
    expect(new Set(ZONES.flat().map((z) => z.nom)).size).toBe(9);
    expect(zoneDe(2, 2)).toEqual({ nom: "Talent clé", famille: "talent" });
    expect(zoneDe(0, 0).famille).toBe("traiter");
  });
});

describe("RG-ENT-87 : aide « Soumis »", () => {
  it("seul « Soumis » porte l'aide, texte statique", () => {
    const h = renderToString(<PastilleStatut statut="soumis" />);
    expect(h).toContain("Soumis");
    expect(h).toContain("Il reste à la personne évaluée");
    expect(AIDE_SOUMIS).not.toMatch(/\d/);
    expect(renderToString(<PastilleStatut statut="signe" />)).not.toContain("Il reste à la personne");
  });
});

describe("RG-ENT-88 : répartition par statut d'une campagne", () => {
  it("compte brouillon, en cours, soumis, signé", () => {
    const camp = [{ id: "c1", nom: "Annuel 2026", typeLibelle: "Annuel", dateCloture: "2027-03-31", etat: "ouverte" as const }];
    const st = ["brouillon", "en_cours", "en_cours", "soumis", "signe", "signe", "signe"] as const;
    const ent = st.map((s, i) => ({ campagneId: "c1", evalueId: 1000 + i, evaluateurId: 1, statut: s, service: "IT", aCreneau: false }));
    const v = calculerPilotage(camp, ent, "2026-12-18", () => "x");
    expect(v.campagnes[0].repartition).toEqual({ nonCommence: 1, enCours: 2, soumis: 1, signe: 3 });
  });
});

import { sousOngletValide, MOTIFS_CORRECTION } from "@/lib/entretiens/zones-9box";
describe("D-671 lot 3 : sous-onglets (TAL-02)", () => {
  it("« Potentiel » n'existe que pour la RH ; valeur inconnue = 9-box", () => {
    expect(sousOngletValide("potentiel", true)).toBe("potentiel");
    expect(sousOngletValide("potentiel", false)).toBe("boite");
    expect(sousOngletValide("nimportequoi", true)).toBe("boite");
    expect(MOTIFS_CORRECTION).toHaveLength(4);
  });
});

// D-140 : règles pures des filtres des statistiques (RG-STA-01, 02, 04, 05) et export des agrégats (RG-STA-06)
import { describe, expect, it } from "vitest";
import { lireFiltreStats, nbMois, offreRetenue, recrutementsParMoisPeriode, versRecherche } from "@/lib/recrutement/statistiques-regles";
import { COLONNES_STATS, estTableauStats, lignesStatsTout } from "@/lib/recrutement/export-statistiques";
import { estTableau, MENTION_STATS, TABLEAUX } from "@/lib/export/moteur";
import type { StatistiquesVue } from "@/lib/recrutement/statistiques";

const OFFRES = new Set(["a", "b"]);
describe("RG-STA-01, 02 : lecture des choix du navigateur", () => {
  it("valeurs inconnues ignorées (service, offre, statut brouillon)", () => {
    const { filtre } = lireFiltreStats({ services: "RH,XX", offres: ["a", "zzz"], statuts: "pourvue,brouillon" }, OFFRES, "2026-12-01");
    expect(filtre).toEqual({ services: ["RH"], offres: ["a"], statuts: ["pourvue"], du: "2026-01-01", au: "2026-12-31" });
  });
  it("date impossible, période inversée ou de plus de 36 mois : année en cours et message", () => {
    expect(lireFiltreStats({ du: "2026-02-30" }, OFFRES, "2026-12-01").message).toContain("invalide");
    expect(lireFiltreStats({ du: "2026-05-01", au: "2026-04-01" }, OFFRES, "2026-12-01").message).toContain("précéder");
    expect(lireFiltreStats({ du: "2022-01-01", au: "2026-12-31" }, OFFRES, "2026-12-01").message).toContain("36 mois");
    expect(lireFiltreStats({ du: "2024-01-01", au: "2026-12-31" }, OFFRES, "2026-12-01").message).toBeNull();
  });
  it("RG-STA-04 : un brouillon n'est jamais retenu ; listes vides = tout", () => {
    const f = { services: [], offres: [], statuts: [], du: "2026-01-01", au: "2026-12-31" };
    expect(offreRetenue({ id: "a", code_service: "RH", statut: "brouillon" }, f)).toBe(false);
    expect(offreRetenue({ id: "a", code_service: "RH", statut: "annulee" }, f)).toBe(true);
    expect(offreRetenue({ id: "a", code_service: "RH", statut: "publiee" }, { ...f, services: ["IT"] })).toBe(false);
  });
  it("RG-STA-05 : histogramme sur la période, à cheval sur deux années (libellés avec l'année)", () => {
    const t = recrutementsParMoisPeriode(["2026-11-03", "2027-01-20", "2027-01-21", "2027-03-01"], { du: "2026-11-01", au: "2027-02-28" });
    expect(t.map((x) => [x.mois, x.valeur])).toEqual([["2026-11", 1], ["2026-12", 0], ["2027-01", 2], ["2027-02", 0]]);
    expect(t[0].libelle).toBe("nov. 26");
    expect(nbMois("2026-01-15", "2026-03-02")).toBe(3);
  });
  it("adresse : codes et dates seulement", () => {
    expect(versRecherche({ services: ["RH"], offres: [], statuts: ["pourvue"], du: "2026-01-01", au: "2026-12-31" })).toBe("services=RH&statuts=pourvue&du=2026-01-01&au=2026-12-31");
  });
});

describe("RG-STA-06 : export des agrégats", () => {
  it("6 tableaux d'export connus du moteur, avec un nom de fichier sans intitulé d'offre", () => {
    for (const t of ["stats-tout", "stats-offres", "stats-delais", "stats-conversion", "stats-sources", "stats-mois"]) {
      expect(estTableau(t) && estTableauStats(t)).toBe(true);
      expect(COLONNES_STATS[t as keyof typeof COLONNES_STATS].length).toBeGreaterThan(0);
      expect(TABLEAUX[t as keyof typeof TABLEAUX].slug).not.toMatch(/\s/);
    }
    expect(MENTION_STATS).toContain("sans donnée personnelle");
  });
  it("export global : filtres, chiffres clés et chaque tableau ; aucune colonne nominative", () => {
    const st = {
      calculeesLe: "", offresActives: 1, cles: { candidatures: 3, recrutements: 1, delaiMoyen: 8, tauxGlobal: 33.3 },
      parOffre: [{ id: "a", intitule: "Chargé(e) de paie", service: "RH", statut: "pourvue", candidatures: 3 }],
      delais: { parPoste: [{ cle: "Chargé(e) de paie", moyenne: 8, offres: 1 }], parService: [{ cle: "RH", moyenne: 8, offres: 1 }], global: { moyenne: 8, offres: 1 }, exclues: [] },
      taux: [{ de: "Nouveau", vers: "Présélectionné", depart: 3, arrivee: 3, pourcent: 100 }],
      goulots: { lignes: [], principal: null }, qualite: { recrues: 0, eligibles90: 0, restes90: 0, taux90: null, questionnaires: 0, satisfaction: null, parQuestion: [], parSource: [] }, delaiSources: { lignes: [], insuffisantes: 0 }, cout: { moyen: null, offresComptees: 0, offresSansCout: 0 },
      sources: { total: 3, lignes: [{ source: "LinkedIn", nombre: 3, pourcent: 100 }] },
      mois: { valeurs: [{ mois: "2026-12", libelle: "déc.", valeur: 1 }], total: 1 },
      filtre: { services: [], offres: [], statuts: [], du: "2026-01-01", au: "2026-12-31" }, message: null, offres: [], services: [],
    } as StatistiquesVue;
    const l = lignesStatsTout(st);
    const sections = new Set(l.map((x) => x.section));
    expect(sections.has("Filtres")).toBe(false); // D-630 : les filtres sont dans la feuille « Informations », plus dans les données
    for (const s of ["Chiffres clés", "Candidatures reçues par offre", "Taux de conversion (%)", "Sources", "Recrutements par mois"]) expect(sections.has(s)).toBe(true);
    const cles = Object.values(COLONNES_STATS).flat().map((c) => c.cle);
    expect(cles.some((c) => /nom|prenom|email|telephone|motif/.test(c))).toBe(false);
  });
});

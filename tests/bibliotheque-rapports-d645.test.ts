// D-645 : bibliothèque de rapports People analytics (RG-PA-BIB-01 à 11)
import { describe, expect, it } from "vitest";
import { DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, type Rapport } from "@/lib/tableau-de-bord-rh/rapports-regles";
import { DIMENSIONS_ABSENCES, MESURES_ABSENCES, groupeMotif, rapportAbsences, type LigneAbsence } from "@/lib/tableau-de-bord-rh/rapports-absences-regles";
import { ajouterRecent, basculerFavori, CATALOGUE, CATALOGUE_RAPPORTS, feuillesPack, lireCodes, lireRapport, PACKS, rapportsLies, rechercher } from "@/lib/tableau-de-bord-rh/bibliotheque-regles";
import { pdfRapports } from "@/lib/tableau-de-bord-rh/bibliotheque-pdf";
import { produirePack } from "@/lib/tableau-de-bord-rh/bibliotheque";
import type { CtxRec } from "@/lib/recrutement/contexte";

const LISTES = { effectifs: [DIMENSIONS_EFFECTIFS, MESURES_EFFECTIFS], recrutement: [DIMENSIONS_RECRUTEMENT, MESURES_RECRUTEMENT], absences: [DIMENSIONS_ABSENCES, MESURES_ABSENCES] } as const;
const rapport = (lignes: [string, number | null, number][], unite = "personnes", total: number | null = 100): Rapport => ({
  lignes: lignes.map(([libelle, valeur, effectif]) => ({ libelle, valeur, effectif })), total: { libelle: "Total", valeur: total, effectif: 100 }, masques: 0, unite, libelleMesure: "Effectif", libelleDimension: "Service" });

describe("catalogue (RG-PA-BIB-01)", () => {
  it("chaque rapport est un triplet de listes fermées connues et les codes sont uniques", () => {
    for (const e of CATALOGUE_RAPPORTS) {
      const [d, m] = LISTES[e.jeu];
      expect(d.some((x) => x.code === e.dimension), e.code).toBe(true);
      expect(m.some((x) => x.code === e.mesure), e.code).toBe(true);
    }
    expect(new Set(CATALOGUE.map((e) => e.code)).size).toBe(CATALOGUE.length);
    expect(CATALOGUE.length).toBeGreaterThanOrEqual(24);
  });
  it("les packs ne citent que des rapports du catalogue calculés par le moteur", () => {
    for (const p of PACKS) for (const c of p.rapports) expect(CATALOGUE_RAPPORTS.some((e) => e.code === c), `${p.code}:${c}`).toBe(true);
  });
});

describe("recherche, favoris, liés (RG-PA-BIB-02, 03, 06)", () => {
  it("cherche sans tenir compte des accents ni de la casse, tous les mots devant se retrouver", () => {
    expect(rechercher(CATALOGUE, "PYRAMIDE age").map((e) => e.code)).toContain("gestion-pyramide");
    expect(rechercher(CATALOGUE, "absences").every((e) => e.theme === "absences" || /absence/i.test(e.titre + e.question))).toBe(true);
    expect(rechercher(CATALOGUE, "zzz introuvable")).toEqual([]);
    expect(rechercher(CATALOGUE, "  ")).toHaveLength(CATALOGUE.length);
  });
  it("favoris et récents : codes inconnus ignorés, pas de doublon, récents bornés", () => {
    expect(lireCodes(["gestion-pyramide", "inconnu", "gestion-pyramide", 3, null])).toEqual(["gestion-pyramide"]);
    expect(lireCodes("pas un tableau")).toEqual([]);
    expect(basculerFavori(["a"], "b")).toEqual(["a", "b"]);
    expect(basculerFavori(["a", "b"], "a")).toEqual(["b"]);
    expect(ajouterRecent(["a", "b", "c", "d"], "c")).toEqual(["c", "a", "b", "d"]);
    expect(ajouterRecent(["a", "b", "c", "d"], "e")).toEqual(["e", "a", "b", "c"]);
  });
  it("« À lire ensuite » : 3 au plus, même jeu, jamais le rapport lui-même", () => {
    const l = rapportsLies("talent-sources");
    expect(l.length).toBeGreaterThan(0); expect(l.length).toBeLessThanOrEqual(3);
    expect(l.every((e) => e.code !== "talent-sources" && e.jeu === "recrutement")).toBe(true);
    expect(rapportsLies("onb-suivi")).toEqual([]);
  });
});

describe("lecture d'un rapport (RG-PA-BIB-04)", () => {
  it("comptage : premier groupe et part du total, sans valeur non montrée", () => {
    const l = lireRapport(rapport([["Ventes", 50, 50], ["Tech", 30, 30], ["RH", 20, 20]]));
    expect(l.chiffres[0].valeur).toBe("100");
    expect(l.chiffres.find((c) => c.libelle === "Le plus élevé")?.detail).toBe("Ventes");
    expect(l.retenir[0]).toContain("50 %");
    expect(l.retenir[1]).toContain("80 %");
    expect(l.vigilance).toEqual([]);
  });
  it("moyenne : écart entre le plus haut et le plus bas ; « Autres » et n.d. signalés en vigilance", () => {
    const l = lireRapport(rapport([["A", 40, 10], ["B", 30, 10], ["Autres (moins de 5)", 10, 6], ["C", null, 4]], "ans", 33));
    expect(l.retenir[0]).toContain("écart de 10 ans");
    expect(l.vigilance.join(" ")).toContain("Autres");
    expect(l.vigilance.join(" ")).toContain("n.d.");
  });
  it("rien de montrable : message d'élargissement, pas de phrase inventée", () => {
    const l = lireRapport(rapport([["Autres (moins de 5)", 3, 3]], "personnes", null));
    expect(l.retenir).toEqual([]);
    expect(l.vigilance.join(" ")).toContain("Aucun groupe");
  });
});

describe("absences (RG-PA-BIB-09 à 11)", () => {
  const ligne = (personne: number, motif: string, jours = 2, service = "Ventes", mois = "2026-10"): LigneAbsence => ({ personne, service, motif, mois, jours, demandes: 1 });
  it("le motif médical est regroupé et le télétravail n'est pas une absence", () => {
    expect(groupeMotif("Maladie")).toBe("Absence médicale");
    expect(groupeMotif("ACCIDENT_TRAVAIL")).toBe("Absence médicale");
    expect(groupeMotif("CONGE_PATHOLOGIQUE")).toBe("Absence médicale");
    expect(groupeMotif("CONGE_N1")).toBe("Congés payés");
    expect(groupeMotif("TELETRAVAIL")).toBeNull();
    expect(groupeMotif("MECENAT")).toBe("Autres motifs");
  });
  it("le seuil de 5 compte des PERSONNES : une personne avec dix arrêts ne forme pas un groupe", () => {
    const lignes = [...Array.from({ length: 10 }, () => ligne(1, "Absence médicale")), ...[2, 3, 4, 5, 6, 7].map((p) => ligne(p, "RTT"))];
    const r = rapportAbsences(lignes, "motif", "jours")!;
    expect(r.lignes.find((l) => l.libelle === "Absence médicale")).toBeUndefined();
    // D-393 : le reste (1 personne) étant sous le seuil, le groupe visible le plus petit lui est réuni : rien ne se déduit par différence
    expect(r.lignes.map((l) => l.libelle)).toEqual(["Autres (regroupés)"]);
    expect(r.lignes[0].effectif).toBe(7);
    expect(r.total.effectif).toBe(7);
  });
  it("jours par personne : moyenne sur les personnes concernées ; sous 5 personnes, total masqué", () => {
    const r = rapportAbsences([1, 2, 3, 4, 5].map((p) => ligne(p, "RTT", 4)), "service", "jours_par_personne")!;
    expect(r.lignes[0].valeur).toBe(4);
    expect(rapportAbsences([1, 2].map((p) => ligne(p, "RTT")), "service", "jours")!.total.valeur).toBeNull();
    expect(rapportAbsences([], "inconnue", "jours")).toBeNull();
  });
});

describe("exports d'un pack (RG-PA-BIB-08)", () => {
  const r = rapport([["Ventes", 50, 50], ["Tech", 30, 30]]);
  it("Excel : une feuille par rapport, graphique natif, filtres dans « Informations »", () => {
    const rapports = CATALOGUE_RAPPORTS.slice(0, 2).map((entree) => ({ entree, rapport: r }));
    const f = feuillesPack("Pack test", rapports, [["Périmètre", "Service : Ventes"]]);
    expect(f).toHaveLength(3);
    expect(f[0].graphique?.type).toBeDefined();
    expect(f[2].nom).toBe("Informations");
    expect(f[2].lignes.some((l) => l[0] === "Périmètre")).toBe(true);
    expect(f[0].lignes.some((l) => String(l[0]).includes("Service :"))).toBe(false);
    expect(new Set(f.map((x) => x.nom.toLowerCase())).size).toBe(f.length);
  });
  it("PDF : un document valide, paginé quand il y a beaucoup de rapports", () => {
    const blocs = Array.from({ length: 12 }, (_, i) => ({ titre: `Rapport ${i}`, question: "Question ?", rapport: r }));
    const o = pdfRapports("Pack", "Sous-titre", ["Périmètre : toute l'entreprise"], blocs);
    const t = new TextDecoder("latin1").decode(o);
    expect(t.startsWith("%PDF-1.4")).toBe(true);
    expect(Number(/\/Count (\d+)/.exec(t)?.[1])).toBeGreaterThan(1);
    expect(t.trimEnd().endsWith("%%EOF")).toBe(true);
  });
  it("droits : sans le rôle RH, aucun fichier (refus neutre)", async () => {
    const res = await produirePack({ estRh: false } as unknown as CtxRec, { pack: "codir", format: "pdf" });
    expect(res.statut).not.toBe("ok");
  });
});

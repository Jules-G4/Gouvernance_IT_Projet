/** Statistiques (RG-REC-35 à 39) : critères d'acceptation du scénario du CDC et accès réservé au RH. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, type Monde } from "./aides-recrutement";

let m: Monde;
let st: typeof import("@/lib/recrutement/statistiques");
const OFFRE2 = "66666666-6666-4666-8666-666666666666";
const h = (c: string, depart: string | null, arrivee: string) => ({ candidature_id: c, colonne_depart: depart, colonne_arrivee: arrivee });
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.offres_emploi = [
    { id: "o1", intitule: "Chargé(e) de paie", code_service: "RH", statut: "pourvue", date_publication: "2026-12-14" },
    { id: OFFRE2, intitule: "Autre offre", code_service: "IT", statut: "publiee", date_publication: "2026-12-14" },
    { id: "o3", intitule: "Brouillon", code_service: "IT", statut: "brouillon", date_publication: null },
  ];
  m.tables.candidatures = [
    { id: "lea", offre_id: "o1", source: "LinkedIn", colonne: "Refusé", integre_le: null, date_candidature: "2026-12-15" },
    { id: "karim", offre_id: "o1", source: "Indeed", colonne: "Refusé", integre_le: null, date_candidature: "2026-12-15" },
    { id: "julie", offre_id: "o1", source: "Cooptation", colonne: "Intégré", integre_le: "2026-12-22T10:00:00Z", date_candidature: "2026-12-16" },
  ];
  m.tables.historique_candidature = [
    h("lea", null, "Nouveau"), h("lea", "Nouveau", "Présélectionné"), h("lea", "Présélectionné", "Entretien planifié"), h("lea", "Entretien planifié", "Refusé"),
    h("karim", null, "Nouveau"), h("karim", "Nouveau", "Présélectionné"), h("karim", "Présélectionné", "Refusé"),
    h("julie", null, "Nouveau"), h("julie", "Nouveau", "Présélectionné"), h("julie", "Présélectionné", "Entretien planifié"), h("julie", "Entretien planifié", "Offre envoyée"), h("julie", "Offre envoyée", "Intégré"),
  ];
  brancher(m);
  st = await import("@/lib/recrutement/statistiques");
});
const rh = { ...ctx(1091, "RH_ADMIN", "rh"), dateRef: "2027-01-05" };
const A2026 = { du: "2026-01-01", au: "2026-12-31" };

describe("Statistiques de recrutement (RG-REC-35 à 39)", () => {
  it("RG-REC-35 : candidatures reçues 3 pour l'offre, 0 pour l'autre ; 1 offre active", async () => {
    const r = await st.statistiques(rh, A2026);
    if (r.statut !== "ok") throw new Error();
    expect(r.stats.offresActives).toBe(1);
    expect(r.stats.parOffre.find((o) => o.id === "o1")?.candidatures).toBe(3);
    expect(r.stats.parOffre.find((o) => o.id === OFFRE2)?.candidatures).toBe(0);
  });
  it("RG-REC-36 : délai de 8 jours (14/12 → 22/12)", async () => {
    const r = await st.statistiques(rh, A2026);
    expect(r.statut === "ok" && r.stats.delais.parPoste).toEqual([{ cle: "Chargé(e) de paie", moyenne: 8, offres: 1 }]);
  });
  it("RG-REC-37 : 100,0 %, 100 % (3 sur 3 puis 2/3), conversions d'étape à étape", async () => {
    const r = await st.statistiques(rh, A2026);
    expect(r.statut === "ok" && r.stats.taux.map((t) => t.pourcent)).toEqual([100, 66.7, 50, 100]);
  });
  it("RG-REC-38 : 1 LinkedIn, 1 Indeed, 1 Cooptation = 33,3 % chacun", async () => {
    const r = await st.statistiques(rh, A2026);
    expect(r.statut === "ok" && r.stats.sources.lignes.filter((l) => l.nombre === 1).map((l) => l.pourcent)).toEqual([33.3, 33.3, 33.3]);
  });
  it("RG-REC-39 : décembre 2026 = 1, janvier 2027 = 0 ; l'arrivée au 04/01/2027 ne compte pas", async () => {
    const a = await st.statistiques(rh, A2026);
    expect(a.statut === "ok" && a.stats.mois.valeurs[11].valeur).toBe(1);
    const b = await st.statistiques(rh, { du: "2027-01-01", au: "2027-12-31" });
    expect(b.statut === "ok" && b.stats.mois.valeurs[0].valeur).toBe(0);
  });
  it("RG-STA-02 : la période par défaut est l'année en cours (2027 le 13/01/2027)", async () => {
    const r = await st.statistiques({ ...rh, dateRef: "2027-01-13" });
    expect(r.statut === "ok" && r.stats.filtre).toMatchObject({ du: "2027-01-01", au: "2027-12-31" });
    expect(r.statut === "ok" && r.stats.mois.valeurs).toHaveLength(12);
  });
  it("le filtre par offre ne modifie que les taux et les sources", async () => {
    const r = await st.statistiques(rh, { ...A2026, offres: [OFFRE2] });
    expect(r.statut === "ok" && r.stats.sources.total).toBe(0);
    expect(r.statut === "ok" && r.stats.taux.every((t) => t.pourcent === null)).toBe(true);
  });
  it("RG-REC-35 : 1002, 1094, 1004 et un RH en vue manager appellent directement les statistiques : refus, aucune donnée", async () => {
    for (const c of [ctx(1002, "MANAGER", "manager"), ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager")]) {
      expect(await st.statistiques(c, A2026)).toEqual({ statut: "refuse" });
    }
  });
  it("aucun nom, e-mail ni motif dans la réponse", async () => {
    const r = JSON.stringify(await st.statistiques(rh, A2026));
    expect(r).not.toMatch(/@|MARCHAND|Compétences insuffisantes/);
  });
});

describe("D-140 : filtres des statistiques (RG-STA-01 à 05)", () => {
  it("RG-STA-01 : filtre par service : RH garde l'offre de paie, IT ne la garde pas", async () => {
    const r = await st.statistiques(rh, { ...A2026, services: "IT" });
    expect(r.statut === "ok" && r.stats.parOffre.map((o) => o.id)).toEqual([OFFRE2]);
    expect(r.statut === "ok" && r.stats.cles.candidatures).toBe(0);
  });
  it("RG-STA-04 : filtre par statut « Pourvue » ; un brouillon demandé est ignoré", async () => {
    const r = await st.statistiques(rh, { ...A2026, statuts: ["pourvue", "brouillon"] });
    expect(r.statut === "ok" && r.stats.parOffre.map((o) => o.id)).toEqual(["o1"]);
    expect(r.statut === "ok" && r.stats.filtre.statuts).toEqual(["pourvue"]);
  });
  it("RG-STA-02 : période du 16/12 au 31/12 : seule Julie (candidature du 16/12) compte", async () => {
    const r = await st.statistiques(rh, { du: "2026-12-16", au: "2026-12-31" });
    expect(r.statut === "ok" && r.stats.cles.candidatures).toBe(1);
    expect(r.statut === "ok" && r.stats.mois.valeurs.map((m) => m.mois)).toEqual(["2026-12"]);
  });
  it("RG-STA-02 : dates inversées → année en cours et message", async () => {
    const r = await st.statistiques(rh, { du: "2026-12-31", au: "2026-01-01" });
    expect(r.statut === "ok" && r.stats.message).toContain("précéder");
    expect(r.statut === "ok" && r.stats.filtre.du).toBe("2027-01-01");
  });
  it("RG-STA-05 : chiffres clés : 3 candidatures, 1 recrutement, 8 jours, taux global 33,3 %", async () => {
    const r = await st.statistiques(rh, A2026);
    expect(r.statut === "ok" && r.stats.cles).toEqual({ candidatures: 3, recrutements: 1, delaiMoyen: 8, tauxGlobal: 33.3 });
  });
});

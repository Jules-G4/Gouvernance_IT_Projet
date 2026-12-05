/** RG-REC-121 (D-283) : phases et échéances des tâches d'onboarding, tâches en retard, prochaine tâche (fiche et liste). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { echeanceTache, etatEcheance, jourOuvrePrecedent, PHASE_TACHE, tachesEnRetard } from "@/lib/recrutement/onboarding-echeances";
import { brancher, ctx, monde, CARTE, ONBOARDING, type Monde } from "./aides-recrutement";

const ESSAI = { genre: "date" as const, fin: "2027-03-03", mois: 2 };

describe("RG-REC-121 : échéances (calcul pur)", () => {
  it("phases : accès informatiques avant l'arrivée ; accueil, matériel, équipe le premier jour ; formation le premier mois ; fin d'essai", () => {
    expect(PHASE_TACHE).toEqual({ 1: "premier_jour", 2: "premier_jour", 3: "avant", 4: "premier_jour", 5: "premier_mois", 6: "essai" });
  });
  it("arrivée le lundi 04/01/2027 : accès le jeudi 31/12/2026 (vendredi 01/01 férié), premier jour le 04/01, formation le 03/02, fin d'essai le 03/03", () => {
    expect(echeanceTache(3, "2027-01-04", ESSAI)).toBe("2026-12-31");
    for (const n of [1, 2, 4]) expect(echeanceTache(n, "2027-01-04", ESSAI)).toBe("2027-01-04");
    expect(echeanceTache(5, "2027-01-04", ESSAI)).toBe("2027-02-03");
    expect(echeanceTache(6, "2027-01-04", ESSAI)).toBe("2027-03-03");
    expect(echeanceTache(6, "2027-01-04", { genre: "selon_contrat" })).toBeNull();
  });
  it("jour ouvré précédent : saute le week-end", () => {
    expect(jourOuvrePrecedent("2027-01-11")).toBe("2027-01-08");
    expect(jourOuvrePrecedent("2027-01-13")).toBe("2027-01-12");
  });
  it("états : faite, en retard, aujourd'hui, à venir, sans échéance", () => {
    expect(etatEcheance("2027-01-04", true, "2027-02-01")).toBe("faite");
    expect(etatEcheance("2027-01-04", false, "2027-01-05")).toBe("en_retard");
    expect(etatEcheance("2027-01-04", false, "2027-01-04")).toBe("aujourdhui");
    expect(etatEcheance("2027-01-04", false, "2027-01-03")).toBe("a_venir");
    expect(etatEcheance(null, false, "2027-01-03")).toBe("sans_echeance");
  });
  it("tâches en retard : ni cochées, ni sans objet", () => {
    expect(tachesEnRetard([
      { echeance: "2027-01-01", cochee: false, etat: "normal" }, { echeance: "2027-01-01", cochee: true, etat: "normal" },
      { echeance: "2027-01-01", cochee: false, etat: "sans_objet" }, { echeance: "2027-02-01", cochee: false, etat: "normal" },
    ], "2027-01-10")).toBe(1);
  });
});

describe("RG-REC-121 : fiche et liste (serveur)", () => {
  let m: Monde;
  let o: typeof import("@/lib/recrutement/onboarding");
  beforeEach(async () => {
    vi.resetModules();
    m = monde();
    m.tables.candidatures[0].colonne = "Intégré";
    m.tables.collaborateurs = [{ id_collaborateur: 1091, nom: "LEFEVRE", prenom: "Isabelle", profil_acces: "RH_ADMIN", date_embauche: "2020-01-01", date_fin_contrat: null }];
    brancher(m);
    o = await import("@/lib/recrutement/onboarding");
  });
  it("fiche : chaque tâche a sa phase et son échéance ; au 06/01/2027 les tâches du premier jour non cochées sont en retard", async () => {
    const r = await o.ficheOnboarding({ ...ctx(1091, "RH_ADMIN", "rh"), dateRef: "2027-01-06" }, ONBOARDING);
    if (r.statut !== "ok") throw new Error("refus");
    const t = Object.fromEntries(r.fiche.taches.map((x) => [x.numero, x]));
    expect(t[3]).toMatchObject({ phase: "avant", echeance: "2026-12-31" });
    expect(t[5]).toMatchObject({ phase: "premier_mois", echeance: "2027-02-03", etatEcheance: "a_venir" });
    for (const n of [1, 2, 4]) expect(t[n].etatEcheance === "faite" || t[n].etatEcheance === "en_retard", String(n)).toBe(true);
    void CARTE;
  });
  it("liste : nombre de tâches en retard et prochaine tâche (échéance la plus proche non cochée)", async () => {
    const r = await o.listeOnboardings({ ...ctx(1091, "RH_ADMIN", "rh"), dateRef: "2026-12-22" });
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.lignes[0].enRetard).toBe(0);
    expect(r.lignes[0].prochaine?.echeance).toBe("2026-12-31");
  });
});

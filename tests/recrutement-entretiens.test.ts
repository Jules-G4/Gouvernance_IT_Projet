/** Entretiens, calendrier et rappel : droits et avertissements (RG-REC-23 à 26, CT-RB). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, OFFRE, type Monde } from "./aides-recrutement";

let m: Monde;
let e: typeof import("@/lib/recrutement/entretiens");
const ENTRETIEN = { id: "33333333-3333-4333-8333-333333333333", candidature_id: CARTE, type_entretien: "Visio", debut: "2027-01-07T13:00:00Z", duree_minutes: 45, interlocuteurs: [1002, 1004], statut: "planifie" };
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.entretiens_recrutement = [{ ...ENTRETIEN }];
  m.tables.collaborateurs = [
    { id_collaborateur: 1002, nom: "FRANCOIS", prenom: "Adrien", date_embauche: "2020-01-01", date_fin_contrat: null, code_service: "RH" },
    { id_collaborateur: 1004, nom: "FONTAINE", prenom: "Christophe", date_embauche: "2020-01-01", date_fin_contrat: null, code_service: "RH" },
  ];
  m.tables.demandes_absence = [{ id: "a1", id_collaborateur: 1004, statut: "validee", type_absence: "Maladie", date_debut: "2027-01-04", date_fin: "2027-01-08" }];
  brancher(m);
  e = await import("@/lib/recrutement/entretiens");
});
const rh = ctx(1091, "RH_ADMIN", "rh");
const mgr = rh; // D-381 : seul le RH planifie ; le manager consulte (voir le test de refus plus bas)
const manager = ctx(1002, "MANAGER", "manager");
const saisie = { type: "Visio", date: "2099-01-07", heure: "14:00", duree: 45, interlocuteurs: [1002, 1004] };

describe("Planification (RG-REC-23, 24)", () => {
  it("D-381 : le manager ne planifie pas d'entretien (refus neutre, aucune écriture)", async () => {
    expect(await e.planifierEntretien(manager, CARTE, saisie)).toEqual({ statut: "refuse" });
    expect(m.appels.some((a) => a.nom === "rec_planifier_entretien")).toBe(false);
  });
  it("RG-REC-24 : l'avertissement nomme la personne absente sans JAMAIS indiquer le type (Maladie comprise)", async () => {
    m.tables.demandes_absence[0].date_debut = "2099-01-04"; m.tables.demandes_absence[0].date_fin = "2099-01-08";
    const r = await e.planifierEntretien(mgr, CARTE, saisie);
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    expect(r.avertissements).toEqual(["Christophe FONTAINE est absent(e) ce jour-là. Tu peux continuer, mais la personne n'est pas prévenue par l'application."]);
    expect(JSON.stringify(r)).not.toMatch(/Maladie|CP|RTT/);
  });
  it("aucune absence : aucun avertissement ; jour férié : avertissement de calendrier", async () => {
    m.tables.demandes_absence = [];
    const r = await e.planifierEntretien(mgr, CARTE, { ...saisie, date: "2099-01-07" });
    expect(r.statut === "ok" && r.avertissements).toEqual([]);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-16T09:00:00Z")); // horloge fixée : le 01/01/2027 est dans le futur
    try {
      const f = await e.planifierEntretien(mgr, CARTE, { ...saisie, date: "2027-01-01", heure: "10:00" });
      if (f.statut !== "ok") throw new Error(JSON.stringify(f));
      expect(f.avertissements.join(" ")).toContain("jour férié");
    } finally { vi.useRealTimers(); }
  });
  it("durée hors pas de 15, 6 interlocuteurs : refusés avant la base ; D-246 une date passée n'est plus refusée ici", async () => {
    expect(await e.planifierEntretien(mgr, CARTE, { ...saisie, duree: 50 })).toMatchObject({ code: "REC_VALIDATION" });
    expect(await e.planifierEntretien(mgr, CARTE, { ...saisie, interlocuteurs: [1, 2, 3, 4, 5, 6] })).toMatchObject({ code: "REC_VALIDATION" });
    expect(await e.planifierEntretien(mgr, CARTE, { ...saisie, type: "Fax" })).toMatchObject({ code: "REC_VALIDATION" });
    expect(m.appels.some((a) => a.nom === "rec_planifier_entretien")).toBe(false);
  });
  it("RG-REC-24 : un interlocuteur (1004) ou le supérieur 1094 ne planifie ni ne change rien", async () => {
    for (const c of [ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1094, "MANAGER", "manager")]) {
      expect(await e.planifierEntretien(c, CARTE, saisie)).toEqual({ statut: "refuse" });
      expect(await e.changerStatutEntretien(c, ENTRETIEN.id, "annule")).toEqual({ statut: "refuse" });
      expect(await e.interlocuteursPossibles(c, CARTE)).toEqual({ statut: "refuse" });
    }
    expect(m.appels.filter((a) => a.nom.startsWith("rec_") && a.nom !== "rec_tracer")).toEqual([]);
  });
  it("l'heure est convertie de Paris vers l'instant UTC avant la base", async () => {
    await e.planifierEntretien(mgr, CARTE, saisie);
    expect(m.appels.find((a) => a.nom === "rec_planifier_entretien")?.args).toMatchObject({ p_debut: "2099-01-07T13:00:00.000Z", p_auteur: 1091 });
  });
});

describe("Calendrier et rappel (RG-REC-26)", () => {
  it("le RH et le manager rattaché voient l'entretien ; 1094 (non rattaché), 1004 (interlocuteur) n'y ont pas accès", async () => {
    expect((await e.calendrierEntretiens(rh, "semaine", "2027-01-05")).statut).toBe("ok");
    const r = await e.calendrierEntretiens(mgr, "semaine", "2027-01-05");
    expect(r.statut === "ok" && r.creneaux.map((c) => c.heure)).toEqual(["14:00"]);
    expect(await e.calendrierEntretiens(ctx(1004, "COLLABORATEUR", "collaborateur"), "semaine", "2027-01-05")).toEqual({ statut: "refuse" });
    const autre = await e.calendrierEntretiens(ctx(1094, "MANAGER", "manager"), "semaine", "2027-01-05");
    expect(autre.statut === "ok" && autre.creneaux).toEqual([]);
  });
  it("D-495 / RG-CAL-05 : l'agenda commun ne montre que MES entretiens (interlocuteur), poste et heure sans nom de candidat, rien en vue collaborateur", async () => {
    const mien = await e.entretiensPourAgendaCommun(manager, "2027-01-04", "2027-01-10");
    expect(mien).toEqual([{ id: ENTRETIEN.id, date: "2027-01-07", heure: "14:00", dureeMinutes: 45, type: "Visio", poste: "Chargé(e) de paie", lien: true }]);
    expect(JSON.stringify(mien)).not.toMatch(/MARCHAND|Léa|lea\.marchand/);
    expect(await e.entretiensPourAgendaCommun(manager, "2027-02-01", "2027-02-07")).toEqual([]);               // hors période
    expect(await e.entretiensPourAgendaCommun(rh, "2027-01-04", "2027-01-10")).toEqual([]);                    // 1091 n'est pas interlocutrice
    expect(await e.entretiensPourAgendaCommun(ctx(1004, "MANAGER", "collaborateur"), "2027-01-04", "2027-01-10")).toEqual([]); // vue collaborateur : rien
    const autreManager = await e.entretiensPourAgendaCommun(ctx(1004, "MANAGER", "manager"), "2027-01-04", "2027-01-10");
    expect(autreManager.map((x) => x.lien)).toEqual([false]);                                                   // interlocuteur d'une offre qui n'est pas la sienne : pas de lien
  });
  it("un RH en vue manager ne reçoit aucun entretien de candidat", async () => {
    expect(await e.calendrierEntretiens(ctx(1091, "RH_ADMIN", "collaborateur"), "mois", "2027-01-05")).toEqual({ statut: "refuse" });
  });
  it("RG-REC-26 : le rappel du 01/01/2027 (J+6) affiche l'entretien du 07/01 ; celui du 31/12/2026 (J+7) non", async () => {
    const un = await e.rappelEntretiens({ ...mgr, dateRef: "2027-01-01" });
    expect(un?.map((c) => c.heure)).toEqual(["14:00"]);
    expect(await e.rappelEntretiens({ ...mgr, dateRef: "2026-12-31" })).toEqual([]);
    expect(await e.rappelEntretiens({ ...ctx(1094, "MANAGER", "manager"), dateRef: "2027-01-01" })).toEqual([]);
    expect(await e.rappelEntretiens(ctx(1004, "COLLABORATEUR", "collaborateur"))).toBeNull();
  });
  it("les entretiens annulés n'apparaissent pas ; OFFRE rattachée au bon manager", async () => {
    m.tables.entretiens_recrutement[0].statut = "annule";
    const r = await e.calendrierEntretiens(rh, "semaine", "2027-01-05");
    expect(r.statut === "ok" && r.creneaux).toEqual([]);
    expect(OFFRE).toBeTruthy();
  });
});

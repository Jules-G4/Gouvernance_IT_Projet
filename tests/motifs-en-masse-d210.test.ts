// D-210 : précision en masse des motifs de refus : liste (offres que la personne gère), droits carte par carte, motif de la liste fermée, 200 au plus
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, OFFRE, type Monde } from "./aides-recrutement";

let m: Monde;
let mm: typeof import("@/lib/recrutement/motifs-en-masse");
const MOI = ctx(1091, "RH_ADMIN", "rh");
const AUTRE = ctx(1012, "RH_ADMIN", "rh");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  Object.assign(m.tables.candidatures[0], { colonne: "Refusé", motif_refus: "Motif à préciser", refuse_le: "2026-12-10T10:00:00Z" });
  m.tables.historique_candidature = [{ candidature_id: CARTE, colonne_depart: "Nouveau", colonne_arrivee: "Présélectionné" }, { candidature_id: CARTE, colonne_depart: "Présélectionné", colonne_arrivee: "Refusé" }];
  brancher(m);
  mm = await import("@/lib/recrutement/motifs-en-masse");
});

describe("D-219 : refus d'une offre (avec ou sans motif)", () => {
  it("la personne RH qui gère l'offre voit ses refus, sans motif (null) ou avec motif, et l'étape la plus avancée atteinte", async () => {
    const r = await mm.refusDeLOffre(MOI, OFFRE);
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.offre).toEqual({ id: OFFRE, intitule: "Chargé(e) de paie" });
    expect(r.lignes).toHaveLength(1);
    expect(r.lignes[0]).toMatchObject({ id: CARTE, motif: null, etapeAtteinte: "Présélectionné" });
    expect(r.motifs).toContain("Autre candidat retenu");
    expect(r.motifs).not.toContain("Motif à préciser");
  });
  it("un refus déjà motivé porte son motif", async () => {
    m.tables.candidatures[0].motif_refus = "Autre candidat retenu";
    const r = await mm.refusDeLOffre(MOI, OFFRE);
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.lignes[0].motif).toBe("Autre candidat retenu");
  });
  it("une autre personne RH (offre qu'elle ne gère pas), un manager ou un identifiant mal formé reçoivent le refus neutre", async () => {
    expect(await mm.refusDeLOffre(AUTRE, OFFRE)).toEqual({ statut: "refuse" });
    expect(await mm.refusDeLOffre(ctx(1002, "MANAGER", "manager"), OFFRE)).toEqual({ statut: "refuse" });
    expect(await mm.refusDeLOffre(MOI, "pas-un-id")).toEqual({ statut: "refuse" });
  });
});

describe("D-210 : précision en masse", () => {
  it("applique le motif à la sélection (une précision par candidature, tracée par la base)", async () => {
    const r = await mm.preciserEnMasse(MOI, [CARTE], "Autre candidat retenu", " Poste pourvu en interne ");
    expect(r).toEqual({ statut: "ok", faites: 1, ignorees: 0 });
    const appel = m.appels.find((a) => a.nom === "rec_preciser_motif");
    expect(appel?.args).toMatchObject({ p_carte: CARTE, p_motif: "Autre candidat retenu", p_commentaire: "Poste pourvu en interne" });
  });
  it("une autre personne RH ne peut pas préciser le motif d'une candidature d'une offre qu'elle ne gère pas : ignorée, base non appelée", async () => {
    const r = await mm.preciserEnMasse(AUTRE, [CARTE], "Autre", "");
    expect(r).toEqual({ statut: "ok", faites: 0, ignorees: 1 });
    expect(m.appels.filter((a) => a.nom === "rec_preciser_motif")).toEqual([]);
  });
  it("refuse : motif absent de la liste ou provisoire, sélection vide, trop grande ou mal formée, commentaire trop long ; manager : refus neutre", async () => {
    expect(await mm.preciserEnMasse(MOI, [CARTE], "Motif à préciser", "")).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect(await mm.preciserEnMasse(MOI, [CARTE], "Inventé", "")).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect(await mm.preciserEnMasse(MOI, [], "Autre", "")).toMatchObject({ code: "REC_MASSE_SELECTION" });
    expect(await mm.preciserEnMasse(MOI, ["pas-un-id"], "Autre", "")).toMatchObject({ code: "REC_MASSE_SELECTION" });
    expect(await mm.preciserEnMasse(MOI, [CARTE, CARTE], "Autre", "")).toMatchObject({ code: "REC_MASSE_SELECTION" });
    expect(await mm.preciserEnMasse(MOI, Array.from({ length: 201 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`), "Autre", "")).toMatchObject({ code: "REC_MASSE_SELECTION" });
    expect(await mm.preciserEnMasse(MOI, [CARTE], "Autre", "x".repeat(256))).toMatchObject({ code: "REC_COMMENTAIRE_LONG" });
    expect(await mm.preciserEnMasse(ctx(1002, "MANAGER", "manager"), [CARTE], "Autre", "")).toEqual({ statut: "refuse" });
    expect(m.appels.filter((a) => a.nom === "rec_preciser_motif")).toEqual([]);
  });
});

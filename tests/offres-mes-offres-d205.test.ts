// D-205 : le RH ne modifie, ne publie, n'annule et ne rouvre que SES offres (créées par lui) ; il consulte les autres. Contrôlé côté serveur.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, OFFRE, type Monde } from "./aides-recrutement";

let m: Monde;
let o: typeof import("@/lib/recrutement/offres");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.collaborateurs = [{ id_collaborateur: 1002, profil_acces: "MANAGER", code_service: "RH", date_embauche: "2015-01-01", date_fin_contrat: null }];
  brancher(m);
  o = await import("@/lib/recrutement/offres");
});
const complet = { intitule: "Chargé(e) de paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: "SIRH", idManager: "1002", dateCloture: "2027-01-29" };
const AUTRE_RH = ctx(1012, "RH_ADMIN", "rh"); // une autre personne du service RH
const MOI_RH = ctx(1091, "RH_ADMIN", "rh"); // créatrice de l'offre de test

describe("D-205 : offres à moi, offres à consulter", () => {
  it("une autre personne RH ne peut ni modifier, ni publier, ni annuler, ni rouvrir l'offre : refus neutre, base non appelée", async () => {
    expect(await o.enregistrerOffre(AUTRE_RH, OFFRE, complet)).toEqual({ statut: "refuse" });
    expect(await o.publierOffre(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(await o.annulerOffre(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(await o.rouvrirOffre(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(await o.offrePourEdition(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(m.appels.filter((a) => /rec_(enregistrer|publier|annuler|rouvrir)_offre/.test(a.nom))).toEqual([]);
  });
  it("la créatrice garde la main ; chacun peut dupliquer une offre en consultation (la copie est la sienne)", async () => {
    m.reponses.rec_enregistrer_offre = { ok: true, id: OFFRE };
    m.reponses.rec_dupliquer_offre = { ok: true, id: "30000000-0000-4000-8000-000000000009" };
    expect((await o.enregistrerOffre(MOI_RH, OFFRE, complet)).statut).toBe("ok");
    expect((await o.dupliquerOffre(AUTRE_RH, OFFRE)).statut).toBe("ok");
  });
  it("la liste dit pour chaque offre si elle est à moi (RH seulement)", async () => {
    const mine = await o.listeOffres(MOI_RH);
    const autre = await o.listeOffres(AUTRE_RH);
    if (mine.statut !== "ok" || autre.statut !== "ok") throw new Error("liste");
    expect(mine.offres[0].mienne).toBe(true);
    expect(autre.offres[0].mienne).toBe(false);
  });
});

describe("D-206 : offres des autres personnes du service RH en lecture seule, fiches candidats ouvertes", () => {
  it("l'autre RH ouvre le tableau et la fiche (lecture) ; le tableau se dit « autrui » et n'est pas ouvert à l'écriture", async () => {
    const c = await import("@/lib/recrutement/candidats");
    const f = await import("@/lib/recrutement/fiche");
    const k = await c.kanbanDe(AUTRE_RH, OFFRE);
    if (k.statut !== "ok") throw new Error("kanban");
    expect(k.kanban).toMatchObject({ autrui: true, ouverte: false, estRh: true });
    expect((await f.ficheCandidat(AUTRE_RH, CARTE)).statut).toBe("ok");
    const mien = await c.kanbanDe(MOI_RH, OFFRE);
    if (mien.statut !== "ok") throw new Error("kanban");
    expect(mien.kanban.ouverte).toBe(true);
    expect(mien.kanban.autrui).toBeUndefined();
  });
  it("l'autre RH ne peut ni déplacer, ni refuser, ni saisir, ni noter, ni retirer un refus : refus neutre, base non appelée", async () => {
    const c = await import("@/lib/recrutement/candidats");
    const f = await import("@/lib/recrutement/fiche");
    expect(await c.deplacerCarte(AUTRE_RH, CARTE, { depuis: "Nouveau", vers: "Présélectionné" })).toEqual({ statut: "refuse" });
    expect(await c.deplacerCarte(AUTRE_RH, CARTE, { depuis: "Nouveau", vers: "Refusé", motif: "Autre" })).toEqual({ statut: "refuse" });
    expect(await c.saisirCandidat(AUTRE_RH, OFFRE, { nom: "X", prenom: "Y", email: "x@example.org", source: "Autre" })).toEqual({ statut: "refuse" });
    expect(await f.ajouterNote(AUTRE_RH, CARTE, "note", null)).toEqual({ statut: "refuse" });
    expect(await f.retirerRefus(AUTRE_RH, CARTE, "motif")).toEqual({ statut: "refuse" });
    expect(m.appels.filter((a) => /rec_(deplacer|creer_candidature|ajouter_note|annuler_refus)/.test(a.nom))).toEqual([]);
  });
});

describe("D-206 : les droits RGPD du candidat ne dépendent pas de l'offre", () => {
  it("effacement, rectification et effacement du CV ne sont pas des actions d'écriture réservées à la créatrice", async () => {
    const { ACTIONS_ECRITURE_OFFRE } = await import("@/lib/recrutement/contexte");
    for (const a of ["effacement_carriere", "rectification_carriere", "cv_efface_carriere"]) expect(ACTIONS_ECRITURE_OFFRE.has(a), a).toBe(false);
    for (const a of ["kanban_mouvement", "note_ecriture", "entretien_ecriture", "candidat_saisie", "refus_retrait"]) expect(ACTIONS_ECRITURE_OFFRE.has(a), a).toBe(true);
  });
});

/**
 * D-249 : notifications au manager sur la décision du RH (demande de recrutement) ; périmètre = session (RG-REC-DEM-05).
 */
import { describe, expect, it } from "vitest";
import { ligneDecisionDemande } from "@/lib/accueil-faire-maintenant";
import { readFileSync } from "node:fs";
import { decisionsRecentesDemandes, demandeDeOffre } from "@/lib/recrutement/demandes";
import type { CtxRec } from "@/lib/recrutement/contexte";

describe("D-249 notifications de décision", () => {
  it("acceptée : message de félicitations, information", () => {
    const l = ligneDecisionDemande({ id: "a", intitule: "Chargé SIRH", statut: "acceptee", motif: null });
    expect(l.texte).toBe("Félicitations ! Ta demande de recrutement « Chargé SIRH » a été acceptée : le service RH prépare l'offre, elle apparaîtra dans Mes offres une fois publiée.");
    expect(l.information).toBe(true);
  });
  it("refusée : motif repris, tâche prioritaire", () => {
    const l = ligneDecisionDemande({ id: "b", intitule: "Chargé SIRH", statut: "refusee", motif: "Budget gelé" });
    expect(l.texte).toBe("Ta demande de recrutement « Chargé SIRH » a été refusée : Budget gelé");
    expect(l.information).toBeUndefined();
  });
  it("RH ou vue collaborateur : aucune notification (pas de lecture)", async () => {
    const rh = { moi: { id: 1, profil: "RH_ADMIN" }, vue: "rh", estRh: true } as unknown as CtxRec;
    const collab = { moi: { id: 2, profil: "MANAGER" }, vue: "collaborateur", estRh: false } as unknown as CtxRec;
    expect(await decisionsRecentesDemandes(rh)).toEqual([]);
    expect(await decisionsRecentesDemandes(collab)).toEqual([]);
  });
});

describe("D-251 lien demande ↔ offre", () => {
  const OFFRE = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
  it("collaborateur, manager en vue collaborateur ou identifiant invalide : aucun lien, aucune lecture", async () => {
    const collab = { moi: { id: 2, profil: "COLLABORATEUR" }, vue: "collaborateur", estRh: false } as unknown as CtxRec;
    const mgrCollab = { moi: { id: 3, profil: "MANAGER" }, vue: "collaborateur", estRh: false } as unknown as CtxRec;
    const rh = { moi: { id: 1, profil: "RH_ADMIN" }, vue: "rh", estRh: true } as unknown as CtxRec;
    expect(await demandeDeOffre(collab, OFFRE)).toBeNull();
    expect(await demandeDeOffre(mgrCollab, OFFRE)).toBeNull();
    expect(await demandeDeOffre(rh, "pas-un-id")).toBeNull();
  });
  it("le manager n'est relié qu'à SA demande ; « Voir l'offre » masqué au manager tant que l'offre est en brouillon", () => {
    const src = readFileSync("src/lib/recrutement/demandes.ts", "utf8");
    expect(src).toContain('if (!ctx.estRh) q = q.eq("id_manager", ctx.moi.id);');
    const ui = readFileSync("src/components/recrutement/DemandesClient.tsx", "utf8");
    expect(ui).toContain('(rh || d.offreStatut !== "brouillon")');
    expect(ui).toContain("Voir l&apos;offre");
  });
});

/**
 * D-249 : notifications au manager sur la décision du RH (demande de recrutement) ; périmètre = session (RG-REC-DEM-05).
 */
import { describe, expect, it } from "vitest";
import { ligneDecisionDemande } from "@/lib/accueil-faire-maintenant";
import { decisionsRecentesDemandes } from "@/lib/recrutement/demandes";
import type { CtxRec } from "@/lib/recrutement/contexte";

describe("D-249 notifications de décision", () => {
  it("acceptée : message de félicitations, information", () => {
    const l = ligneDecisionDemande({ id: "a", intitule: "Chargé SIRH", statut: "acceptee", motif: null });
    expect(l.texte).toBe("Félicitations ! Ta demande de recrutement « Chargé SIRH » a été acceptée : l'offre est en préparation.");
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

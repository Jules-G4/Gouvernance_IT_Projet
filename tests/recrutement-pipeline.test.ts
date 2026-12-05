/** RG-REC-117 : « Mon pipeline » (règles pures) et droit (RH en vue RH seulement). */
import { describe, expect, it, vi } from "vitest";
import { actionAFaire, actionPipeline, compterActions, trierPipeline } from "@/lib/recrutement/pipeline-regles";

const J = "2026-12-05";

describe("RG-REC-117 : prochaine action", () => {
  it("Nouveau → à trier ; Présélectionné → entretien à planifier", () => {
    expect(actionPipeline({ colonne: "Nouveau", joursEtape: 1, entretien: null }, J)).toBe("trier");
    expect(actionPipeline({ colonne: "Présélectionné", joursEtape: 1, entretien: null }, J)).toBe("planifier");
  });
  it("Entretien planifié : passé → à débriefer ; à venir → entretien à venir ; aucun → à planifier", () => {
    expect(actionPipeline({ colonne: "Entretien planifié", joursEtape: 3, entretien: "2026-12-04" }, J)).toBe("debriefer");
    expect(actionPipeline({ colonne: "Entretien planifié", joursEtape: 3, entretien: "2026-12-05" }, J)).toBe("entretien_a_venir");
    expect(actionPipeline({ colonne: "Entretien planifié", joursEtape: 3, entretien: null }, J)).toBe("planifier");
  });
  it("Offre envoyée : au-delà de 7 j (RG-REC-116) → à relancer, sinon réponse attendue", () => {
    expect(actionPipeline({ colonne: "Offre envoyée", joursEtape: 8, entretien: null }, J)).toBe("relancer");
    expect(actionPipeline({ colonne: "Offre envoyée", joursEtape: 7, entretien: null }, J)).toBe("reponse_attendue");
  });
  it("actions à faire : débriefer, trier, planifier, relancer ; les attentes n'en sont pas", () => {
    expect(actionAFaire("relancer")).toBe(true);
    expect(actionAFaire("entretien_a_venir")).toBe(false);
    expect(actionAFaire("reponse_attendue")).toBe(false);
  });
});

describe("RG-REC-117 : ordre et compteurs", () => {
  const l = (action: Parameters<typeof actionAFaire>[0], joursEtape: number, nom: string) => ({ action, joursEtape, nom, prenom: "A" });
  it("rang de l'action, puis ancienneté décroissante, puis nom", () => {
    const t = trierPipeline([l("reponse_attendue", 30, "Z"), l("trier", 2, "B"), l("trier", 9, "C"), l("debriefer", 1, "D")]);
    expect(t.map((x) => x.nom)).toEqual(["D", "C", "B", "Z"]);
  });
  it("compteurs dans l'ordre des actions, vides omis", () => {
    expect(compterActions([l("trier", 1, "a"), l("trier", 1, "b"), l("relancer", 9, "c")])).toEqual([{ action: "trier", nombre: 2 }, { action: "relancer", nombre: 1 }]);
  });
});

vi.mock("@/lib/recrutement/contexte", () => ({
  admin: () => { throw new Error("aucune lecture attendue"); },
  refuse: { statut: "refuse" },
  tracerRefus: vi.fn(async () => {}),
}));

describe("RG-REC-117 : droits (contrôle serveur)", () => {
  it("manager, collaborateur, RH hors vue RH : refus neutre, tracé, sans aucune lecture", async () => {
    const { monPipeline } = await import("@/lib/recrutement/pipeline");
    const { tracerRefus } = await import("@/lib/recrutement/contexte");
    for (const [profil, vue] of [["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "manager"]] as const) {
      const ctx = { moi: { id: 1, profil, prenom: "A", nom: "B" }, vue, dateRef: J, libelle: "A B", estRh: false };
      expect(await monPipeline(ctx as never)).toEqual({ statut: "refuse" });
    }
    expect(tracerRefus).toHaveBeenCalledTimes(3);
  });
});

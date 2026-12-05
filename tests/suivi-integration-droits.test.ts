// RG-REC-124 (D-291) : droits du suivi d'intégration (contrôle serveur).
import { describe, expect, it, vi } from "vitest";

const appels: string[] = [];
vi.mock("@/lib/recrutement/contexte", () => ({
  admin: () => { throw new Error("aucune lecture attendue"); },
  rpc: async (nom: string) => { appels.push(nom); return { ok: true }; },
  refuse: { statut: "refuse" },
  echec: (code: string) => ({ statut: "echec", code, message: code }),
  idOpaque: (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v),
  tracerRefus: async () => { appels.push("refus"); },
}));
const { marquerPointIntegration, repondreQuestionnaire } = await import("@/lib/recrutement/suivi-integration");
const ctx = (estRh: boolean) => ({ moi: { id: 1002, profil: "MANAGER", prenom: "P", nom: "N" }, vue: "manager", dateRef: "2026-12-05", libelle: "P N", estRh }) as never;
const ID = "10000000-0000-4000-8000-000000000001";

describe("RG-REC-124 : droits", () => {
  it("J+60 / J+90 : refus tracé hors RH_ADMIN en vue RH, aucune écriture", async () => {
    appels.length = 0;
    expect(await marquerPointIntegration(ctx(false), ID, "j60", true)).toEqual({ statut: "refuse" });
    expect(appels).toEqual(["refus"]);
  });
  it("RH : jalon, identifiant et booléen contrôlés avant l'appel SQL", async () => {
    appels.length = 0;
    expect(await marquerPointIntegration(ctx(true), ID, "j30", true)).toMatchObject({ code: "REC_ERREUR" });
    expect(await marquerPointIntegration(ctx(true), "x", "j60", true)).toMatchObject({ code: "REC_ERREUR" });
    expect(await marquerPointIntegration(ctx(true), ID, "j90", true)).toEqual({ statut: "ok" });
    expect(appels).toEqual(["rec_marquer_point_integration"]);
  });
  it("questionnaire : l'identifiant vient de la session ; valeurs hors échelle refusées avant la base", async () => {
    appels.length = 0;
    expect(await repondreQuestionnaire(ctx(false), [4, 4, 4, 4, 9], "")).toMatchObject({ code: "REC_QUESTIONNAIRE_VALEUR" });
    expect(await repondreQuestionnaire(ctx(false), [4, 4, 4, 4, 4], "")).toEqual({ statut: "ok" });
    expect(appels).toEqual(["rec_repondre_questionnaire"]);
  });
});

// D-299 : création de la fiche et du compte puis envoi automatique des accès (arrivée à venir), sans second geste du RH.
import { describe, expect, it, vi } from "vitest";

let creation: Record<string, unknown> = { statut: "ok", id: 1101, actif: false, arrivee: "2027-02-01", avertissements: [] };
let envoi: Record<string, unknown> | Error = { statut: "ok", mode: "demo" };
const appels: string[] = [];
vi.mock("@/lib/recrutement/onboarding", () => ({ creerCollaborateur: async () => { appels.push("creation"); return creation; } }));
vi.mock("@/lib/recrutement/arrivee", () => ({ envoyerAcces: async () => { appels.push("acces"); if (envoi instanceof Error) throw envoi; return envoi; } }));
const { creerEtEnvoyerAcces } = await import("@/lib/recrutement/embauche");
const ctx = {} as never;

describe("D-299 : intégration en une étape", () => {
  it("arrivée à venir : accès envoyés juste après la création", async () => {
    appels.length = 0;
    expect(await creerEtEnvoyerAcces(ctx, "o", {})).toMatchObject({ statut: "ok", id: 1101, acces: "demo" });
    expect(appels).toEqual(["creation", "acces"]);
  });
  it("arrivée atteinte : aucun envoi (accès normaux)", async () => {
    appels.length = 0; creation = { ...creation, actif: true };
    expect(await creerEtEnvoyerAcces(ctx, "o", {})).toMatchObject({ acces: "sans_objet" });
    expect(appels).toEqual(["creation"]);
    creation = { ...creation, actif: false };
  });
  it("échec d'envoi : la création reste, le RH est prévenu", async () => {
    envoi = { statut: "echec", code: "ONB_ENVOI" };
    expect(await creerEtEnvoyerAcces(ctx, "o", {})).toMatchObject({ statut: "ok", acces: "echec" });
    envoi = new Error("réseau");
    expect(await creerEtEnvoyerAcces(ctx, "o", {})).toMatchObject({ statut: "ok", acces: "echec" });
  });
  it("création refusée ou en échec : rien n'est envoyé", async () => {
    appels.length = 0; creation = { statut: "refuse" };
    expect(await creerEtEnvoyerAcces(ctx, "o", {})).toEqual({ statut: "refuse" });
    expect(appels).toEqual(["creation"]);
  });
});

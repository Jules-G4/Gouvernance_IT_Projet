// D-358 : « reste à faire » du dossier d'arrivée (présentation de l'état existant)
import { describe, expect, it } from "vitest";
import { resteAFaireDossier } from "@/lib/recrutement/reste-a-faire-dossier";

const base = { statut: "non_transmis" as const, accesEnvoyeLe: null, infosConfirmees: false, pieces: [{ libelle: "Pièce d'identité", present: false }, { libelle: "RIB", present: true }] };
describe("reste à faire du dossier (D-358)", () => {
  it("non transmis : accès, informations, pièces manquantes, puis transmission", () => {
    const r = resteAFaireDossier(base);
    expect(r[0]).toMatch(/Envoyer l'accès/);
    expect(r.join(" ")).toMatch(/Pièce d'identité/);
    expect(r.join(" ")).not.toMatch(/RIB/);
  });
  it("accès envoyé et tout confirmé : plus que la transmission", () => {
    expect(resteAFaireDossier({ ...base, accesEnvoyeLe: "2026-12-01", infosConfirmees: true, pieces: [] })).toEqual(["La personne transmet son dossier, puis enregistrer la DPAE"]);
  });
  it("transmis : enregistrer la DPAE ; DPAE faite : rien", () => {
    expect(resteAFaireDossier({ ...base, statut: "transmis" })).toHaveLength(1);
    expect(resteAFaireDossier({ ...base, statut: "dpae_faite" })).toEqual([]);
  });
});

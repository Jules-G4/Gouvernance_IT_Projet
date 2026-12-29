/** Réglage du compteur N+1 par le RH (RG-GTA-226, D-713). */
import { describe, expect, it } from "vitest";
import { lireCompteurN1, reglerCompteurN1, type ContexteN1, type DepotN1 } from "@/lib/temps-travail/n1";

function ctx(profil: string, vue: "rh" | "manager" | "collaborateur", id = 1014) {
  const appels: unknown[] = [];
  const depot: DepotN1 = {
    async actif(i) { return i !== 1006; },
    async lire() { return -2.5; },
    async regler(a) { appels.push(a); return { ok: true }; },
  };
  return { c: { moi: { id, profil, prenom: "A", nom: "B" }, vue, dateRef: "2026-12-29", depot } as unknown as ContexteN1, appels };
}

describe("RG-GTA-226 : compteur N+1", () => {
  it("le RH en vue RH lit et règle ; la valeur est arrondie et tracée avec l'auteur", async () => {
    const { c, appels } = ctx("RH_ADMIN", "rh");
    expect(await lireCompteurN1(c, 1001)).toBe(-2.5);
    expect(await reglerCompteurN1(c, 1001, "-3,5", "Régularisation")).toEqual({ statut: "ok", valeur: -3.5 });
    expect(appels).toHaveLength(1);
  });
  it("refus : manager, collaborateur, RH en vue collaborateur, soi-même, personne inactive", async () => {
    for (const [p, v] of [["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "collaborateur"]] as const) {
      const { c, appels } = ctx(p, v);
      expect(await lireCompteurN1(c, 1001)).toBeNull();
      expect(await reglerCompteurN1(c, 1001, "1", "x")).toEqual({ statut: "refuse" });
      expect(appels).toHaveLength(0);
    }
    const { c } = ctx("RH_ADMIN", "rh");
    expect(await reglerCompteurN1(c, 1014, "1", "x")).toEqual({ statut: "refuse" });
    expect(await reglerCompteurN1(c, 1006, "1", "x")).toEqual({ statut: "refuse" });
  });
  it("valeur hors −60..60, non numérique ou motif vide : échec, rien d'écrit", async () => {
    const { c, appels } = ctx("RH_ADMIN", "rh");
    for (const [v, m] of [["61", "x"], ["abc", "x"], ["2", "  "], ["2", "x".repeat(256)]] as const) expect((await reglerCompteurN1(c, 1001, v, m)).statut).toBe("echec");
    expect(appels).toHaveLength(0);
  });
});

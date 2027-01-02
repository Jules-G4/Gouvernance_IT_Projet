// D-714 (ANO-SES-01) : se déconnecter ou expirer ne ferme que la session du navigateur concerné ; un onglet oublié ne coupe pas un onglet utilisé.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DUREE_INACTIVITE_MS, resteAvantDeconnexion } from "@/lib/session-constantes";

describe("D-714 : déconnexion locale", () => {
  it.each(["src/proxy.ts", "src/app/deconnexion/route.ts", "src/app/connexion/actions.ts"])("%s : aucun signOut global", (f) => {
    const appels = readFileSync(f, "utf8").match(/auth\.signOut\([^)]*\)/g) ?? [];
    expect(appels.length).toBeGreaterThan(0);
    for (const a of appels) expect(a).toBe('auth.signOut({ scope: "local" })');
  });
});

describe("D-714 : inactivité partagée entre onglets (30 minutes, D-038)", () => {
  const t = 1_800_000_000_000;
  it("un autre onglet actif il y a 10 minutes repousse de 20 minutes", () => expect(resteAvantDeconnexion(t - 600_000, t)).toBe(DUREE_INACTIVITE_MS - 600_000));
  it("aucune action depuis 30 minutes : déconnexion", () => expect(resteAvantDeconnexion(t - DUREE_INACTIVITE_MS, t)).toBe(0));
  it("valeur absente ou dans le futur : déconnexion", () => {
    expect(resteAvantDeconnexion(0, t)).toBe(0);
    expect(resteAvantDeconnexion(t + 1000, t)).toBe(0);
  });
});

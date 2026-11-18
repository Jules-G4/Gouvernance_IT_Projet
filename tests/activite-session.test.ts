/**
 * Déconnexion après 30 minutes sans action, non contournable (D-038 point 14, QR-16 ; RG-GTA-29 ; ANO-006).
 */
import { describe, expect, it } from "vitest";
import { fabriquerActivite, verifierActivite } from "@/lib/activite";

const CLE = "cle-de-test-secrete";
const T0 = 1_800_000_000_000;
const MIN = 60_000;

describe("Date d'activité signée (QR-16)", () => {
  // QR-16 : moins de 30 minutes, la session continue
  it("valide à 29 minutes", async () => {
    const c = await fabriquerActivite(T0, "u1", CLE);
    expect(await verifierActivite(c, "u1", T0 + 29 * MIN, CLE)).toBe("valide");
  });

  // QR-16 : plus de 30 minutes, la session est fermée
  it("expirée à 31 minutes", async () => {
    const c = await fabriquerActivite(T0, "u1", CLE);
    expect(await verifierActivite(c, "u1", T0 + 31 * MIN, CLE)).toBe("expiree");
  });

  // ANO-006 : supprimer le cookie ne contourne plus l'expiration
  it("cookie supprimé : session fermée", async () => {
    expect(await verifierActivite(undefined, "u1", T0, CLE)).toBe("invalide");
    expect(await verifierActivite("", "u1", T0, CLE)).toBe("invalide");
  });

  // ANO-006 : on ne peut pas rajeunir la date à la main
  it("date modifiée à la main : invalide", async () => {
    const c = await fabriquerActivite(T0, "u1", CLE);
    const sig = c.split(".")[1];
    expect(await verifierActivite(`${T0 + 40 * MIN}.${sig}`, "u1", T0 + 41 * MIN, CLE)).toBe("invalide");
    expect(await verifierActivite(String(T0 + 40 * MIN), "u1", T0 + 41 * MIN, CLE)).toBe("invalide");
  });

  // ANO-006 : la date d'une autre personne ne sert pas
  it("cookie d'une autre personne : invalide", async () => {
    const c = await fabriquerActivite(T0, "u1", CLE);
    expect(await verifierActivite(c, "u2", T0 + MIN, CLE)).toBe("invalide");
  });

  // ANO-006 : date dans le futur = falsifiée
  it("date dans le futur : invalide", async () => {
    const c = await fabriquerActivite(T0 + 10 * MIN, "u1", CLE);
    expect(await verifierActivite(c, "u1", T0, CLE)).toBe("invalide");
  });

  // Environnement sans clé : pas de signature, mais cookie absent = fermé
  it("sans clé : valeur simple acceptée, absence refusée", async () => {
    const c = await fabriquerActivite(T0, "u1", "");
    expect(await verifierActivite(c, "u1", T0 + MIN, "")).toBe("valide");
    expect(await verifierActivite(undefined, "u1", T0, "")).toBe("invalide");
  });
});

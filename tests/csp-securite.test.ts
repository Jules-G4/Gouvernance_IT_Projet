/**
 * Content-Security-Policy globale et en-têtes de sécurité (SEC-12, D-465, CT-SEC-05).
 */
import { describe, expect, it } from "vitest";
import config from "../next.config";
import { construireCsp } from "@/lib/csp";

const entetes = async (chemin: string) => {
  const regles = await config.headers!();
  const res = new Map<string, string>();
  // Next applique les règles dans l'ordre : la dernière valeur d'une même clé l'emporte
  for (const r of regles) if (r.source === "/:path*" || r.source === chemin) for (const h of r.headers) res.set(h.key, h.value);
  return res;
};

describe("CSP (SEC-12)", () => {
  it("aucune ressource externe, aucun objet, formulaires et base d'adresse limités au site, pas d'intégration", () => {
    const c = construireCsp();
    for (const d of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "connect-src 'self'"]) expect(c).toContain(d);
    expect(c).not.toMatch(/https?:|\*/);
    expect(c).not.toContain("unsafe-eval");
  });
  it("l'évaluation de code n'est permise qu'en développement", () => {
    expect(construireCsp({ dev: true })).toContain("'unsafe-eval'");
  });
  it("l'aperçu de CV peut être intégré par le site lui-même", () => {
    expect(construireCsp({ cadre: "self" })).toContain("frame-ancestors 'self'");
  });
});

describe("En-têtes de next.config (CT-SEC-05)", () => {
  it("toutes les pages : CSP, HSTS, Permissions-Policy, nosniff, DENY", async () => {
    const h = await entetes("/");
    expect(h.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(h.get("Strict-Transport-Security")).toMatch(/max-age=\d+/);
    expect(h.get("Permissions-Policy")).toContain("camera=()");
    expect(h.get("X-Content-Type-Options")).toBe("nosniff");
    expect(h.get("X-Frame-Options")).toBe("DENY");
  });
  it("site carrière public : la CSP complète reste appliquée (et pas seulement frame-ancestors)", async () => {
    expect((await entetes("/carrieres/:path*")).get("Content-Security-Policy")).toContain("script-src 'self'");
  });
  it("aperçu de CV : intégration par le site seulement", async () => {
    const h = await entetes("/recrutement/cv/:id");
    expect(h.get("Content-Security-Policy")).toContain("frame-ancestors 'self'");
    expect(h.get("X-Frame-Options")).toBe("SAMEORIGIN");
  });
});

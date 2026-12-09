/**
 * Tests de bout en bout (E2E) dans un vrai navigateur — skill `.claude/skills/qa-e2e`.
 *
 * - Cible : E2E_BASE_URL (par défaut l'URL publique de production).
 * - Comptes : ceux du README ; mot de passe lu dans E2E_MOT_DE_PASSE (jamais écrit dans le code).
 * - Par défaut, la suite est en LECTURE SEULE : elle n'écrit rien en base (données de soutenance protégées).
 *   Les scénarios qui écrivent ne tournent qu'avec E2E_ECRITURE=1 ET une cible qui n'est pas la production
 *   (voir tests/e2e/outils.ts, `ecritureAutorisee`).
 * - Deux formats imposés par le CDC §11 : écran 13 pouces et tablette.
 */
import { defineConfig, devices } from "@playwright/test";

export const URL_PRODUCTION = "https://gouvernance-it-projet.vercel.app";

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 2, // prod partagée : on reste léger
  retries: 0,
  // D-360 : en CI (workflow manuel), rapport HTML + captures et traces des seuls échecs, publiés en artifacts
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? URL_PRODUCTION,
    trace: process.env.CI ? "retain-on-failure" : "off",
    screenshot: process.env.CI ? "only-on-failure" : "off",
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
  },
  projects: [
    { name: "ecran-13-pouces", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "tablette", use: { ...devices["iPad (gen 7) landscape"], browserName: "chromium" } },
  ],
});

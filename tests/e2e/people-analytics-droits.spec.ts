/**
 * People analytics (D-267) : droits et ancienne adresse des statistiques. LECTURE SEULE.
 * RH 1091 : accès aux 3 onglets ; manager 1002 et collaborateur 1004 : « Accès refusé » (URL directe, ancienne adresse comprise).
 */
import { expect, test } from "@playwright/test";
import { attendreAccesRefuse, seConnecter } from "./outils";

const ADRESSES = ["/people-analytics", "/people-analytics?onglet=recrutement", "/people-analytics?onglet=insights", "/recrutement/statistiques"];

test.describe("People analytics : droits", () => {
  test("anonyme : renvoyé vers la connexion", async ({ page }) => {
    await page.goto("/people-analytics");
    await expect(page).toHaveURL(/\/connexion/);
  });

  for (const compte of ["manager", "collaborateur"] as const) {
    test(`${compte} : refusé sur toutes les adresses`, async ({ page }) => {
      await seConnecter(page, compte);
      for (const a of ADRESSES) {
        await page.goto(a);
        await attendreAccesRefuse(page);
      }
    });
  }

  test("RH_ADMIN : les 3 onglets s'ouvrent, l'ancienne adresse redirige, plus d'onglet Statistiques ni de bloc sur l'accueil", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics");
    await expect(page.getByRole("heading", { level: 1, name: "People analytics" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Sections de People analytics" }).getByRole("link", { name: "Talent" })).toBeVisible(); // D-620
    await page.goto("/people-analytics?onglet=recrutement");
    await expect(page.getByRole("navigation", { name: "Vues de Talent" }).getByRole("link", { name: "Recrutement" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Statistiques de recrutement" })).toBeVisible();
    await page.goto("/people-analytics?onglet=insights");
    await expect(page.getByRole("heading", { level: 1, name: "People analytics" })).toBeVisible();
    await page.goto("/recrutement/statistiques");
    await expect(page).toHaveURL(/\/people-analytics\?onglet=talent/);
    await page.goto("/recrutement");
    await expect(page.getByRole("link", { name: "Statistiques", exact: true })).toHaveCount(0);
  });
});

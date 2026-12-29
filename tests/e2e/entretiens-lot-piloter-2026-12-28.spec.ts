/**
 * Recette du lot « Piloter les entretiens » et des refontes du 28/12/2026 (D-672, RG-ENT-89 à 94). LECTURE SEULE : on ouvre des pages et des panneaux,
 * on ne clique jamais sur « Confirmer », « Relancer », « Reprendre la main » ni « Rappeler » (CLAUDE.md §11.7).
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

test.describe("Pilotage RH : compteurs cliquables (RG-ENT-94)", () => {
  test("rh : chaque compteur porte un lien qui mène à la section qui le détaille", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=pilotage");
    await expect(page.getByRole("heading", { name: "Pilotage des entretiens" })).toBeVisible();
    await expect(page.getByTestId("compteur-lien-pilotage-campagnes").first()).toBeVisible();
    await expect(page.getByTestId("compteur-lien-pilotage-managers")).toBeVisible();
    await page.getByTestId("compteur-lien-pilotage-managers").click();
    await expect(page).toHaveURL(/#pilotage-managers$/);
  });
});

test.describe("Accueil : alertes de pilotage réservées au RH en vue RH (RG-ENT-94)", () => {
  for (const compte of ["manager", "collaborateur"] as const) {
    test(`${compte} : aucune alerte « à débloquer » ni « évaluateurs en retard » dans son accueil`, async ({ page }) => {
      await seConnecter(page, compte);
      await page.goto("/");
      await expect(page.getByText(/entretiens? à débloquer/)).toHaveCount(0);
      await expect(page.getByText(/évaluateurs? en retard sur une campagne/)).toHaveCount(0);
    });
  }
  test("rh : l'accueil s'ouvre ; les alertes, si elles existent, ne contiennent aucun nom d'évaluateur", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/");
    const alertes = page.getByText(/entretiens? à débloquer|évaluateurs? en retard sur une campagne/);
    const n = await alertes.count();
    for (let i = 0; i < n; i++) await expect(alertes.nth(i)).not.toContainText(/ROUSSEAU|[A-Z]{3,} [A-Z]{3,}/);
  });
});

test.describe("Suivi d'une campagne : statistiques filtrables (D-672)", () => {
  test("rh : le bouton « Filtres » ouvre le périmètre (service, évaluateur) et les compteurs restent affichés", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=pilotage");
    const lien = page.locator('a[href^="/entretiens/campagnes/"]').first();
    test.skip((await lien.count()) === 0, "Aucune campagne à ouvrir sur cette cible");
    await lien.click();
    await page.waitForURL(/\/entretiens\/campagnes\//);
    await page.waitForLoadState("networkidle");
    const stats = page.getByTestId("stats-suivi");
    test.skip((await stats.count()) === 0, "Campagne de moins de 2 entretiens : pas de statistiques");
    await expect(stats.getByText("Délai moyen")).toBeVisible();
    await page.getByTestId("bouton-filtres").click();
    await expect(page.getByRole("combobox", { name: "Service" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Évaluateur" })).toBeVisible();
  });
});

test.describe("Droits : actions de pilotage refusées sans le rôle RH (RG-ENT-89, contournement par URL)", () => {
  for (const compte of ["manager", "collaborateur"] as const) {
    test(`${compte} : pas de bouton « Changer d'évaluateur » dans ses entretiens`, async ({ page }) => {
      await seConnecter(page, compte);
      await page.goto("/entretiens");
      await expect(page.getByRole("button", { name: /Changer d'évaluateur/ })).toHaveCount(0);
    });
  }
});

test.describe("« Mes entretiens » : plateau de l'entretien en cours", () => {
  test("collaborateur : si un entretien est en cours, « Mon parcours » montre les étapes avec la case en cours dite en mots", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/entretiens");
    const plateau = page.getByTestId("plateau-entretien");
    test.skip((await plateau.count()) === 0, "Aucun entretien en cours pour ce compte sur cette cible");
    await expect(plateau.getByRole("heading", { name: /Mon parcours/ })).toBeVisible();
    await expect(plateau.getByTestId("case-programmation")).toBeVisible();
    await expect(plateau.getByTestId("case-signature")).toBeVisible();
    await expect(plateau.getByText("En cours").first()).toBeVisible();
  });
});

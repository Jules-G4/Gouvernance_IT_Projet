/**
 * Vivier : le bouton « Suivant » de la pagination ne doit pas ouvrir la fiche de la dernière ligne
 * (zone cliquable étendue du nom, D-376). Lecture seule, sur la production.
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

test.describe("Vivier : pagination (D-376)", () => {
  test("RH : « Suivant » passe à la page 2 sans ouvrir de fiche", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/vivier");
    const suivant = page.getByRole("button", { name: /Suivant/ });
    test.skip(!(await suivant.count()) || !(await suivant.isEnabled()), "une seule page de vivier");
    const avant = page.url();
    await suivant.scrollIntoViewIfNeeded();
    await suivant.click();
    await expect(page.getByText(/Page 2 sur/)).toBeVisible();
    expect(page.url()).toBe(avant);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

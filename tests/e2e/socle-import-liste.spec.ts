/**
 * Socle GTA — liste des collaborateurs et écran d'import, vus par la RH_ADMIN (CDC §4, §5.2 ; scénario 5.5 étape 1).
 * Lecture seule : on ouvre l'écran d'import sans lancer d'import.
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

test.describe("RH_ADMIN", () => {
  test.beforeEach(async ({ page }) => seConnecter(page, "rh"));

  test("la liste des collaborateurs est affichée (§5.2)", async ({ page }) => {
    await page.goto("/collaborateurs");
    await expect(page.getByRole("table").first()).toBeVisible();
    expect(await page.getByRole("row").count()).toBeGreaterThan(5);
  });

  test("l'écran d'import présente le format attendu du fichier (§4.1)", async ({ page }) => {
    await page.goto("/imports");
    const question = page.getByText("Tu te demandes comment avoir des données fiables ?");
    await expect(question).toBeVisible();
    await question.click();
    await expect(page.getByRole("cell", { name: "id_collaborateur" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "profil_acces" })).toBeVisible();
  });
});

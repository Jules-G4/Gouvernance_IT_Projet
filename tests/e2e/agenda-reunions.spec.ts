/**
 * Agenda commun : réunions (D-693, RG-CAL-11, 14, 15, 17). LECTURE SEULE : aucune réunion créée, aucune réponse envoyée.
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

test.describe("Calendrier : réunions et droits (lecture seule)", () => {
  test("anonyme : /calendrier redirige vers la connexion", async ({ page }) => {
    await page.goto("/calendrier?reunion=nouvelle");
    await expect(page).toHaveURL(/\/connexion/);
  });

  test("RG-CAL-14, 17 : vues Jour, Semaine, Mois et panneau « Nouvelle réunion »", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/calendrier");
    await page.getByRole("link", { name: "Jour", exact: true }).click();
    await expect(page).toHaveURL(/vue=jour/);
    await expect(page.getByRole("link", { name: "Entretien de recrutement" })).toHaveCount(0); // RG-CAL-17 (D-709)
    await page.getByRole("link", { name: "Planifier une réunion", exact: true }).first().click();
    await expect(page.getByRole("dialog", { name: "Nouvelle réunion" })).toBeVisible();
    await expect(page.getByRole("option", { name: "Salle Atlas" })).toHaveCount(1);
  });

  test("RG-CAL-11 : identifiant de réunion inconnu, réponse neutre", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/calendrier?reunion=00000000-0000-0000-0000-000000000000");
    await expect(page.getByText("Cette réunion est introuvable.").first()).toBeVisible();
  });

  test("RG-CAL-15 : aucune arrivée en vue Collaborateur, même par l'adresse", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/calendrier?vue=mois&modules=arrivees");
    await expect(page.locator("body")).not.toContainText("Arrivée ·");
  });

  test("RG-CAL-21 : un invité choisi affiche sa disponibilité, sans rien enregistrer", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/calendrier?reunion=nouvelle&vue=semaine&date=2027-01-07");
    await page.getByRole("combobox", { name: "Inviter" }).fill("a");
    await page.getByRole("listbox").getByRole("option").first().click(); // pas les <option> de la liste « Lieu »
    await expect(page.getByRole("list", { name: "Personnes invitées" }).getByText(/^(Disponible|Pas disponible)$/)).toHaveCount(1);
  });
});

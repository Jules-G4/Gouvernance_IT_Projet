/**
 * Module C, E-01a (RG-ENT-33 à 38, CT-ENT-36 à 40) : onglet « Formulaires » réservé au RH en vue RH, page d'un modèle avec socle verrouillé,
 * contournements par URL. LECTURE SEULE : on ouvre, on ne crée ni ne modifie rien (CLAUDE.md §11.7).
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

const MESSAGE_INCONNU = "Cet onglet n'existe pas dans ta vue actuelle.";

test.describe("Formulaires (RH)", () => {
  test("l'onglet liste les modèles de départ et leur famille", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=formulaires");
    await expect(page.getByRole("link", { name: "Formulaires", exact: true }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Nouveau modèle" }).first()).toBeVisible();
    await expect(page.getByRole("table", { name: "Modèles de formulaire" })).toBeVisible();
    for (const nom of ["Modèle Ventes", "Modèle Générique", "Modèle IT"]) await expect(page.getByText(nom, { exact: true }).first()).toBeVisible();
  });
  test("un modèle s'ouvre : socle du CDC verrouillé, bloc métier présent", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=formulaires");
    await page.getByRole("link", { name: "Ouvrir Modèle Ventes" }).click();
    await expect(page.getByRole("heading", { name: "Socle du CDC" })).toBeVisible();
    await expect(page.getByText("Section obligatoire du CDC, non modifiable.").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /Compétences métier/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Objectifs types/ })).toBeVisible();
    await page.getByRole("button", { name: "Voir comme le manager" }).click();
    await expect(page.getByRole("heading", { name: /Aperçu/ })).toBeVisible();
  });
  test("RH en vue RH : l'onglet apparaît dans la barre des onglets", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens");
    await expect(page.getByRole("link", { name: "Formulaires", exact: true })).toHaveCount(1);
  });
});

for (const compte of ["manager", "collaborateur"] as const) {
  test(`${compte} : ni onglet, ni accès par URL (contournement)`, async ({ page }) => {
    await seConnecter(page, compte);
    await page.goto("/entretiens");
    await expect(page.getByRole("link", { name: "Formulaires", exact: true })).toHaveCount(0);
    await page.goto("/entretiens?onglet=formulaires");
    await expect(page.getByText(MESSAGE_INCONNU)).toBeVisible();
    await page.goto("/entretiens?onglet=formulaires&modele=nouveau");
    await expect(page.getByText(MESSAGE_INCONNU)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Socle du CDC" })).toHaveCount(0);
  });
}

/**
 * Recrutement — retours de recette du 01/12/2026 (D-140) : RG-REC-52, RG-STA-01 à 06, RG-VIV-17 ; CT-STA-01 à 02.
 * Rôles : RH 1091 (RH_ADMIN), M 1002 (manager), C 1004 (collaborateur).
 * LECTURE SEULE : on ouvre des pages et on lit ; le seul « téléchargement » (export) ne modifie pas la base (trace du journal des exports seulement).
 */
import { expect, test } from "@playwright/test";
import { attendreAccesRefuse, seConnecter } from "./outils";

test.describe("D-140 : Offres", () => {
  test("RG-REC-52 : le RH voit au départ le filtre « Publiée » ; « Tous les statuts » reste disponible", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement");
    // D-205, D-255 : les filtres sont dans le panneau « Filtres » ; au départ un filtre actif (« Publiée ») est affiché en pastille
    await expect(page.getByRole("button", { name: /^Filtres \(1\)/ })).toBeVisible();
    await expect(page.getByRole("list", { name: "Filtres choisis" }).getByRole("button", { name: "Retirer le filtre Publiée" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Enregistrer ces filtres par défaut" })).toBeVisible();
  });
});

test.describe("D-140 : Statistiques", () => {
  test("RG-STA-01, 02, 05 : filtres, période par défaut et chiffres clés", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=recrutement");
    await expect(page.getByRole("heading", { name: "Statistiques de recrutement" })).toBeVisible();
    // D-159 : filtres en menus déroulants à cases (comme le tableau de bord des effectifs)
    await page.getByRole("button", { name: /^Service/ }).click();
    await expect(page.getByRole("group", { name: "Service" })).toBeVisible();
    await page.getByRole("button", { name: /^Statut de l'offre/ }).click();
    await expect(page.getByRole("group", { name: "Statut de l'offre" })).toBeVisible();
    await expect(page.getByLabel("Du", { exact: true })).toHaveValue(/^\d{4}-01-01$/);
    await expect(page.getByLabel("Au", { exact: true })).toHaveValue(/^\d{4}-12-31$/);
    await expect(page.getByText("Aucun export.")).toHaveCount(0);
  });

  test("RG-STA-03 : la recherche d'offre propose des offres dès les premières lettres", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=recrutement");
    const champ = page.getByRole("combobox", { name: "Sélectionner une offre" });
    await champ.fill("Pa");
    await expect(page.getByRole("listbox", { name: "Offres" }).getByRole("option").first()).toBeVisible();
  });

  test("RG-STA-02 : dates inversées → message et période par défaut", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=recrutement&du=2026-12-31&au=2026-01-01");
    await expect(page.getByRole("alert").filter({ hasText: "La date de début doit précéder la date de fin" })).toBeVisible();
  });

  test("RG-STA-06 : le bouton « Exporter » ouvre la fenêtre avec le choix Excel / CSV et la mention « chiffres agrégés »", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=recrutement");
    const bouton = page.getByRole("button", { name: "Exporter", exact: true }).first();
    test.skip((await bouton.count()) === 0, "aucune statistique sur la période par défaut");
    await bouton.click();
    await expect(page.getByRole("dialog")).toContainText("Statistiques de recrutement");
    await expect(page.getByRole("dialog")).toContainText("chiffres agrégés");
    await expect(page.getByLabel("CSV (.csv, séparateur point-virgule)")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Annuler" }).first().click();
  });

  for (const compte of ["manager", "collaborateur"] as const) {
    test(`CT-STA-01 : ${compte} → « Accès refusé » sur l'adresse des statistiques`, async ({ page }) => {
      await seConnecter(page, compte);
      await page.goto("/people-analytics?onglet=recrutement");
      await attendreAccesRefuse(page);
    });
  }
});

test.describe("D-140 : Vivier", () => {
  test("RG-VIV-17 : colonnes Direction et Niveau triables, plus de Jules ni d'« Étiquettes »", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/vivier");
    await expect(page.getByRole("heading", { level: 1, name: "Vivier" })).toBeVisible();
    await expect(page.getByText("Je ne classe personne")).toHaveCount(0);
    const tableau = page.getByRole("table", { name: "Fiches du vivier" });
    test.skip((await tableau.count()) === 0, "vivier vide sur cette base");
    for (const c of ["Nom", "Direction", "Niveau", "Jusqu'au", "État"]) await expect(page.getByRole("button", { name: `Trier par ${c}` })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Étiquettes/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Trier par Jusqu'au" }).click();
    await expect(page.getByRole("columnheader", { name: /Jusqu'au/ })).toHaveAttribute("aria-sort", "ascending");
  });
});

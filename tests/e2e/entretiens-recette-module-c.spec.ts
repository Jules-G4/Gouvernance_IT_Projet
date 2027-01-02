/**
 * Recette module C (16/12/2026) : onglets par vue et contournements par URL (Pilotage, Succession, Formulaires), bouton « Relancer » (D-496, RG-ENT-24),
 * calendrier commun (D-492 à D-494 et D-694, RG-CAL-03 à 05). LECTURE SEULE : on ouvre des pages, on ne clique jamais sur « Relancer » (CLAUDE.md §11.7).
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

const INDISPONIBLE = "Cet onglet n'existe pas dans ta vue actuelle.";

test.describe("Onglets réservés au RH : refus par URL pour manager et collaborateur (RG-ENT-28, RG-ENT-38, droits côté serveur)", () => {
  for (const compte of ["manager", "collaborateur"] as const) {
    for (const onglet of ["pilotage", "succession", "formulaires", "campagnes"]) {
      test(`${compte} : /entretiens?onglet=${onglet} → onglet indisponible, aucune donnée`, async ({ page }) => {
        await seConnecter(page, compte);
        await page.goto(`/entretiens?onglet=${onglet}`);
        await expect(page.getByText(INDISPONIBLE).first()).toBeVisible();
        await expect(page.getByText("À relancer en premier")).toHaveCount(0);
        await expect(page.getByRole("button", { name: /^Relancer/ })).toHaveCount(0);
      });
    }
  }
  test("rh : les onglets du module sont visibles (« À réaliser » est masqué quand il est vide, décision du 15/12)", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens");
    for (const nom of ["Campagnes", "Pilotage", "Formulaires", "Talents", "Succession"]) {
      await expect(page.getByRole("link", { name: nom, exact: true }).first()).toBeVisible();
    }
  });
});

test.describe("Pilotage RH : « À relancer en premier » et bouton « Relancer » (D-496, RG-ENT-24)", () => {
  test("rh : chaque ligne propose « Relancer » (campagne en retard) ou « Pas encore en retard »", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=pilotage");
    await expect(page.getByRole("heading", { name: /^À relancer en premier/ })).toBeVisible();
    const relancer = await page.getByRole("button", { name: /^Relancer / }).count();
    const pas = await page.getByText("Pas encore en retard").count();
    expect(relancer + pas).toBeGreaterThan(0);
    await expect(page.getByText(/prévient la personne sur son accueil/).first()).toBeVisible();
  });
});

test.describe("Calendrier commun (D-492 à D-494 et D-694, RG-CAL-03 à 05)", () => {
  test("rh : page ouverte, filtre « Recrutement » proposé, « Mon équipe » proposé", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/calendrier");
    await expect(page.getByRole("heading", { level: 1, name: "Calendrier" })).toBeVisible();
    await page.locator("summary", { hasText: "Filtres" }).first().click(); // D-708 : les filtres sont repliés
    await expect(page.getByRole("link", { name: /Recrutement/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Mon équipe" })).toBeVisible();
  });
  test("manager : « Mon équipe » proposé", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto("/calendrier");
    await expect(page.getByRole("heading", { level: 1, name: "Calendrier" })).toBeVisible();
    await page.locator("summary", { hasText: "Filtres" }).first().click();
    await expect(page.getByRole("link", { name: "Mon équipe" })).toBeVisible();
  });
  test("collaborateur : jamais « Mon équipe », même avec le paramètre dans l'URL (RG-CAL-03, D-493)", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/calendrier?equipe=1");
    await expect(page.getByRole("heading", { level: 1, name: "Calendrier" })).toBeVisible();
    await page.locator("summary", { hasText: "Filtres" }).first().click();
    await expect(page.getByRole("link", { name: "Mon équipe" })).toHaveCount(0);
  });
  test("collaborateur : aucun créneau de recrutement ni nom de candidat (D-694)", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/calendrier?modules=recrutement");
    await expect(page.getByRole("heading", { level: 1, name: "Calendrier" })).toBeVisible();
    await expect(page.locator("[data-module='recrutement']:not([aria-label='Modules affichés'] *)")).toHaveCount(0); // les événements, pas le bouton de filtre
  });
});

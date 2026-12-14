/**
 * Retest du 10/12/2026 (D-400) sur la production : registre des droits du candidat (chemin), onglets de la fiche Onboarding sous le titre,
 * exports (périmètre dans le CSV du constructeur). LECTURE SEULE : rien n'est enregistré.
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois, en 13 pouces"); });

test("RH : le registre des droits est dans la fiche d'une candidature (Kanban, onglet Candidature)", async ({ page }) => {
  await seConnecter(page, "rh");
  await page.goto("/recrutement");
  const offre = page.locator('a[href^="/recrutement/offres/"]:visible').first(); // D-405 : le bloc « À faire » est replié, ses liens sont masqués
  test.skip(!(await offre.count()), "aucune offre");
  await offre.click();
  const carte = page.locator('button[class*="carteNom"]').first(); // le nom ouvre la fiche
  test.skip(!(await carte.count()), "aucune carte");
  await carte.click();
  await expect(page.getByRole("tab", { name: "Dossier" })).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole("heading", { name: "Droits du candidat : registre" })).toBeAttached({ timeout: 20000 });
});

test("RH : sur la fiche Onboarding, les onglets sont au-dessus du bloc d'informations", async ({ page }) => {
  await seConnecter(page, "rh");
  await page.goto("/onboarding");
  const lien = page.locator('a[href^="/onboarding/"]:not([href*="/departs"])').first();
  test.skip(!(await lien.count()), "aucun onboarding");
  await lien.click();
  const onglet = page.getByRole("tab", { name: "Checklist" });
  await expect(onglet).toBeVisible();
  const y = (await onglet.boundingBox())!.y;
  expect(y).toBeLessThan(400);
});

test("RH : le rapport Recrutement du constructeur dit son périmètre", async ({ page }) => {
  await seConnecter(page, "rh");
  await page.goto("/people-analytics?onglet=rapports&jeu=recrutement&dim=source&mesure=candidatures");
  await expect(page.getByText(/Toutes les candidatures enregistrées, sans limite de période/)).toBeVisible({ timeout: 20000 });
});

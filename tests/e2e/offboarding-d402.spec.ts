/**
 * D-402 : Onboarding/Offboarding (onglets, recherche de la personne qui part, documents de sortie). LECTURE SEULE : aucun dossier n'est ouvert ni modifié.
 * Les documents téléchargés ne sont pas conservés ; le contrôle d'accès est testé par appel direct.
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois, en 13 pouces"); });

test("RH : deux onglets Onboarding / Offboarding et recherche par nom de la personne qui part", async ({ page }) => {
  await seConnecter(page, "rh");
  await page.goto("/onboarding");
  await expect(page.getByRole("heading", { level: 1, name: "Onboarding/Offboarding" })).toBeVisible();
  await page.getByRole("link", { name: /^Offboarding/ }).click();
  await expect(page).toHaveURL(/\/onboarding\/departs/);
  await page.getByRole("button", { name: "Ouvrir un départ" }).click();
  const champ = page.getByRole("combobox", { name: /Personne qui part/ });
  await expect(champ).toBeVisible();
  await champ.fill("a");
  await expect(page.getByRole("listbox", { name: "Personnes trouvées" }).getByRole("option").first()).toBeVisible();
  await expect(page.getByLabel("Personne qui part", { exact: false }).locator("select")).toHaveCount(0);
});

test("Manager et collaborateur : refus neutre sur les documents de sortie et d'accueil (appel direct)", async ({ page }) => {
  for (const role of ["manager", "collaborateur"] as const) {
    await page.context().clearCookies(); // pas de session résiduelle du rôle précédent
    await seConnecter(page, role);
    const r = await page.request.get("/onboarding/departs/1001/document/certificat_travail");
    expect([401, 404]).toContain(r.status());
    const r2 = await page.request.get("/onboarding/00000000-0000-4000-8000-000000000000/document/lettre_accueil");
    expect([401, 404]).toContain(r2.status());
  }
});

test("RH : le dossier d'un départ propose le préavis et les documents à télécharger", async ({ page }) => {
  await seConnecter(page, "rh");
  await page.goto("/onboarding/departs");
  const lien = page.locator('a[href^="/onboarding/departs/"]').first();
  test.skip(!(await lien.count()), "aucun dossier de départ");
  await lien.click();
  await expect(page.getByText("Préavis", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Documents de sortie" })).toBeVisible();
});

/**
 * Analyse automatique des CV et correspondance avec l'offre (D-140 ; RG-REC-58, RG-FIL-19 à 22 ; ACV-01 à 05 ; maquette docs/maquettes/analyse-cv.md).
 * LECTURE SEULE : on regarde le Kanban, la fiche et le vivier ; rien n'est enregistré. Pré-requis : migration 20261130000001 appliquée et code déployé.
 * Le scénario qui dépose un CV (site carrière) est dans carriere-depot.spec.ts (garde d'écriture).
 */
import { expect, test, type Page } from "@playwright/test";
import { attendreAccesRefuse, seConnecter } from "./outils";

/** Adresse du Kanban d'une offre, lue par le RH dans la liste du recrutement. */
async function kanban(page: Page, intitule: string): Promise<string> {
  await page.goto("/recrutement");
  const lien = page.locator('a[href^="/recrutement/offres/"]').filter({ hasText: intitule }).first();
  await expect(lien).toBeVisible();
  return (await lien.getAttribute("href"))!;
}

test.describe("Analyse des CV (D-140)", () => {
  test("RG-REC-58 : chaque carte du Kanban porte un badge de correspondance (pourcentage, « Non calculé » ou « Analyse… »)", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto(await kanban(page, "Gestionnaire paie"));
    const badges = page.getByRole("img", { name: /^Correspondance avec l'offre : / });
    await expect(badges.first()).toBeVisible();
    // badge neutre : le texte suffit, jamais « bon » / « mauvais » candidat
    await expect(page.getByText(/meilleur profil|recommandé|à écarter/i)).toHaveCount(0);
  });

  test("RG-FIL-19, 20 : filtre « Correspondance » (25, 50, 75 %) et tri « Correspondance (décroissante) » proposés, tri par défaut inchangé", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto(await kanban(page, "Gestionnaire paie"));
    await page.getByRole("button", { name: /^Correspondance/ }).click();
    for (const s of ["Toutes", "25 % et plus", "50 % et plus", "75 % et plus"]) await expect(page.getByRole("radio", { name: s })).toBeVisible();
    await expect(page.getByLabel("Tri")).not.toHaveValue("correspondance");
    await expect(page.getByLabel("Tri").locator("option", { hasText: "Correspondance (décroissante)" })).toHaveCount(1);
  });

  test("RG-REC-58 : la fiche montre « Correspondance avec l'offre » et la mention « Aide à la lecture »", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto(await kanban(page, "Gestionnaire paie"));
    await page.locator("li").getByRole("button").first().click(); // nom du premier candidat : ouvre la fiche
    await expect(page.getByRole("heading", { name: "Correspondance avec l'offre" })).toBeVisible();
    await expect(page.getByText(/Aide à la lecture : ne remplace pas l'examen du CV/)).toBeVisible();
  });

  test("RG-FIL-22, ACV-05 : « Comparer à l'offre » dans le vivier pour le RH ; le vivier reste refusé au manager", async ({ page, browser }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/vivier");
    await expect(page.getByLabel("Comparer à l'offre")).toBeVisible();
    const autre = await browser.newPage();
    await seConnecter(autre, "manager");
    await autre.goto("/recrutement/vivier");
    await attendreAccesRefuse(autre);
    await autre.close();
  });

  test("ACV-02 : un manager non rattaché n'ouvre pas le Kanban d'une offre d'un autre manager (pas de pourcentage)", async ({ page, browser }) => {
    await seConnecter(page, "rh");
    const adresse = await kanban(page, "Responsable paie"); // offre de 1002
    const mn = await browser.newPage();
    await seConnecter(mn, "managerN2");
    await mn.goto(adresse);
    await attendreAccesRefuse(mn);
    await mn.close();
  });
});

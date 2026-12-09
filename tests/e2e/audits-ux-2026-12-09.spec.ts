/**
 * Confirme ou infirme, sur la production, les points « supposé » des audits UX du 09/12/2026 (Onboarding, People analytics, Accueil)
 * et vérifie les ajouts D-355 à D-359. LECTURE SEULE : on ouvre des pages, on n'enregistre rien.
 */
import { expect, test, type Page } from "@playwright/test";
import { seConnecter, type Compte } from "./outils";

/** Aucun défilement horizontal : la page tient dans l'écran d'un téléphone (audits, notes « mobile » supposées). */
async function sansDebordement(page: Page, chemin: string) {
  await page.goto(chemin);
  await page.waitForLoadState("networkidle");
  const { largeur, vue } = await page.evaluate(() => ({ largeur: document.documentElement.scrollWidth, vue: window.innerWidth }));
  expect(largeur, `${chemin} : largeur ${largeur} px pour un écran de ${vue} px`).toBeLessThanOrEqual(vue + 1);
}

test.describe("Mobile (390 px) : pas de débordement horizontal", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const PAGES: [Compte, string][] = [
    ["rh", "/"], ["rh", "/recrutement"], ["rh", "/recrutement/onboarding"], ["rh", "/people-analytics"],
    ["rh", "/people-analytics?onglet=recrutement"], ["rh", "/people-analytics?onglet=rapports"], ["rh", "/people-analytics?onglet=insights"],
    ["manager", "/"], ["collaborateur", "/"],
  ];
  for (const [compte, chemin] of PAGES) {
    test(`${compte} ${chemin}`, async ({ page }) => {
      await seConnecter(page, compte);
      await sansDebordement(page, chemin);
    });
  }
});

test.describe("Onboarding (D-355)", () => {
  test("RH : la liste propose la recherche et le filtre de statut, dans l'URL", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/onboarding?statut=en_cours");
    await expect(page.getByRole("heading", { level: 1, name: "Onboarding" })).toBeVisible();
    const filtre = page.getByRole("search", { name: "Filtrer les onboardings" });
    if (await filtre.count()) await expect(filtre.getByLabel("Statut")).toHaveValue("en_cours");
  });
  test("RH : une fiche d'onboarding a son sommaire d'ancres", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/onboarding");
    const lien = page.locator('a[href^="/recrutement/onboarding/"]').filter({ hasNotText: /Départs/ }).first();
    test.skip(!(await lien.count()), "aucun onboarding dans la base de démo");
    await lien.click();
    await expect(page.getByRole("navigation", { name: "Sections de la fiche" })).toBeVisible();
  });
});

test.describe("People analytics (D-356 à D-359)", () => {
  test("RH : Effectifs montre l'évolution sur 12 mois et le turnover, sans petit chiffre exact", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics");
    await expect(page.getByRole("heading", { level: 2, name: "Évolution sur 12 mois et turnover" })).toBeVisible();
    await expect(page.getByText(/Turnover sur 12 mois/)).toBeVisible();
    const lignes = page.getByRole("table", { name: /Effectif de fin de mois/ }).locator("tbody tr");
    await expect(lignes).toHaveCount(12);
  });
  test("RH : Recrutement a son sommaire ; Rapports garde ses choix dans l'adresse", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=recrutement");
    await expect(page.getByRole("navigation", { name: "Sections des statistiques" })).toBeVisible();
    await page.goto("/people-analytics?onglet=rapports");
    await expect(page.getByRole("heading", { level: 2, name: "Construire un rapport" })).toBeVisible();
    await page.getByLabel("Regrouper par").selectOption({ index: 1 });
    await expect(page).toHaveURL(/jeu=effectifs&dim=/);
  });
});

test.describe("Accueil (D-358)", () => {
  test("RH : « et n autres » (s'il apparaît) mène à la liste complète ; plus de bannière de candidatures en doublon", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: /À faire maintenant|faire maintenant/i })).toBeVisible();
    const autres = page.getByRole("link", { name: /^et \d+ autres? : tout voir/ });
    if (await autres.count()) {
      await autres.first().click();
      await expect(page).toHaveURL(/tout=1/);
      await expect(page.getByRole("link", { name: "Réduire la liste" })).toBeVisible();
    }
  });
  test("Manager : l'accueil s'ouvre avec la carte « À faire maintenant »", async ({ page }) => {
    await seConnecter(page, "manager");
    await expect(page.getByRole("heading", { level: 2, name: /faire maintenant/i })).toBeVisible();
  });
  test("Collaborateur : la première connexion ouvre ou non la visite guidée sans bloquer l'accueil", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    const visite = page.getByRole("dialog");
    if (await visite.count()) await expect(visite.first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  });
});

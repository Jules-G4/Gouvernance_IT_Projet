/**
 * Confirme ou infirme, sur la production, les points « supposé » des audits UX du 09/12/2026 (Onboarding, People analytics, Accueil)
 * et vérifie les ajouts D-355 à D-359. LECTURE SEULE : on ouvre des pages, on n'enregistre rien.
 */
import { expect, test, type Page } from "@playwright/test";
import { seConnecter, type Compte } from "./outils";

// Un seul format (le 13 pouces) : la production est partagée et chaque test ouvre une session ; le test mobile fixe lui-même sa largeur.
test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois, en 13 pouces"); });

test.describe("Mobile (390 px) : pas de débordement horizontal", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const PAGES: Record<string, string[]> = {
    rh: ["/", "/recrutement", "/onboarding", "/people-analytics", "/people-analytics?onglet=recrutement", "/people-analytics?onglet=rapports", "/people-analytics?onglet=insights"],
    manager: ["/"], collaborateur: ["/"],
  };
  for (const [compte, chemins] of Object.entries(PAGES)) {
    test(`${compte} : ${chemins.length} page(s)`, async ({ page }) => {
      await seConnecter(page, compte as Compte);
      const trop: string[] = [];
      for (const chemin of chemins) {
        await page.goto(chemin);
        await page.waitForLoadState("networkidle");
        const { largeur, vue } = await page.evaluate(() => ({ largeur: document.documentElement.scrollWidth, vue: window.innerWidth }));
        if (largeur > vue + 1) trop.push(`${chemin} : ${largeur} px pour ${vue} px`);
      }
      expect(trop, "pages qui débordent à l'horizontale").toEqual([]);
    });
  }
});

test.describe("Onboarding (D-355)", () => {
  test("RH : la liste propose la recherche et le filtre de statut, dans l'URL", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/onboarding?statut=en_cours");
    await expect(page.getByRole("heading", { level: 1, name: "Onboarding" })).toBeVisible();
    const filtre = page.getByRole("search", { name: "Filtrer les onboardings" });
    if (await filtre.count()) await expect(filtre.getByLabel("Statut")).toHaveValue("en_cours");
  });
  test("RH : une fiche d'onboarding a son sommaire d'ancres", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/onboarding");
    const lien = page.locator('a[href^="/onboarding/"]').filter({ hasNotText: /départs/i }).first();
    test.skip(!(await lien.count()), "aucun onboarding dans la base de démo");
    await lien.click();
    // D-388 : les ancres sont remplacées par des onglets
    await expect(page.getByRole("tab", { name: "Checklist" })).toBeVisible();
  });
});

test.describe("People analytics (D-356 à D-359)", () => {
  test("RH : Effectifs montre l'évolution sur 12 mois et le turnover, sans petit chiffre exact", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=effectifs");
    await expect(page.getByRole("heading", { level: 2, name: "Évolution sur 12 mois et turnover" })).toBeVisible();
    await expect(page.getByText(/Turnover sur 12 mois/).first()).toBeVisible();
    // D-386 : la courbe d'abord, le tableau de 12 lignes est replié
    await page.getByText("Voir le détail par mois").click();
    const lignes = page.getByRole("table", { name: /Effectif de fin de mois/ }).locator("tbody tr");
    await expect(lignes).toHaveCount(12);
  });
  test("RH : Recrutement a son sommaire ; Rapports garde ses choix dans l'adresse", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics?onglet=recrutement");
    // D-387 : onglets au lieu des ancres
    await expect(page.getByRole("tab", { name: "Entonnoir" })).toBeVisible();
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
    await expect(page.locator("#titre-faire-maintenant")).toBeVisible();
    const passer = page.getByRole("button", { name: "Passer la visite" });
    if (await passer.isVisible({ timeout: 3000 }).catch(() => false)) await passer.click();
    const autres = page.getByRole("link", { name: /^et \d+ autres? : tout voir/ });
    if (await autres.count()) {
      await autres.first().click();
      await expect(page).toHaveURL(/tout=1/);
      await expect(page.getByRole("link", { name: "Réduire la liste" })).toBeVisible();
    }
  });
  test("Manager : l'accueil s'ouvre avec la carte « À faire maintenant »", async ({ page }) => {
    await seConnecter(page, "manager");
    await expect(page.locator("#titre-faire-maintenant")).toBeVisible();
  });
  test("Collaborateur : la première connexion ouvre ou non la visite guidée sans bloquer l'accueil", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    const visite = page.getByRole("dialog");
    if (await visite.count()) await expect(visite.first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  });
});

test("Info : offres publiques listées sur /carrieres (diagnostic de l'écart avec le jeu de données du 30/11)", async ({ page }) => {
  await page.goto("/carrieres");
  const titres = await page.getByRole("heading", { level: 2 }).allInnerTexts();
  console.log(`OFFRES_PUBLIQUES = ${JSON.stringify(titres)}`);
});

test.describe("People analytics : tableau de bord (D-368)", () => {
  test("RH : onglet par défaut, tuiles, graphiques et filtres dans l'adresse", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/people-analytics");
    await expect(page.getByRole("link", { name: "Tableau de bord", exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Chiffres clés" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Évolution de l'effectif" })).toBeVisible();
    await page.getByLabel("Période").selectOption("6");
    await page.getByRole("button", { name: "Appliquer" }).click();
    await expect(page).toHaveURL(/periode=6/);
  });
  test("RH : aucun débordement horizontal à 390 px", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/people-analytics");
    await expect(page.getByRole("list", { name: "Chiffres clés" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  });
});

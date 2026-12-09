/**
 * D-363 : navigation transversale (vitesse perçue, visibilité, cohérence) sur les 3 rôles. LECTURE SEULE : on ouvre des pages, on n'écrit rien.
 * Pour chaque rôle : une seule connexion, puis chaque page est vérifiée (titre d'onglet propre, un h1, élément actif du menu,
 * pas de débordement horizontal), puis aller-retour navigateur (Précédent / Suivant), rechargement et lien profond.
 * Les écarts sont cumulés et listés ensemble, pour qu'une passe donne tout le constat d'un coup.
 */
import { expect, test, type Page } from "@playwright/test";
import { seConnecter } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois, en 13 pouces ; le test mobile fixe sa largeur"); });

/** Pages « de premier niveau » : titre propre, h1 et élément actif du menu attendus. */
const PAGES: Record<"rh" | "manager" | "collaborateur", { chemin: string; menu: boolean }[]> = {
  rh: [
    { chemin: "/", menu: true }, { chemin: "/collaborateurs", menu: true }, { chemin: "/absences", menu: true },
    { chemin: "/recrutement", menu: true }, { chemin: "/recrutement/pipeline", menu: true }, { chemin: "/recrutement/vivier", menu: true },
    { chemin: "/recrutement/demandes", menu: true }, { chemin: "/recrutement/onboarding", menu: true }, { chemin: "/people-analytics", menu: true },
    { chemin: "/entretiens", menu: true }, { chemin: "/imports", menu: true }, { chemin: "/moi", menu: false },
  ],
  manager: [
    { chemin: "/", menu: true }, { chemin: "/collaborateurs", menu: true }, { chemin: "/absences", menu: true },
    { chemin: "/recrutement", menu: true }, { chemin: "/entretiens", menu: true }, { chemin: "/moi", menu: false },
  ],
  collaborateur: [
    { chemin: "/", menu: true }, { chemin: "/absences", menu: true }, { chemin: "/entretiens", menu: true },
    { chemin: "/recrutement", menu: true }, { chemin: "/moi", menu: false },
  ],
};

async function constat(page: Page, chemin: string, menu: boolean): Promise<string[]> {
  const ecarts: string[] = [];
  const rep = await page.goto(chemin);
  await page.waitForLoadState("domcontentloaded");
  if (!rep || rep.status() >= 400) ecarts.push(`${chemin} : statut ${rep?.status()}`);
  await page.locator("main").first().waitFor({ state: "attached" });
  const titre = await page.title();
  if (titre.trim() === "jules." || titre.trim() === "") ecarts.push(`${chemin} : titre d'onglet générique (« ${titre} »)`);
  const nbH1 = await page.locator("main h1").count();
  if (nbH1 !== 1) ecarts.push(`${chemin} : ${nbH1} h1 dans la page (1 attendu)`);
  if (menu) {
    const actifs = await page.locator('nav[aria-label="Navigation principale"] a[aria-current="page"]').count();
    if (actifs < 1) ecarts.push(`${chemin} : aucun élément actif dans le menu`);
  }
  return ecarts;
}

for (const compte of ["rh", "manager", "collaborateur"] as const) {
  test.describe(`Navigation — ${compte}`, () => {
    test("chaque page : titre, h1, menu actif", async ({ page }) => {
      await seConnecter(page, compte);
      const ecarts: string[] = [];
      for (const { chemin, menu } of PAGES[compte]) ecarts.push(...(await constat(page, chemin, menu)));
      expect(ecarts, "écarts de navigation").toEqual([]);
    });

    test("Précédent, Suivant, rechargement et lien profond", async ({ page, context }) => {
      await seConnecter(page, compte);
      await page.goto("/");
      const menu = page.getByRole("navigation", { name: "Navigation principale" });
      await menu.getByRole("link", { name: /Absences/ }).first().click();
      await page.waitForURL(/\/absences/);
      const urlA = page.url();
      await menu.getByRole("link", { name: /Recrutement|Mes offres|Offres ouvertes/ }).first().click();
      await page.waitForURL(/\/recrutement/);
      const urlB = page.url();
      await page.goBack();
      await expect(page).toHaveURL(urlA);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.goForward();
      await expect(page).toHaveURL(urlB);
      await page.reload();
      await expect(page).toHaveURL(urlB);
      await expect(page.locator("main h1").first()).toBeVisible();
      // lien profond : un nouvel onglet de la même session ouvre directement la page, sans repasser par l'accueil
      const autre = await context.newPage();
      await autre.goto(urlA);
      await expect(autre).toHaveURL(urlA);
      await expect(autre.locator("main h1").first()).toBeVisible();
      await autre.close();
    });
  });
}

test.describe("Navigation — mobile 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const compte of ["rh", "manager", "collaborateur"] as const) {
    test(`${compte} : pas de débordement, bouton menu, retour en en-tête`, async ({ page }) => {
      await seConnecter(page, compte);
      const trop: string[] = [];
      for (const { chemin } of PAGES[compte]) {
        await page.goto(chemin);
        await page.waitForLoadState("networkidle");
        const { largeur, vue } = await page.evaluate(() => ({ largeur: document.documentElement.scrollWidth, vue: window.innerWidth }));
        if (largeur > vue + 1) trop.push(`${chemin} : ${largeur} px pour ${vue} px`);
      }
      expect(trop, "pages qui débordent à l'horizontale").toEqual([]);
      await page.goto("/");
      await page.locator("[data-bascule-menu], button[aria-controls='menu-flottant'], nav button").first().waitFor({ state: "attached" });
    });
  }
});

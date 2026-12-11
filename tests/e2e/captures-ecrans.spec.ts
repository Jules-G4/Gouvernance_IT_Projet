/**
 * D-364 : captures pleine page des écrans clés de chaque rôle (1440 px et 390 px) pour juger la clarté à l'écran. LECTURE SEULE.
 * Enregistre dans captures/ (publié sur une branche par le workflow). Un écran absent ne fait pas échouer la passe : il est consigné.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { seConnecter, type Compte } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "captures jouées une seule fois"); });
test.setTimeout(240_000);

const ECRANS: Record<"rh" | "manager" | "collaborateur", [string, string][]> = {
  rh: [["accueil", "/"], ["recrutement", "/recrutement"], ["vivier", "/recrutement/vivier"], ["demandes", "/recrutement/demandes"], ["onboarding", "/onboarding"], ["pa-effectifs", "/people-analytics"], ["pa-recrutement", "/people-analytics?onglet=recrutement"], ["pa-rapports", "/people-analytics?onglet=rapports"], ["collaborateurs", "/collaborateurs"], ["absences", "/absences"], ["imports", "/imports"]],
  manager: [["accueil", "/"], ["recrutement", "/recrutement"], ["collaborateurs", "/collaborateurs"], ["absences", "/absences"], ["entretiens", "/entretiens"]],
  collaborateur: [["accueil", "/"], ["recrutement", "/recrutement"], ["absences", "/absences"], ["entretiens", "/entretiens"], ["moi", "/moi"]],
};

async function prise(page: Page, nom: string) {
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  await page.screenshot({ path: `captures/${nom}.jpg`, fullPage: true, type: "jpeg", quality: 78 });
}
async function visite(page: Page) {
  const passer = page.getByRole("button", { name: "Passer la visite" });
  if (await passer.isVisible({ timeout: 3000 }).catch(() => false)) await passer.click();
}

for (const [largeur, hauteur] of [[1440, 900], [390, 844]] as const) {
  test.describe(`captures ${largeur}`, () => {
    test.use({ viewport: { width: largeur, height: hauteur } });
    for (const compte of ["rh", "manager", "collaborateur"] as const) {
      test(`${compte} ${largeur}`, async ({ page }) => {
        mkdirSync("captures", { recursive: true });
        await seConnecter(page, compte as Compte);
        await page.goto("/");
        await visite(page);
        const absents: string[] = [];
        for (const [nom, chemin] of ECRANS[compte]) {
          try { await page.goto(chemin); await prise(page, `${compte}-${largeur}-${nom}`); } catch (e) { absents.push(`${nom}: ${String(e).slice(0, 80)}`); }
        }
        // écrans qui demandent un clic : fiche d'offre/Kanban, fiche candidat, fiche d'onboarding, Jules
        if (compte === "rh" || compte === "manager") {
          try {
            await page.goto("/recrutement");
            const offre = page.locator('a[href^="/recrutement/offres/"]:visible').filter({ hasNot: page.locator("[href*=nouvelle]") }).first(); // le bloc « À faire » est replié
            await offre.click({ timeout: 8000 });
            await page.waitForURL(/\/recrutement\/offres\//);
            await prise(page, `${compte}-${largeur}-kanban`);
            const carte = page.locator('button[class*="carteNom"]').first(); // le nom ouvre la fiche
            await carte.waitFor({ state: "visible", timeout: 20000 });
            await carte.click({ timeout: 10000 });
            await page.getByRole("tab", { name: "Dossier" }).waitFor({ timeout: 20000 }).catch(async () => { await prise(page, `${compte}-${largeur}-fiche-echec`); throw new Error("onglet Dossier absent"); }); // D-411 : la fiche est ouverte avant la capture
            await page.waitForTimeout(800);
            await prise(page, `${compte}-${largeur}-fiche-candidat`);
          } catch (e) { absents.push(`kanban/fiche: ${String(e).slice(0, 80)}`); }
        }
        if (compte === "rh") {
          try {
            await page.goto("/onboarding");
            await page.locator('a[href^="/onboarding/"]:not([href*="/departs"])').first().click({ timeout: 8000 });
            await prise(page, `${compte}-${largeur}-onboarding-fiche`);
          } catch (e) { absents.push(`onboarding fiche: ${String(e).slice(0, 80)}`); }
        }
        try {
          await page.goto("/");
          await page.getByRole("button", { name: "Ouvrir Jules, ton assistant" }).filter({ visible: true }).first().click({ timeout: 8000 });
          await prise(page, `${compte}-${largeur}-jules`);
        } catch (e) { absents.push(`jules: ${String(e).slice(0, 80)}`); }
        console.log(`CAPTURES ${compte} ${largeur} absents=${JSON.stringify(absents)}`);
      });
    }
  });
}

/**
 * D-365 : compléments de captures (fiche candidat, vue Collaborateur, écrans secondaires). LECTURE SEULE. Sortie : captures/.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { seConnecter } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "captures jouées une seule fois"); });
test.setTimeout(240_000);

const AUTRES: Record<"rh" | "manager" | "collaborateur", [string, string][]> = {
  rh: [["modeles-grille", "/recrutement/modeles-grille"], ["calendrier", "/recrutement/calendrier"], ["cooptations", "/recrutement/cooptations"], ["a-valider", "/absences/a-valider"], ["entretiens", "/entretiens"], ["offre-nouvelle", "/recrutement/offres/nouvelle"], ["onboarding-departs", "/recrutement/onboarding/departs"]],
  manager: [["a-valider", "/absences/a-valider"], ["planning", "/absences/planning"], ["demandes", "/recrutement/demandes"], ["calendrier", "/recrutement/calendrier"]],
  collaborateur: [["mes-candidatures", "/recrutement/mes-candidatures"], ["absence-nouvelle", "/absences/nouvelle"], ["parrainage", "/parrainage"], ["historique", "/absences/historique"], ["cooptation", "/recrutement/cooptations"]],
};

async function prise(page: Page, nom: string) {
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(700);
  await page.screenshot({ path: `captures/${nom}.jpg`, fullPage: true, type: "jpeg", quality: 78 });
}
async function visite(page: Page) {
  const passer = page.getByRole("button", { name: "Passer la visite" });
  if (await passer.isVisible({ timeout: 3000 }).catch(() => false)) await passer.click();
}

for (const [largeur, hauteur] of [[1440, 900], [390, 844]] as const) {
  test.describe(`compléments ${largeur}`, () => {
    test.use({ viewport: { width: largeur, height: hauteur } });
    for (const compte of ["rh", "manager", "collaborateur"] as const) {
      test(`${compte} ${largeur}`, async ({ page }) => {
        mkdirSync("captures", { recursive: true });
        await seConnecter(page, compte);
        await page.goto("/");
        await visite(page);
        const absents: string[] = [];
        for (const [nom, chemin] of AUTRES[compte]) {
          try { await page.goto(chemin); await prise(page, `${compte}-${largeur}-${nom}`); } catch (e) { absents.push(`${nom}: ${String(e).slice(0, 80)}`); }
        }
        // fiche candidat : on ouvre le nom de la première carte du tableau d'une offre qui a des candidatures
        if (compte !== "collaborateur") {
          try {
            await page.goto("/recrutement");
            const offres = page.locator('a[href^="/recrutement/offres/"]:not([href*="nouvelle"]):not([href*="modifier"])');
            await offres.filter({ hasText: /Contrôleur/ }).first().click({ timeout: 8000 });
            await page.waitForURL(/\/recrutement\/offres\//);
            await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
            await page.locator('button[class*="carteNom"]').first().click({ timeout: 8000 });
            await page.waitForTimeout(1500);
            await prise(page, `${compte}-${largeur}-fiche-candidat-ouverte`);
          } catch (e) { absents.push(`fiche candidat: ${String(e).slice(0, 100)}`); }
        } else {
          try {
            await page.goto("/recrutement");
            await page.getByRole("link", { name: /Voir l.offre/ }).first().click({ timeout: 8000 });
            await prise(page, `${compte}-${largeur}-offre`);
          } catch (e) { absents.push(`offre: ${String(e).slice(0, 100)}`); }
        }
        console.log(`CAPTURES2 ${compte} ${largeur} absents=${JSON.stringify(absents)}`);
      });
    }
  });
}

/**
 * Site carrière — dépôt réel d'une candidature, de bout en bout (plan site carrière §7, pas 2 à 8 ; RG-CAR-05 à 16 ; CT-CAR-10, 17).
 * ÉCRIT EN BASE (une carte, un fichier de CV) : ne tourne que si `ecritureAutorisee` (E2E_ECRITURE=1 ET cible autre que la production).
 * Sur la production, ces tests sont désactivés par la garde : les données de soutenance sont protégées (CDC §15.2).
 * Exige aussi E2E_CARRIERE_DEPOT=ouvert (les 7 variables CARRIERE_* renseignées sur la cible).
 * Données FICTIVES uniquement : candidat « Samir TEST », adresse en @example.org, CV PDF généré par le test.
 */
import { expect, test } from "@playwright/test";
import { MSG_CAR } from "../../src/lib/carriere/messages";
import { attendreAccesRefuse, ecritureAutorisee, seConnecter } from "./outils";

const OFFRE = "Gestionnaire paie";
/** Adresse unique par lancement, pour ne pas tomber sur la règle « une candidature par adresse et par offre ». */
const EMAIL = `samir.test+${Date.now()}@example.org`;

/** Petit PDF valide, sans JavaScript ni action (CT-CAR-21). */
function pdfFictif(): Buffer {
  const corps = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n" +
    "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
  return Buffer.from(corps, "latin1");
}

test.describe.serial("Site carrière : dépôt de bout en bout (écrit en base)", () => {
  test.beforeEach(({ baseURL }) => {
    test.skip(!ecritureAutorisee(baseURL), "écriture désactivée : pas de base de test (garde E2E_ECRITURE et cible non production)");
    test.skip(process.env.E2E_CARRIERE_DEPOT !== "ouvert", "E2E_CARRIERE_DEPOT=ouvert requis");
  });

  test("§7 pas 3-4 / RG-CAR-06, 16 : un visiteur postule avec un CV PDF et reçoit un accusé à l'écran", async ({ page }) => {
    await page.goto("/carrieres");
    await page.getByRole("link", { name: new RegExp(`^${OFFRE}`) }).click();
    await page.getByRole("link", { name: /Postuler/ }).first().click();
    await page.getByLabel("Nom", { exact: true }).fill("TEST");
    await page.getByLabel("Prénom", { exact: true }).fill("Samir");
    await page.getByLabel("Adresse e-mail").fill(EMAIL);
    await page.locator("#cv").setInputFiles({ name: "cv-samir-test.pdf", mimeType: "application/pdf", buffer: pdfFictif() });
    await page.getByText(MSG_CAR.CASE_LIBELLE).click();
    await page.waitForTimeout(2500); // CT-CAR-14 : un envoi trop rapide après l'ouverture est écarté
    await page.getByRole("button", { name: "Envoyer ma candidature" }).click();
    await expect(page.getByRole("heading", { name: MSG_CAR.RECU_TITRE })).toBeVisible();
    await expect(page.getByText(/Votre référence/)).toBeVisible();
    await expect(page.getByText(MSG_CAR.AUCUN_EMAIL)).toBeVisible();
  });

  test("§7 pas 5 / RG-CAR-10 : le même e-mail en majuscules donne le même écran, sans nouvelle carte", async ({ page }) => {
    await page.goto("/carrieres");
    await page.getByRole("link", { name: new RegExp(`^${OFFRE}`) }).click();
    await page.getByRole("link", { name: /Postuler/ }).first().click();
    await page.getByLabel("Nom", { exact: true }).fill("TEST");
    await page.getByLabel("Prénom", { exact: true }).fill("Samir");
    await page.getByLabel("Adresse e-mail").fill(EMAIL.toUpperCase());
    await page.locator("#cv").setInputFiles({ name: "cv-samir-test.pdf", mimeType: "application/pdf", buffer: pdfFictif() });
    await page.getByText(MSG_CAR.CASE_LIBELLE).click();
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Envoyer ma candidature" }).click();
    await expect(page.getByRole("heading", { name: MSG_CAR.RECU_TITRE })).toBeVisible();
    await expect(page.getByText(MSG_CAR.DOUBLON_NEUTRE)).toBeVisible();
  });

  test("§7 pas 6 / RG-CAR-13 : le RH voit la carte « Site carrière » du candidat fictif", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement");
    await page.locator('a[href^="/recrutement/offres/"]').filter({ hasText: OFFRE }).first().click();
    await expect(page.getByText("Samir").first()).toBeVisible();
    await expect(page.getByText("Site carrière").first()).toBeVisible();
  });

  test("§7 pas 8 / CT-CAR-10 : le collaborateur 1004 est refusé sur le tableau de l'offre", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement");
    const href = await page.locator('a[href^="/recrutement/offres/"]').filter({ hasText: OFFRE }).first().getAttribute("href");
    await page.context().clearCookies();
    await seConnecter(page, "collaborateur");
    await page.goto(href!);
    await attendreAccesRefuse(page);
  });
});

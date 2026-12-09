/**
 * Jules phase 2 (D-270) : « Qu'est-ce qui reste à faire en recrutement ? » (intention RECRUTEMENT_A_FAIRE).
 * Recette des droits dans le vrai navigateur : CT-AST-30 (collaborateur), CT-AST-31 (manager non rattaché), plafond de 5 lignes et « Y aller »
 * pour le RH et le manager rattaché. Lecture seule : aucune écriture en base (CLAUDE.md §11.7), compatible avec la production.
 * CT-AST-32 (RH en vue Manager) n'est pas joué ici : changer de vue enregistre la vue active en base ; il est couvert par Vitest
 * (tests/assistant-recrutement-a-faire.test.ts), comme CT-AST-33 (rejeu par code).
 */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { seConnecter, type Compte } from "./outils";

const QUESTION = "Qu'est-ce qui reste à faire en recrutement ?";
const NEUTRE = "Je n'ai pas de réponse pour ça.";
const MAX_LIGNES = 5;

async function demanderAJules(page: Page, compte: Compte) {
  await seConnecter(page, compte);
  // La visite guidée s'ouvre à la première connexion d'un navigateur neuf, parfois après l'hydratation : en tablette elle couvre le bouton de Jules.
  // On la ferme et on clique jusqu'à ce que le tiroir soit ouvert (jamais un seul essai).
  await page.waitForLoadState("networkidle");
  await expect(async () => {
    const passer = page.getByRole("button", { name: "Passer la visite" });
    if (await passer.isVisible().catch(() => false)) await passer.click({ timeout: 3000 });
    if (!(await page.getByRole("dialog", { name: "Jules" }).isVisible().catch(() => false))) {
      await page.getByRole("button", { name: "Ouvrir Jules, ton assistant" }).filter({ visible: true }).first().click({ timeout: 3000 }); // bureau ou tablette : le bouton affiché
    }
    await expect(page.getByRole("dialog", { name: "Jules" })).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 30_000 });
  const tiroir = page.getByRole("dialog", { name: "Jules" });
  const demander = tiroir.getByRole("button", { name: "Demander", exact: true });
  // la saisie faite avant l'hydratation de la page est effacée : on la refait jusqu'à ce que le bouton soit actif
  await expect(async () => {
    await tiroir.getByLabel("Pose ta question à Jules").fill(QUESTION);
    await expect(demander).toBeEnabled({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  await demander.click();
  const fil = tiroir.getByRole("region", { name: "Conversation avec Jules" });
  await expect(fil).toContainText(QUESTION);
  await expect(fil).not.toContainText("Je cherche…");
  return fil;
}

/** Intitulés d'offre des lignes « Offre : … » (nombres seuls après les deux-points). */
const intitules = async (fil: Locator) =>
  (await fil.locator("ul li").allInnerTexts()).map((t) => t.split(" : ")[0]).filter(Boolean);

test.describe("Jules : ce qui reste à faire en recrutement (D-270)", () => {
  test("CT-AST-30 : le collaborateur reçoit la réponse neutre, sans « Y aller » ni intitulé d'offre", async ({ page }) => {
    const fil = await demanderAJules(page, "collaborateur");
    await expect(fil).toContainText(NEUTRE);
    await expect(fil).not.toContainText("À faire en recrutement");
    await expect(fil.getByRole("button", { name: "Y aller" })).toHaveCount(0);
  });

  test("RH en vue RH : 5 lignes au plus, nombres seuls, « Y aller » proposé", async ({ page }) => {
    const fil = await demanderAJules(page, "rh");
    await expect(fil).toContainText(/À faire en recrutement|Rien à faire en recrutement/);
    await expect(fil).not.toContainText(NEUTRE);
    expect(await fil.locator("ul li").count()).toBeLessThanOrEqual(MAX_LIGNES);
    await expect(fil).not.toContainText(/@|\b0[67](\s?\d{2}){4}\b/); // aucune adresse ni téléphone
    await expect(fil.getByRole("button", { name: "Y aller" })).toBeVisible();
  });

  test("CT-AST-31 : le manager non rattaché ne voit aucune offre du manager rattaché", async ({ page, browser }) => {
    // 1. ce que voit le manager rattaché (1002)
    const fil1002 = await demanderAJules(page, "manager");
    await expect(fil1002).toContainText(/À faire en recrutement|Rien à faire en recrutement/);
    expect(await fil1002.locator("ul li").count()).toBeLessThanOrEqual(MAX_LIGNES);
    const offres1002 = await intitules(fil1002);
    // 2. le manager non rattaché (1094), dans un contexte séparé (aucune session partagée)
    const ctx = await browser.newContext();
    try {
      const fil1094 = await demanderAJules(await ctx.newPage(), "managerN2");
      await expect(fil1094).toContainText(/À faire en recrutement|Rien à faire en recrutement/); // réponse de données (vue Manager autorisée), pas la réponse neutre
      for (const o of offres1002) await expect(fil1094, o).not.toContainText(o);
    } finally {
      await ctx.close();
    }
  });
});

/**
 * Socle GTA — authentification, rôles et droits contrôlés côté serveur (CDC §5.1, §11 ; scénario 5.5 étape 5).
 * Lecture seule : aucune écriture en base.
 * Chaque refus est vérifié par l'adresse tapée à la main : c'est le serveur qui refuse, pas un bouton masqué.
 */
import { expect, test } from "@playwright/test";
import { attendreAccesRefuse, COMPTES, seConnecter, TITRE_ACCES_REFUSE, type Compte } from "./outils";

test.describe("Connexion et rôles", () => {
  test("sans connexion, une page de données renvoie vers la connexion (P-01)", async ({ page }) => {
    await page.goto("/collaborateurs");
    await expect(page).toHaveURL(/\/connexion/);
  });

  for (const compte of ["rh", "manager", "collaborateur"] as Compte[]) {
    test(`${COMPTES[compte].role} se connecte et arrive sur son accueil`, async ({ page }) => {
      await seConnecter(page, compte);
      await expect(page.getByText(/Bonjour/).first()).toBeVisible();
    });
  }
});

test.describe("COLLABORATEUR : sa fiche uniquement (CDC §5.1)", () => {
  test.beforeEach(async ({ page }) => seConnecter(page, "collaborateur"));

  test("scénario 5.5 étape 5 : la fiche d'un collègue est refusée par adresse directe", async ({ page }) => {
    await page.goto(`/collaborateurs/${COMPTES.manager.id}`);
    await attendreAccesRefuse(page);
  });

  test("sa propre fiche s'ouvre", async ({ page }) => {
    await page.goto(`/collaborateurs/${COMPTES.collaborateur.id}`);
    await expect(page.getByText(COMPTES.collaborateur.nom).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: TITRE_ACCES_REFUSE })).toHaveCount(0);
  });

  test("l'import CSV est refusé (réservé au RH_ADMIN)", async ({ page }) => {
    await page.goto("/imports");
    await attendreAccesRefuse(page);
  });

  test("la matrice 9-box est refusée (CDC §8.5)", async ({ page }) => {
    await page.goto("/entretiens?onglet=talents");
    // l'onglet n'existe pas dans cette vue : réponse neutre, et rien de la matrice dans la page
    await expect(page.getByText("Cet onglet n'est pas disponible.").first()).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/9[- ]?box|potentiel/i);
  });
});

test.describe("MANAGER : sa ligne hiérarchique (D-006)", () => {
  test.beforeEach(async ({ page }) => seConnecter(page, "manager"));

  test("la fiche d'un membre de son équipe s'ouvre", async ({ page }) => {
    await page.goto(`/collaborateurs/${COMPTES.collaborateur.id}`);
    await expect(page.getByText(COMPTES.collaborateur.nom).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: TITRE_ACCES_REFUSE })).toHaveCount(0);
  });

  test("la fiche de la RH_ADMIN, hors de sa ligne, est refusée", async ({ page }) => {
    await page.goto(`/collaborateurs/${COMPTES.rh.id}`);
    await attendreAccesRefuse(page);
  });

  test("l'import CSV est refusé", async ({ page }) => {
    await page.goto("/imports");
    await attendreAccesRefuse(page);
  });
});

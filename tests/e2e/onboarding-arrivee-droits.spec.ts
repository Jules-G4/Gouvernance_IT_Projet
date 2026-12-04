/**
 * Onboarding / dossier d'arrivée — contournements de droits et pages publiques (D-264, D-265 ; RG-REC-109..115 ; CT-ONB).
 * LECTURE SEULE : pages ouvertes par leur adresse, aucune écriture en base.
 */
import { expect, test } from "@playwright/test";
import { attendreAccesRefuse, seConnecter } from "./outils";

test.describe("Onboarding : droits et pages publiques (lecture seule)", () => {
  test("anonyme : /mon-arrivee redirige vers la connexion", async ({ page }) => {
    await page.goto("/mon-arrivee");
    await expect(page).toHaveURL(/\/connexion/);
  });

  test("anonyme : /recrutement/onboarding redirige vers la connexion", async ({ page }) => {
    await page.goto("/recrutement/onboarding");
    await expect(page).toHaveURL(/\/connexion/);
  });

  test("lien d'activation inconnu : page publique, message neutre, pas de fuite", async ({ page }) => {
    const r = await page.goto("/activer/jeton-inexistant-0000000000000000");
    expect(r?.status()).toBe(200);
    await expect(page).toHaveURL(/\/activer\//);
    await expect(page.locator("body")).not.toContainText(/supabase|stack|undefined|null/i);
    expect(r?.headers()["referrer-policy"]).toBe("no-referrer");
    expect(r?.headers()["cache-control"] ?? "").toContain("no-store");
  });

  test("MANAGER : la liste d'onboarding est refusée (D-248)", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto("/recrutement/onboarding");
    await attendreAccesRefuse(page);
  });

  test("COLLABORATEUR actif : la liste d'onboarding est refusée", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/recrutement/onboarding");
    await attendreAccesRefuse(page);
  });

  test("COLLABORATEUR actif : /mon-arrivee ne montre aucun dossier d'arrivée", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/mon-arrivee");
    await expect(page).not.toHaveURL(/\/mon-arrivee$/);
  });

  test("RH_ADMIN : la liste d'onboarding s'ouvre", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/onboarding");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: /pas pour toi/ })).toHaveCount(0);
  });
});

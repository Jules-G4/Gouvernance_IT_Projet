/**
 * Site carrière — côté interne, droits contrôlés côté serveur avec de vraies sessions (CT-CAR-10, 11, 51, 53 ; RG-CAR-03, 13, 14 ; QRC-15).
 * Rôles : RH 1091 (RH_ADMIN), M 1002 (manager rattaché à « Responsable paie »), MN 1094 (manager non rattaché), C 1004 (collaborateur).
 * LECTURE SEULE : on ouvre des pages par leur adresse, on n'enregistre rien.
 */
import { expect, test, type Page } from "@playwright/test";
import { attendreAccesRefuse, seConnecter, TITRE_ACCES_REFUSE } from "./outils";

/** Adresse interne du tableau d'une offre, lue par le RH_ADMIN dans la liste du recrutement. */
async function adresseOffre(page: Page, intitule: string): Promise<string> {
  await page.goto("/recrutement");
  const lien = page.locator('a[href^="/recrutement/offres/"]').filter({ hasText: intitule }).first();
  await expect(lien, `lien vers l'offre « ${intitule} »`).toBeVisible();
  const href = await lien.getAttribute("href");
  expect(href).toMatch(/^\/recrutement\/offres\/[0-9a-f-]{36}$/);
  return href!;
}

let offreResponsablePaie = ""; // offre « Publiée » rattachée au manager 1002

test.describe.serial("Site carrière : droits internes", () => {
  test("RH_ADMIN : trouve l'offre « Responsable paie » dans le recrutement", async ({ page }) => {
    await seConnecter(page, "rh");
    offreResponsablePaie = await adresseOffre(page, "Responsable paie");
  });

  test("QRC-15 : à la création d'une offre, la case « J'ai relu » est proposée au RH_ADMIN", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/recrutement/offres/nouvelle");
    // la case est sur la 2e page du formulaire ; « Suivant » n'enregistre rien
    await page.getByLabel(/Intitulé du poste/).first().fill("Essai de lecture");
    await page.getByRole("button", { name: /^Suivant/ }).click();
    await expect(page.getByText(/J'ai relu : aucun nom de personne/)).toBeVisible();
  });

  test("M 1002 (rattaché) : le tableau de son offre s'ouvre", async ({ page }) => {
    test.skip(!offreResponsablePaie, "adresse de l'offre non trouvée par le RH");
    await seConnecter(page, "manager");
    await page.goto(offreResponsablePaie);
    await expect(page.getByRole("heading", { level: 1, name: TITRE_ACCES_REFUSE })).toHaveCount(0);
    await expect(page.getByText("Responsable paie").first()).toBeVisible();
  });

  test("CT-CAR-10 : MN 1094 (non rattaché) est refusé sur l'offre d'un autre manager, par adresse directe", async ({ page }) => {
    test.skip(!offreResponsablePaie, "adresse de l'offre non trouvée par le RH");
    await seConnecter(page, "managerN2");
    await page.goto(offreResponsablePaie);
    await attendreAccesRefuse(page);
  });

  // D-266 : depuis cette décision, une offre ouverte s'affiche aux collaborateurs en fiche LECTURE SEULE (pour postuler en interne) ; le tableau
  // (candidats, étapes) reste réservé au RH et au manager rattaché. Le test d'origine (« accès refusé ») datait d'avant D-266.
  test("CT-CAR-10 / D-266 : C 1004 voit la fiche de l'offre en lecture seule, sans le tableau des candidats", async ({ page }) => {
    test.skip(!offreResponsablePaie, "adresse de l'offre non trouvée par le RH");
    await seConnecter(page, "collaborateur");
    await page.goto(offreResponsablePaie);
    await expect(page.getByRole("heading", { level: 1, name: "Responsable paie" })).toBeVisible();
    await expect(page.getByText("Présélectionné")).toHaveCount(0); // colonne du tableau : jamais montrée au collaborateur
    await expect(page.getByRole("link", { name: /Refus|Modifier l'offre/ })).toHaveCount(0);
  });

  test("CT-CAR-10 : C 1004 n'a pas accès au Kanban ni aux statistiques du recrutement", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    for (const adresse of ["/recrutement/statistiques", "/recrutement/vivier"]) {
      await page.goto(adresse);
      await attendreAccesRefuse(page);
    }
  });

  test("CT-CAR-11 : le manager ne voit pas « Demandes du candidat » (réservé au RH_ADMIN)", async ({ page }) => {
    test.skip(!offreResponsablePaie, "adresse de l'offre non trouvée par le RH");
    await seConnecter(page, "manager");
    await page.goto(offreResponsablePaie);
    await expect(page.getByText("Demandes du candidat")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Supprimer à la demande du candidat|Rectifier les coordonnées/ })).toHaveCount(0);
  });
});

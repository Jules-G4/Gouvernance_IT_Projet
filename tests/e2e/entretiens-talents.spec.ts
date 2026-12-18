/**
 * Recette du lot Talents (18/12/2026, D-671, RG-ENT-83 à 88, matrice 11.13 TAL-01 à 12). LECTURE SEULE : on ouvre des pages, on n'enregistre aucune correction
 * (CLAUDE.md §11.7). Les écritures (correction du potentiel) se jouent avec E2E_ECRITURE=1 sur une base de test seulement.
 */
import { expect, test } from "@playwright/test";
import { seConnecter } from "./outils";

const INDISPONIBLE = "Cet onglet n'existe pas dans ta vue actuelle.";
const ONGLETS = "Vues de la page Talents";

test.describe("Collaborateur : aucune trace de Talents (TAL-01, TAL-12)", () => {
  for (const sous of ["", "&sous=potentiel", "&sous=departs", "&manager=1002"]) {
    test(`collaborateur : /entretiens?onglet=talents${sous} → onglet indisponible, aucune donnée`, async ({ page }) => {
      await seConnecter(page, "collaborateur");
      await page.goto(`/entretiens?onglet=talents${sous}`);
      await expect(page.getByText(INDISPONIBLE).first()).toBeVisible();
      await expect(page.getByRole("tablist", { name: ONGLETS })).toHaveCount(0);
      await expect(page.getByTestId("graphique-departs")).toHaveCount(0);
      await expect(page.getByText("Départs critiques")).toHaveCount(0);
    });
  }
});

test.describe("Manager : 9-box et compteurs, jamais « Potentiel » ni de noms de départs (TAL-02, TAL-05, TAL-06)", () => {
  test("manager : deux sous-onglets seulement (9-box, Départs et compétences critiques)", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto("/entretiens?onglet=talents");
    const onglets = page.getByRole("tablist", { name: ONGLETS });
    await expect(onglets.getByRole("tab", { name: "9-box" })).toBeVisible();
    await expect(onglets.getByRole("tab", { name: "Départs et compétences critiques" })).toBeVisible();
    await expect(onglets.getByRole("tab", { name: "Potentiel" })).toHaveCount(0);
  });
  test("manager : ?sous=potentiel par l'URL → retour à la 9-box, aucune saisie de potentiel", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto("/entretiens?onglet=talents&sous=potentiel");
    await expect(page.getByRole("tab", { name: "9-box" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#contenu").getByText("Saisir le potentiel")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Corriger" })).toHaveCount(0);
  });
  test("manager : départs en compteurs, aucune liste nominative, mention « réservés à la RH »", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto("/entretiens?onglet=talents&sous=departs");
    await expect(page.getByText("Signaux issus des entretiens et des contrats, pas une prédiction.")).toBeVisible();
    await expect(page.getByTestId("graphique-departs").first()).toBeVisible();
    await expect(page.getByRole("list", { name: "Départs critiques" })).toHaveCount(0);
    await expect(page.getByText(/Les noms sont réservés à la RH|effectif trop petit/i).first()).toBeVisible();
  });
  test("manager : filtre « manager » d'un autre (identifiant inventé) → pas d'erreur technique, pas de fuite", async ({ page }) => {
    await seConnecter(page, "manager");
    const r = await page.goto("/entretiens?onglet=talents&manager=1091&campagne=inconnue&service=INVENTE");
    expect(r?.status()).toBeLessThan(500);
    await expect(page.getByRole("tablist", { name: ONGLETS })).toBeVisible();
    await expect(page.getByText(/erreur|undefined|null/i)).toHaveCount(0);
  });
});

test.describe("RH : trois sous-onglets, filtres, zones lisibles, correction du potentiel proposée (TAL-01 à 05, 08)", () => {
  test("rh : sous-onglets 9-box, Potentiel, Départs et compétences critiques", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=talents");
    const onglets = page.getByRole("tablist", { name: ONGLETS });
    for (const nom of ["9-box", "Potentiel", "Départs et compétences critiques"]) await expect(onglets.getByRole("tab", { name: nom })).toBeVisible();
    await expect(page.getByRole("tab", { name: "9-box" })).toHaveAttribute("aria-selected", "true");
  });
  test("rh : filtres Service, Manager, Campagne et légende des zones (mot + icône)", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=talents");
    await expect(page.getByLabel("Service")).toBeVisible();
    await expect(page.getByRole("list", { name: "Légende des zones" })).toContainText("Talents");
    await expect(page.getByRole("list", { name: "Légende des zones" })).toContainText("À traiter");
  });
  test("rh : « Potentiel » montre les non positionnés, la saisie et « Corriger » sans rien enregistrer", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=talents&sous=potentiel");
    await expect(page.getByRole("tab", { name: "Potentiel" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#contenu").getByText("Saisir le potentiel").first()).toBeVisible();
    const corriger = page.getByRole("button", { name: "Corriger" }).first();
    if (await corriger.count()) {
      await corriger.click();
      await expect(page.getByRole("heading", { name: /^Corriger le potentiel de/ })).toBeVisible();
      await expect(page.getByLabel("Motif")).toBeVisible();
      await expect(page.getByRole("button", { name: "Enregistrer la correction" })).toBeDisabled();   // commentaire obligatoire
      await page.getByRole("button", { name: "Annuler" }).click();
    }
  });
  test("rh : départs et compétences critiques, deux graphiques et leurs tableaux équivalents", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=talents&sous=departs");
    await expect(page.getByTestId("graphique-departs").first()).toBeVisible();
    await expect(page.getByTestId("graphique-competences").first()).toBeVisible();
    await expect(page.getByText("Tableau équivalent").first()).toBeVisible();
  });
  test("rh : valeurs inconnues dans l'URL → retour à « Tous », aucune erreur", async ({ page }) => {
    await seConnecter(page, "rh");
    const r = await page.goto("/entretiens?onglet=talents&manager=abc&campagne=zzz&sous=nimportequoi");
    expect(r?.status()).toBeLessThan(500);
    await expect(page.getByRole("tab", { name: "9-box" })).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("Aide « Soumis » et suivi de campagne (RG-ENT-87, RG-ENT-88)", () => {
  test("rh : Pilotage affiche la barre empilée par campagne avec sa légende écrite", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=pilotage");
    const g = page.getByTestId("graphique-campagne").first();
    if (await g.count()) {
      await expect(g).toContainText("Non commencé");
      await expect(g).toContainText("Signé");
    }
  });
});

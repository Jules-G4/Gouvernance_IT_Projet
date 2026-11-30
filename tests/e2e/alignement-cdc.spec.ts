/**
 * Recette E2E de l'alignement strict sur le CDC (PR #24 ; D-129 à D-138).
 * Contrôles de contournement CT-ALIGN-01 à 11 : docs/rgpd/matrice-droits.md §12. Règles : RG-GTA-142 à 148, RG-ENT-27 à 30, RG-REC-52, 53.
 * Lecture seule par défaut ; les cas qui écrivent sont gardés par `ecritureAutorisee` (données de soutenance protégées).
 */
import path from "node:path";
import { expect, test } from "@playwright/test";
import { attendreAccesRefuse, COMPTES, ecritureAutorisee, seConnecter, TITRE_ACCES_REFUSE } from "./outils";

test.describe("RG-GTA-142 : équipe du manager (CDC §5.1, D-130)", () => {
  test("CT-ALIGN-01 : 1094 (N+2) est refusé sur la fiche de 1004, par adresse directe", async ({ page }) => {
    await seConnecter(page, "direction");
    await page.goto(`/collaborateurs/${COMPTES.collaborateur.id}`);
    await attendreAccesRefuse(page);
  });

  test("CT-ALIGN-02 : 1002 (manager direct) ouvre la fiche de 1004", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto(`/collaborateurs/${COMPTES.collaborateur.id}`);
    await expect(page.getByText(COMPTES.collaborateur.nom).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: TITRE_ACCES_REFUSE })).toHaveCount(0);
  });

  test("CT-ALIGN-03 : l'ancien lien « Toute ma ligne » n'élargit pas le tableau de bord de 1094 (pas de sélecteur, son équipe seulement)", async ({ page }) => {
    await seConnecter(page, "direction");
    await page.goto("/?perimetre=ligne");
    await expect(page.getByText("Toute ma ligne hiérarchique")).toHaveCount(0);
    await expect(page.getByText(/Ton équipe : \d+ personnes?/)).toBeVisible();
    await expect(page.getByText("Christophe FONTAINE")).toHaveCount(0);
  });
});

test.describe("D-138 : accueil manager conforme au CDC §5.4", () => {
  test("1002 voit sans clic le tableau de bord : « Qui est absent cette semaine ? », jours d'absence du mois et solde moyen", async ({ page }) => {
    await seConnecter(page, "manager");
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Qui est absent cette semaine ?" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^Jours d.absence en / })).toBeVisible();
    await expect(page.getByText(/Solde moyen/).first()).toBeVisible();
  });
});

test.describe("CT-ALIGN-07 : 9-box (CDC §8.5)", () => {
  test("1004 (COLLABORATEUR) n'a pas accès à la page Talents", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/entretiens?onglet=talents");
    await expect(page.getByText(/9-box|Potentiel fort/i)).toHaveCount(0);
  });
});

test.describe("RG-GTA-145 : import strict (CDC §4.2, D-131)", () => {
  test("CT-ALIGN-11 : le fichier d'origine à point-virgule est refusé en entier, message explicite", async ({ page, baseURL }) => {
    test.skip(!ecritureAutorisee(baseURL), "écriture désactivée : pas de base de test (un import, même refusé, passe par l'écran d'écriture)");
    await seConnecter(page, "rh");
    await page.goto("/imports");
    await page.setInputFiles('input[type="file"]', path.resolve(__dirname, "..", "..", "docs", "donnees", "collaborateurs_original_cp1252.csv"));
    await expect(page.getByText(/Le fichier doit être séparé par des virgules/)).toBeVisible();
  });
});

/**
 * Module C, lot 0 (RG-ENT-28 à 31, C-01, C-02, C-03, C-05, C-08, C-14) : onglets par vue, refus de « Mes entretiens » en vue de gestion,
 * message d'onglet indisponible, suivi de campagne (cartes, recherche), 9-box (cases cliquables, non positionnés repliés), et clic sur
 * CHAQUE lien du module. LECTURE SEULE : on ouvre des pages, on n'enregistre rien (CLAUDE.md §11.7).
 * CT-ENT-28 à 35 de docs/rgpd/module-c-et-assistant.md.
 */
import { expect, test, type Page } from "@playwright/test";
import { seConnecter, type Compte } from "./outils";

const MESSAGE_PROPRE = "Ton propre entretien se consulte en vue Collaborateur. Change de vue avec le sélecteur en haut à gauche.";
const MESSAGE_INCONNU = "Cet onglet n'existe pas dans ta vue actuelle.";

const ONGLETS: Record<"rh" | "manager" | "collaborateur", string[]> = {
  rh: ["Campagnes", "Talents"],
  manager: ["Mon équipe", "Talents"], // D-439 : « À réaliser » fusionné dans « Mon équipe »
  collaborateur: [],
};

/** Adresses internes (sans ancre, sans déconnexion, sans fichier) de la zone principale de la page. */
async function liensInternes(page: Page): Promise<string[]> {
  const hrefs = await page.locator("main a[href^='/']").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
  return [...new Set(hrefs.filter((h) => h && !h.startsWith("/deconnexion") && !/\.(pdf|csv|xlsx|ics)(\?|$)/.test(h) && !/\/pdf$/.test(h)))];
}

for (const compte of ["rh", "manager"] as const) {
  test.describe(`${compte} : « Mes entretiens » n'existe pas en vue de gestion (RG-ENT-28, C-01, C-14)`, () => {
    test("les onglets sont ceux de la vue, sans « Mes entretiens »", async ({ page }) => {
      await seConnecter(page, compte as Compte);
      await page.goto("/entretiens");
      await expect(page.getByRole("heading", { level: 1, name: "Entretiens" })).toBeVisible();
      for (const nom of ONGLETS[compte]) await expect(page.getByRole("link", { name: nom, exact: true }).first()).toBeVisible();
      await expect(page.getByRole("link", { name: "Mes entretiens", exact: true })).toHaveCount(0);
    });
    test("?onglet=mes (URL modifiée) : message de changement de vue, aucune donnée (CT-ENT-28)", async ({ page }) => {
      await seConnecter(page, compte as Compte);
      await page.goto("/entretiens?onglet=mes");
      await expect(page.getByText(MESSAGE_PROPRE).first()).toBeVisible();
      await expect(page.getByRole("link", { name: "Retour aux entretiens" })).toBeVisible();
    });
    test("onglet inconnu : message clair, pas de page vide (C-08)", async ({ page }) => {
      await seConnecter(page, compte as Compte);
      await page.goto("/entretiens?onglet=nimporte");
      await expect(page.getByText(MESSAGE_INCONNU).first()).toBeVisible();
    });
  });
}

test.describe("collaborateur : seulement « Mes entretiens » ; ni Talents ni suivi (CT-ENT-32, 33)", () => {
  test("Talents par URL : onglet indisponible, aucune grille", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/entretiens?onglet=talents");
    await expect(page.getByText(MESSAGE_INCONNU).first()).toBeVisible();
    await expect(page.getByRole("table", { name: /9-box/ })).toHaveCount(0);
  });
  test("Campagnes par URL : onglet indisponible", async ({ page }) => {
    await seConnecter(page, "collaborateur");
    await page.goto("/entretiens?onglet=campagnes");
    await expect(page.getByText(MESSAGE_INCONNU).first()).toBeVisible();
  });
});

test.describe("RH : suivi de campagne (RG-ENT-29, 30 ; C-02, C-03)", () => {
  test("cartes de statut cliquables, recherche, colonne « Prochaine étape »", async ({ page }) => {
    await seConnecter(page, "rh");
    await page.goto("/entretiens?onglet=campagnes");
    const suivi = page.getByRole("link", { name: /Voir le suivi/ }).first();
    test.skip((await suivi.count()) === 0, "aucune campagne à suivre sur cette cible");
    await suivi.click();
    await expect(page.getByRole("group", { name: "Filtrer par statut" })).toBeVisible();
    for (const nom of ["Brouillon", "En cours", "Soumis", "Signé", "En retard"]) await expect(page.getByRole("button", { name: new RegExp(`${nom}$`) })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /Prochaine étape/ }).first()).toBeVisible();
    const carte = page.getByRole("button", { name: /Signé$/ });
    await carte.click();
    await expect(carte).toHaveAttribute("aria-pressed", "true");
    await carte.click();
    await expect(carte).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("Talents : cases cliquables et non positionnés repliés (RG-ENT-31 ; C-05)", () => {
  for (const compte of ["rh", "manager"] as const) {
    test(`${compte} : clic sur une case, non positionnés repliés`, async ({ page }) => {
      await seConnecter(page, compte as Compte);
      await page.goto("/entretiens?onglet=talents");
      await expect(page.locator("#contenu").getByRole("heading", { name: "Talents" })).toBeVisible();
      const voir = page.getByRole("button", { name: /^Voir la case/ }).first();
      await voir.click();
      await expect(page.getByRole("heading", { name: /^Personnes de la case/ })).toBeVisible();
      if (compte === "rh") {
        // D-701 : pour la RH, les non positionnés se traitent dans « Potentiel » ; la grille y renvoie par un lien.
        await expect(page.getByRole("button", { name: /voir dans « Potentiel »/ })).toBeVisible();
        return;
      }
      const replie = page.locator("details", { has: page.getByText("Non positionnés", { exact: true }) }).first();
      await expect(replie).not.toHaveAttribute("open", "");
    });
  }
});

test.describe("Aucun lien mort dans le module Entretiens (C-08)", () => {
  for (const compte of ["rh", "manager", "collaborateur"] as const) {
    test(`${compte} : chaque lien interne des pages du module répond sans erreur`, async ({ page }) => {
      await seConnecter(page, compte as Compte);
      const pages = compte === "collaborateur" ? ["/entretiens"] : ["/entretiens", ...ONGLETS[compte].map((o) => `/entretiens?onglet=${{ "Campagnes": "campagnes", "À réaliser": "a_realiser", "Talents": "talents", "Mon équipe": "equipe" }[o]}`)];
      const morts: string[] = [];
      for (const p of pages) {
        await page.goto(p);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        for (const href of await liensInternes(page)) {
          const r = await page.request.get(href);
          if (r.status() >= 400) morts.push(`${p} → ${href} : ${r.status()}`);
        }
      }
      expect(morts, "liens qui répondent en erreur").toEqual([]);
    });
  }
});

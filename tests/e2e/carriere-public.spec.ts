/**
 * Site carrière public — visiteur anonyme (RG-CAR-01 à 04, 08, 21 ; CT-CAR-01, 02, 09, 26, 27, 28, 39, 45, 47, 48).
 * Spécification : docs/regles/site-carriere.md, docs/rgpd/site-carriere.md, docs/maquettes/site-carriere.md (D-121 à D-124).
 * Plan : docs/recette/plan-site-carriere.md (section 9, recette en ligne).
 *
 * LECTURE SEULE : aucun envoi de candidature ici (voir carriere-depot.spec.ts, protégé par la garde d'écriture).
 *
 * Variables facultatives (état attendu de la configuration Vercel, à fixer par l'équipe avant de lancer) :
 *   E2E_CARRIERE_DEPOT = "ouvert" | "ferme"   : état attendu du dépôt (sinon : on vérifie seulement la cohérence des deux états possibles)
 *   E2E_CARRIERE_DEMO  = "oui" | "non"        : bandeau « Démonstration » attendu ou non
 * Jeu de données en ligne au 30/11/2026 (base de prod) : 3 offres « Publiée » non clôturées (Data Analyst RH, Gestionnaire paie,
 * Responsable paie) ; 2 offres « Pourvue » (Chargé(e) de paie, Chargé(e) de recrutement) qui ne doivent PAS apparaître.
 */
import { expect, test, type Page } from "@playwright/test";
import { MSG_CAR } from "../../src/lib/carriere/messages";

// 09/12/2026 : le RH a publié d'autres offres (12 en ligne) et « Gestionnaire paie » n'est plus publiée : on contrôle les deux offres stables ; les offres Pourvues restent absentes.
const OFFRES_VISIBLES = ["Data Analyst RH", "Responsable paie"];
const OFFRES_MASQUEES = ["Chargé(e) de paie", "Chargé(e) de recrutement"];
/** Noms des managers rattachés (1002, 1024, 1094) : jamais affichés côté public (RG-CAR-03, liste blanche). */
const NOMS_INTERDITS = ["FRANCOIS", "LACROIX", "PERRIN"];
const DEPOT = process.env.E2E_CARRIERE_DEPOT; // "ouvert" | "ferme" | undefined
const DEMO = process.env.E2E_CARRIERE_DEMO; // "oui" | "non" | undefined

/** Aucun repère « [à renseigner] » ni crochet de gabarit ne doit être visible du public (D-124, CT-CAR-39, 48). */
async function sansCrochet(page: Page): Promise<void> {
  const texte = await page.locator("main").innerText();
  expect(texte).not.toMatch(/\[[^\]]{3,}\]/);
}

/** Ouvre la fiche d'une offre visible depuis la liste et renvoie son adresse. */
async function ouvrirOffre(page: Page, intitule: string): Promise<string> {
  await page.goto("/carrieres");
  await page.getByRole("link", { name: new RegExp(`^${intitule.replace(/[()]/g, "\\$&")}`) }).click();
  await expect(page).toHaveURL(/\/carrieres\/[0-9a-f]{32}$/);
  return page.url();
}

test.describe("Liste des offres (SC-01)", () => {
  test("RG-CAR-01 : la liste s'ouvre sans connexion", async ({ page }) => {
    await page.goto("/carrieres");
    await expect(page).toHaveURL(/\/carrieres$/);
    await expect(page.getByRole("heading", { level: 1, name: MSG_CAR.TITRE_LISTE })).toBeVisible();
  });

  test("RG-CAR-02 : seules les offres « Publiée » non clôturées sont listées", async ({ page }) => {
    await page.goto("/carrieres");
    for (const o of OFFRES_VISIBLES) await expect(page.getByRole("heading", { level: 2, name: o })).toBeVisible();
    for (const o of OFFRES_MASQUEES) await expect(page.getByRole("heading", { level: 2, name: o })).toHaveCount(0);
  });

  test("RG-CAR-03 / CT-CAR-01 : aucun nom de manager ni donnée interne sur la liste", async ({ page }) => {
    await page.goto("/carrieres");
    const texte = (await page.locator("body").innerText()).toUpperCase();
    for (const nom of NOMS_INTERDITS) expect(texte).not.toContain(nom);
    expect(texte).not.toMatch(/NIVEAU DE CLASSIFICATION|CANDIDATURES? REÇUES?|ID_MANAGER/);
  });

  test("RG-CAR-21 : bandeau de démonstration conforme à la configuration", async ({ page }) => {
    test.skip(!DEMO, "E2E_CARRIERE_DEMO non renseigné : état attendu inconnu");
    await page.goto("/carrieres");
    const bandeau = page.getByText(MSG_CAR.BANDEAU_DEMO);
    if (DEMO === "oui") await expect(bandeau).toBeVisible();
    else await expect(bandeau).toHaveCount(0);
  });

  test("CT-CAR-26 : en démonstration, la page n'est pas indexable (noindex)", async ({ page }) => {
    test.skip(DEMO !== "oui", "seulement si E2E_CARRIERE_DEMO=oui");
    await page.goto("/carrieres");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});

test.describe("Fiche d'une offre (SC-02) et offre introuvable (SC-06)", () => {
  test("RG-CAR-03 : la fiche montre les champs publics, sans nom de manager", async ({ page }) => {
    await ouvrirOffre(page, "Responsable paie");
    await expect(page.getByRole("heading", { level: 1, name: "Responsable paie" })).toBeVisible();
    await expect(page.getByText("Description du poste")).toBeVisible();
    const texte = (await page.locator("body").innerText()).toUpperCase();
    for (const nom of NOMS_INTERDITS) expect(texte).not.toContain(nom);
    await sansCrochet(page);
  });

  test("RG-CAR-04 / CT-CAR-02 : référence inexistante, mal formée ou d'une offre Pourvue : même message", async ({ page }) => {
    const codes = new Set<number | undefined>();
    for (const ref of ["0123456789abcdef0123456789abcdef", "pas-une-reference", "1", "%27%20or%201%3D1"]) {
      const rep = await page.goto(`/carrieres/${ref}`);
      await expect(page.getByText(MSG_CAR.OFFRE_INTROUVABLE).first()).toBeVisible();
      codes.add(rep?.status());
    }
    expect(codes.size, `un seul code HTTP pour tous les cas (obtenu : ${[...codes].join(", ")})`).toBe(1);
  });

  test("CT-CAR-47, 48 : bouton « Postuler » présent si le dépôt est ouvert, phrase de fermeture sinon", async ({ page }) => {
    await ouvrirOffre(page, "Data Analyst RH");
    const postuler = page.getByRole("link", { name: /Postuler/ });
    const ferme = page.getByText(MSG_CAR.INDISPONIBLE);
    if (DEPOT === "ouvert") { await expect(postuler.first()).toBeVisible(); await expect(ferme).toHaveCount(0); }
    else if (DEPOT === "ferme") { await expect(ferme.first()).toBeVisible(); await expect(postuler).toHaveCount(0); }
    else expect((await postuler.count()) > 0 !== (await ferme.count()) > 0, "exactement un des deux états").toBe(true);
    await sansCrochet(page);
  });
});

test.describe("Formulaire de candidature (SC-03, SC-03b)", () => {
  test("RG-CAR-08, D-123, D-124 : dépôt ouvert → formulaire complet et texte d'information version 3", async ({ page }) => {
    test.skip(DEPOT !== "ouvert", "seulement si E2E_CARRIERE_DEPOT=ouvert");
    const url = await ouvrirOffre(page, "Data Analyst RH");
    await page.goto(`${new URL(url).pathname}/postuler`);
    for (const libelle of ["Nom", "Prénom", "Adresse e-mail", "Téléphone (facultatif)"]) {
      await expect(page.getByLabel(libelle, { exact: false }).first()).toBeVisible();
    }
    await expect(page.locator("#cv")).toHaveAttribute("accept", "application/pdf");
    await expect(page.getByText("CV en PDF (obligatoire, 2 Mo au plus)").first()).toBeVisible();
    await expect(page.getByText(/demander la suppression de votre CV seul/)).toBeVisible(); // ajout de la version 3
    await expect(page.getByText(MSG_CAR.CASE_LIBELLE)).toBeVisible();
    await expect(page.getByText(MSG_CAR.SOUS_BOUTON)).toBeVisible();
    await expect(page.getByRole("button", { name: "Envoyer ma candidature" })).toBeVisible();
    await sansCrochet(page);
  });

  test("RG-CAR-06 : envoi sans CV refusé dans le navigateur, rien n'est envoyé", async ({ page }) => {
    test.skip(DEPOT !== "ouvert", "seulement si E2E_CARRIERE_DEPOT=ouvert");
    const url = await ouvrirOffre(page, "Data Analyst RH");
    await page.goto(`${new URL(url).pathname}/postuler`);
    await page.getByLabel("Nom", { exact: true }).fill("TEST");
    await page.getByLabel("Prénom", { exact: true }).fill("Samir");
    await page.getByLabel("Adresse e-mail").fill("samir.test@example.org");
    await page.getByText(MSG_CAR.CASE_LIBELLE).click();
    await page.getByRole("button", { name: "Envoyer ma candidature" }).click();
    await expect(page).toHaveURL(/\/postuler$/); // aucun accusé : on reste sur le formulaire
    await expect(page.getByRole("heading", { name: MSG_CAR.RECU_TITRE })).toHaveCount(0);
  });

  test("CT-CAR-47 : dépôt fermé → un seul écran, aucun motif exposé", async ({ page }) => {
    test.skip(DEPOT !== "ferme", "seulement si E2E_CARRIERE_DEPOT=ferme");
    const url = await ouvrirOffre(page, "Data Analyst RH");
    await page.goto(`${new URL(url).pathname}/postuler`);
    await expect(page.getByText(MSG_CAR.INDISPONIBLE).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Envoyer ma candidature" })).toHaveCount(0);
    const texte = await page.locator("body").innerText();
    expect(texte).not.toMatch(/CARRIERE_|interrupteur|hebergeur|secret|manques/i);
  });

  test("RG-CAR-16 : l'accusé ne s'affiche pas sans envoi (accès direct)", async ({ page }) => {
    await page.goto("/carrieres/candidature-recue");
    await expect(page.getByText(/Votre référence/)).toHaveCount(0);
    await expect(page.getByRole("link", { name: MSG_CAR.VOIR_OFFRES }).first()).toBeVisible();
  });
});

test.describe("Mentions légales (SC-07)", () => {
  test("QRC-14 : mentions légales accessibles, sans crochet ni « à renseigner »", async ({ page }) => {
    await page.goto("/carrieres/mentions-legales");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/à renseigner/i);
    await sansCrochet(page);
  });
});

test.describe("Sécurité de la partie publique", () => {
  test("CT-CAR-27 : aucune requête vers un domaine tiers, aucun cookie posé", async ({ page, baseURL, context }) => {
    const hote = new URL(baseURL!).host;
    const tiers: string[] = [];
    page.on("request", (r) => { const h = new URL(r.url()).host; if (h && h !== hote && !r.url().startsWith("data:")) tiers.push(r.url()); });
    await page.goto("/carrieres");
    await page.getByRole("link", { name: /^Responsable paie/ }).click();
    await page.goto("/carrieres/mentions-legales");
    expect(tiers, "requêtes tierces").toEqual([]);
    expect(await context.cookies(), "cookies").toEqual([]);
  });

  test("CT-CAR-28 : en-têtes de sécurité et HTTPS forcé", async ({ request, baseURL }) => {
    test.skip(!baseURL?.startsWith("https://"), "en ligne seulement");
    const rep = await request.get("/carrieres");
    const h = rep.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["content-security-policy"] ?? "").toContain("frame-ancestors 'none'");
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["strict-transport-security"], "HSTS posé par Vercel").toBeTruthy();
  });

  test("CT-CAR-37 : une écriture directe (POST) sur la liste est refusée (ANO-CAR-11, Mineure, ouverte : 200 en local)", async ({ request }) => {
    const rep = await request.post("/carrieres", { data: "x", failOnStatusCode: false });
    expect(rep.status()).toBeGreaterThanOrEqual(400);
  });

  test("CT-CAR-09 : sans connexion, les pages internes du recrutement renvoient vers la connexion", async ({ page }) => {
    for (const adresse of ["/recrutement", "/recrutement/statistiques", "/recrutement/vivier", "/collaborateurs", "/imports"]) {
      await page.goto(adresse);
      await expect(page, adresse).toHaveURL(/\/connexion/);
    }
  });

  test("CT-CAR-09 : sans secret, la tâche de purge refuse (401)", async ({ request }) => {
    const rep = await request.get("/api/cron/carrieres-purge", { failOnStatusCode: false });
    expect(rep.status()).toBe(401);
  });

  test("CT-CAR-45 : variantes d'adresse autour de /carrieres : aucune page interne servie sans connexion", async ({ page }) => {
    for (const adresse of ["/carrieres-x", "/Carrieres", "/carrieres/..%2frecrutement", "/carrieres/%2e%2e/recrutement"]) {
      await page.goto(adresse);
      const texte = await page.locator("body").innerText();
      expect(texte, adresse).not.toMatch(/Kanban|Nouvelle offre|Statistiques du recrutement/);
    }
  });
});

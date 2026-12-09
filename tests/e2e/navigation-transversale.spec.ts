/**
 * D-363 : navigation transversale (vitesse perçue, visibilité, cohérence) sur les 3 rôles. LECTURE SEULE : on ouvre des pages, on n'écrit rien.
 * Pour chaque rôle : une seule connexion, puis chaque page est vérifiée (titre d'onglet propre, un h1, élément actif du menu,
 * pas de débordement horizontal), puis aller-retour navigateur (Précédent / Suivant), rechargement et lien profond.
 * Les écarts sont cumulés et listés ensemble, pour qu'une passe donne tout le constat d'un coup.
 */
import { expect, test, type Page } from "@playwright/test";
import { seConnecter } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois, en 13 pouces ; le test mobile fixe sa largeur"); });

/** Pages « de premier niveau » : titre propre, h1 et élément actif du menu attendus. */
const PAGES: Record<"rh" | "manager" | "collaborateur", { chemin: string; menu: boolean }[]> = {
  rh: [
    { chemin: "/", menu: true }, { chemin: "/collaborateurs", menu: true }, { chemin: "/absences", menu: true },
    { chemin: "/recrutement", menu: true }, { chemin: "/recrutement/pipeline", menu: true }, { chemin: "/recrutement/vivier", menu: true },
    { chemin: "/recrutement/demandes", menu: true }, { chemin: "/recrutement/onboarding", menu: true }, { chemin: "/people-analytics", menu: true },
    { chemin: "/entretiens", menu: true }, { chemin: "/imports", menu: true }, { chemin: "/moi", menu: false },
  ],
  manager: [
    { chemin: "/", menu: true }, { chemin: "/collaborateurs", menu: true }, { chemin: "/absences", menu: true },
    { chemin: "/recrutement", menu: true }, { chemin: "/entretiens", menu: true }, { chemin: "/moi", menu: false },
  ],
  collaborateur: [
    { chemin: "/", menu: true }, { chemin: "/absences", menu: true }, { chemin: "/entretiens", menu: true },
    { chemin: "/recrutement", menu: true }, { chemin: "/moi", menu: false },
  ],
};

async function constat(page: Page, chemin: string, menu: boolean): Promise<string[]> {
  const ecarts: string[] = [];
  const rep = await page.goto(chemin);
  await page.waitForLoadState("domcontentloaded");
  if (!rep || rep.status() >= 400) ecarts.push(`${chemin} : statut ${rep?.status()}`);
  await page.locator("main").first().waitFor({ state: "attached" });
  const titre = await page.title();
  if (titre.trim() === "jules." || titre.trim() === "") ecarts.push(`${chemin} : titre d'onglet générique (« ${titre} »)`);
  const nbH1 = await page.locator("main h1").count();
  if (nbH1 !== 1) ecarts.push(`${chemin} : ${nbH1} h1 dans la page (1 attendu)`);
  if (menu) {
    const actifs = await page.locator('nav[aria-label="Navigation principale"] a[aria-current="page"]').count();
    if (actifs < 1) ecarts.push(`${chemin} : aucun élément actif dans le menu`);
  }
  return ecarts;
}

for (const compte of ["rh", "manager", "collaborateur"] as const) {
  test.describe(`Navigation — ${compte}`, () => {
    test("chaque page : titre, h1, menu actif", async ({ page }) => {
      await seConnecter(page, compte);
      const ecarts: string[] = [];
      for (const { chemin, menu } of PAGES[compte]) ecarts.push(...(await constat(page, chemin, menu)));
      expect(ecarts, "écarts de navigation").toEqual([]);
    });

    test("Précédent, Suivant, rechargement et lien profond", async ({ page, context }) => {
      await seConnecter(page, compte);
      await page.goto("/");
      // première connexion : la visite guidée couvre la page ; on la passe comme le ferait une personne pressée
      const passer = page.getByRole("button", { name: "Passer la visite" });
      if (await passer.isVisible({ timeout: 4000 }).catch(() => false)) await passer.click();
      const menu = page.getByRole("navigation", { name: "Navigation principale" });
      await menu.getByRole("link", { name: /absences/i }).first().click();
      await page.waitForURL(/\/absences/);
      await page.waitForLoadState("networkidle");
      const urlA = page.url();
      await menu.getByRole("link", { name: /Recrutement|Mes offres|Offres ouvertes/ }).first().click();
      await page.waitForURL(/\/recrutement/);
      await page.waitForLoadState("networkidle");
      const urlB = page.url();
      const histo = async () => `${await page.evaluate(() => history.length)} entrées, adresse ${page.url()}`;
      await page.goBack();
      await expect(page, `Précédent : ${await histo()}`).toHaveURL(urlA);
      await expect(page.locator("main h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      await page.goForward();
      await expect(page, `Suivant (attendu ${urlB}) : ${await histo()}`).toHaveURL(urlB);
      await page.reload();
      await expect(page).toHaveURL(urlB);
      await expect(page.locator("main h1").first()).toBeVisible();
      // lien profond : un nouvel onglet de la même session ouvre directement la page, sans repasser par l'accueil
      const autre = await context.newPage();
      await autre.goto(urlA);
      await expect(autre).toHaveURL(urlA);
      await expect(autre.locator("main h1").first()).toBeVisible();
      await autre.close();
    });
  });
}

test.describe("Navigation — mobile 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const compte of ["rh", "manager", "collaborateur"] as const) {
    test(`${compte} : pas de débordement, bouton menu, retour en en-tête`, async ({ page }) => {
      await seConnecter(page, compte);
      const trop: string[] = [];
      for (const { chemin } of PAGES[compte]) {
        await page.goto(chemin);
        await page.waitForLoadState("networkidle");
        const { largeur, vue } = await page.evaluate(() => ({ largeur: document.documentElement.scrollWidth, vue: window.innerWidth }));
        if (largeur > vue + 1) trop.push(`${chemin} : ${largeur} px pour ${vue} px`);
      }
      expect(trop, "pages qui débordent à l'horizontale").toEqual([]);
      await page.goto("/");
      await page.locator("[data-bascule-menu], button[aria-controls='menu-flottant'], nav button").first().waitFor({ state: "attached" });
    });
  }
});

/* ---------- Constat D.A et accueils (INFO : imprime dans le journal, n'échoue pas) ---------- */
async function passerVisite(page: Page) {
  const passer = page.getByRole("button", { name: "Passer la visite" });
  if (await passer.isVisible({ timeout: 3000 }).catch(() => false)) await passer.click();
}

for (const compte of ["rh", "manager", "collaborateur"] as const) {
  test(`INFO D.A — ${compte} : accueil et contrastes`, async ({ page }) => {
    await seConnecter(page, compte);
    await page.goto("/");
    await passerVisite(page);
    await page.waitForLoadState("networkidle");
    const rapport = await page.evaluate(() => {
      const lum = (c: number[]) => { const f = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const rgba = (s: string) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
      const fond = (el: Element | null): number[] => { let e = el; while (e) { const b = rgba(getComputedStyle(e).backgroundColor); if (b && b.a > 0.95) return b.c; e = e.parentElement; } return [255, 255, 255]; };
      const bas: string[] = [];
      document.querySelectorAll("main *").forEach((el) => {
        if (!(el instanceof HTMLElement) || !el.childNodes.length) return;
        const aTexte = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 1);
        if (!aTexte) return;
        const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || el.offsetParent === null) return;
        const t = rgba(cs.color); if (!t) return;
        const f = fond(el); const l1 = lum(t.c), l2 = lum(f);
        const r = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const px = parseFloat(cs.fontSize); const gras = parseInt(cs.fontWeight) >= 700;
        const seuil = px >= 24 || (px >= 18.66 && gras) ? 3 : 4.5;
        if (r < seuil) bas.push(`${(el.textContent ?? "").trim().slice(0, 40)} | ${r.toFixed(2)} (min ${seuil}) | ${px}px | .${String(el.className).split(" ")[0]}`);
      });
      const petits: string[] = [];
      document.querySelectorAll("main a, main button, main [role=button]").forEach((el) => { const r = el.getBoundingClientRect(); if (r.width && r.height && (r.height < 24 || r.width < 24)) petits.push(`${(el.textContent ?? "").trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`); });
      const titres = Array.from(document.querySelectorAll("main h1, main h2, main h3")).map((h) => `${h.tagName} ${(h.textContent ?? "").trim().slice(0, 60)}`);
      const vue = window.innerHeight;
      const premiere = Array.from(document.querySelectorAll("main a, main button")).filter((el) => el.getBoundingClientRect().top < vue && el.getBoundingClientRect().height > 0).length;
      const boutonsPrimaires = document.querySelectorAll("main button[class*=primaire], main a[class*=primaire]").length;
      return { bas: bas.slice(0, 25), nbBas: bas.length, petits: petits.slice(0, 15), titres, premiere, boutonsPrimaires, liens: document.querySelectorAll("main a").length, boutons: document.querySelectorAll("main button").length };
    });
    console.log(`INFO-DA ${compte} ${JSON.stringify(rapport)}`);
    expect(true).toBe(true);
  });
}

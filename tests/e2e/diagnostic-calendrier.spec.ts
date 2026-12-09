/** D-365 : diagnostic LECTURE SEULE : requêtes émises par /recrutement/calendrier pendant 10 s (la page n'atteint jamais « network idle »). */
import { test } from "@playwright/test";
import { seConnecter } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois"); });

test("INFO calendrier : requêtes pendant 10 s", async ({ page }) => {
  await seConnecter(page, "rh");
  await page.goto("/");
  const passer = page.getByRole("button", { name: "Passer la visite" });
  if (await passer.isVisible({ timeout: 3000 }).catch(() => false)) await passer.click();
  const vues: string[] = [];
  page.on("request", (r) => vues.push(`${r.method()} ${r.url().replace(/^https?:\/\/[^/]+/, "").slice(0, 110)}`));
  await page.goto("/recrutement/calendrier", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(10_000);
  const compte: Record<string, number> = {};
  for (const v of vues) compte[v] = (compte[v] ?? 0) + 1;
  const haut = Object.entries(compte).sort((a, b) => b[1] - a[1]).slice(0, 12);
  console.log(`INFO-CAL total=${vues.length} ${JSON.stringify(haut)}`);
});

/** Mesure (pas un test de non-régression) : temps de chargement de chaque onglet de People analytics en production, RH, 3 passages. Les temps sont écrits dans le journal du job (« TEMPS_PA »). */
import { test } from "@playwright/test";
import { seConnecter } from "./outils";

const ONGLETS = ["", "?onglet=effectifs", "?onglet=recrutement", "?onglet=rapports", "?onglet=insights"];

test("RH : temps de chargement des onglets de People analytics", async ({ page }) => {
  test.setTimeout(240_000);
  await seConnecter(page, "rh");
  for (const o of ONGLETS) {
    const t: number[] = [];
    for (let i = 0; i < 3; i++) {
      const d = Date.now();
      await page.goto(`/people-analytics${o}`, { waitUntil: "load" });
      await page.getByRole("heading", { level: 1, name: "People analytics" }).waitFor({ timeout: 60_000 });
      t.push(Date.now() - d);
    }
    console.log(`TEMPS_PA ${o || "?onglet=synthese"} ${t.join(" ms, ")} ms`);
  }
});

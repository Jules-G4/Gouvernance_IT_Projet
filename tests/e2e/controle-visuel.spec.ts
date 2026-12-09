/**
 * D-379 : détecteur de défauts visuels sur les écrans des 3 rôles (1440 px et 390 px). LECTURE SEULE.
 * Défauts cherchés : débordement horizontal, texte vertical (colonne étroite), bouton ou lien dont le centre est recouvert par un autre
 * élément (clic intercepté), blocs voisins collés (écart < 2 px entre deux cartes), texte coupé. Les défauts sont listés dans le journal
 * (« DEFAUT ») et la page est capturée dans captures/ (publiée par le workflow) pour être regardée à l'œil.
 * Variable CONTROLE_VISUEL_STRICT=1 : le test échoue s'il reste un défaut.
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { seConnecter, type Compte } from "./outils";

test.beforeEach(({}, info) => { test.skip(info.project.name !== "ecran-13-pouces", "joué une fois ; les largeurs sont fixées dans le test"); });
test.setTimeout(300_000);

const ECRANS: Record<"rh" | "manager" | "collaborateur", [string, string][]> = {
  rh: [["accueil", "/"], ["recrutement", "/recrutement"], ["pipeline", "/recrutement/pipeline"], ["vivier", "/recrutement/vivier"], ["demandes", "/recrutement/demandes"], ["calendrier", "/recrutement/calendrier"], ["statistiques", "/recrutement/statistiques"], ["onboarding", "/onboarding"], ["departs", "/onboarding/departs"], ["pa-synthese", "/people-analytics"], ["pa-effectifs", "/people-analytics?onglet=effectifs"], ["pa-recrutement", "/people-analytics?onglet=recrutement"], ["pa-rapports", "/people-analytics?onglet=rapports"], ["absences", "/absences"], ["entretiens", "/entretiens"], ["collaborateurs", "/collaborateurs"], ["imports", "/imports"], ["moi", "/moi"]],
  manager: [["accueil", "/"], ["recrutement", "/recrutement"], ["collaborateurs", "/collaborateurs"], ["absences", "/absences"], ["entretiens", "/entretiens"], ["moi", "/moi"]],
  collaborateur: [["accueil", "/"], ["recrutement", "/recrutement"], ["absences", "/absences"], ["entretiens", "/entretiens"], ["moi", "/moi"]],
};

async function detecter(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const defauts: string[] = [];
    const de = document.documentElement;
    if (de.scrollWidth > de.clientWidth + 1) defauts.push(`débordement horizontal (${de.scrollWidth} > ${de.clientWidth})`);
    const decrit = (e: Element) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : ""} « ${(e.textContent ?? "").trim().slice(0, 40)} »`;
    const visible = (e: Element) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
    // texte vertical : élément texte étroit et très haut
    for (const e of Array.from(document.querySelectorAll("main p, main span, main li, main td, main h1, main h2, main h3, main label, main a, main button"))) {
      if (!visible(e)) continue;
      const t = (e.textContent ?? "").trim();
      if (t.length < 6 || e.children.length > 0) continue;
      const r = e.getBoundingClientRect();
      if (r.width < 40 && r.height > r.width * 3 && r.height > 80) defauts.push(`texte vertical/colonne étroite : ${decrit(e)} (${Math.round(r.width)}×${Math.round(r.height)})`);
    }
    // clic intercepté : le centre d'un lien/bouton visible, dans la fenêtre, doit appartenir à l'élément ou à un de ses parents/enfants
    for (const e of Array.from(document.querySelectorAll("main a[href], main button:not([disabled])"))) {
      if (!visible(e)) continue;
      const r = e.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || r.width < 4) continue;
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const haut = document.elementFromPoint(x, y);
      const fixe = (n: Element | null) => { for (let x = n; x; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === "fixed" || p === "sticky") return true; } return false; };
      const memeLigne = haut?.closest("tr") && haut.closest("tr") === e.closest("tr");
      if (haut && !memeLigne && !fixe(haut) && !e.contains(haut) && !haut.contains(e)) defauts.push(`clic intercepté : ${decrit(e)} recouvert par ${decrit(haut)}`);
    }
    // blocs collés : deux cartes consécutives (même parent) sans espace
    for (const parent of Array.from(document.querySelectorAll("main *"))) {
      const kids = Array.from(parent.children).filter((c) => visible(c));
      for (let i = 0; i + 1 < kids.length; i++) {
        const a = kids[i], b = kids[i + 1];
        const sa = getComputedStyle(a), sb = getComputedStyle(b);
        const habille = (s: CSSStyleDeclaration) => s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.borderTopWidth !== "0px" || s.boxShadow !== "none";
        if (!habille(sa) || !habille(sb)) continue;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        if (ra.width < 120 || rb.width < 120 || ra.height < 30 || rb.height < 30) continue;
        const chevauche = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 60;
        if (chevauche && rb.top - ra.bottom < 2 && rb.top - ra.bottom > -2 && a.tagName !== "TR" && a.tagName !== "TD" && a.tagName !== "TH") defauts.push(`blocs collés : ${decrit(a)} / ${decrit(b)}`);
      }
    }
    // texte coupé : élément avec overflow caché dont le contenu dépasse (hors pastilles volontairement tronquées)
    for (const e of Array.from(document.querySelectorAll("main p, main h1, main h2, main h3, main li, main td"))) {
      if (!visible(e)) continue;
      if (e.classList.contains("sr-only") || /titreRecherche/.test(String(e.className))) continue;
      const cs = getComputedStyle(e);
      if ((cs.overflow === "hidden" || cs.overflowX === "hidden") && cs.textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 2) defauts.push(`texte coupé : ${decrit(e)}`);
    }
    return Array.from(new Set(defauts));
  });
}

for (const [largeur, hauteur] of [[1440, 900], [390, 844]] as const) {
  for (const compte of ["rh", "manager", "collaborateur"] as const) {
    test(`défauts visuels — ${compte} ${largeur}`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: hauteur });
      mkdirSync("captures", { recursive: true });
      await seConnecter(page, compte);
      await page.goto("/");
      const passer = page.getByRole("button", { name: "Passer la visite" });
      if (await passer.isVisible({ timeout: 3000 }).catch(() => false)) await passer.click();
      const tous: string[] = [];
      for (const [nom, chemin] of ECRANS[compte]) {
        try {
          await page.goto(chemin);
          await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(500);
          await page.screenshot({ path: `captures/${compte}-${largeur}-${nom}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
          const d = await detecter(page);
          for (const x of d) { tous.push(`${nom}: ${x}`); console.log(`DEFAUT ${compte} ${largeur} ${nom} : ${x}`); }
        } catch (e) { console.log(`ABSENT ${compte} ${largeur} ${nom} : ${String(e).slice(0, 80)}`); }
      }
      console.log(`BILAN ${compte} ${largeur} : ${tous.length} défaut(s)`);
      if (process.env.CONTROLE_VISUEL_STRICT === "1") expect(tous).toEqual([]);
    });
  }
}

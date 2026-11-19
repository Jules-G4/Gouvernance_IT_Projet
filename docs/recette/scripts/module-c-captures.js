// testeur-qa : captures 390 px et bureau (1280 px) des écrans du module C SANS base, sur une page d'exemple (données d'exemple fictives)
// servie par une COPIE hors dépôt du commit testé. Usage : node module-c-captures.js <URL-de-base> <dossier-de-sortie>
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:3199';
const OUT = process.argv[3] || '.';
const ECRANS = [['rh', 'campagnes'], ['rh', 'talents'], ['manager', 'a_realiser'], ['manager', 'talents'], ['collab', 'mes']];
(async () => {
  const b = await chromium.launch();
  const rapport = [];
  for (const [nom, vp] of [['390', { width: 390, height: 844 }], ['bureau-1280', { width: 1280, height: 800 }]]) {
    const ctx = await b.newContext({ viewport: vp });
    const page = await ctx.newPage();
    for (const [r, e] of ECRANS) {
      await page.goto(`${BASE}/demo-qa?r=${r}&e=${e}`, { waitUntil: 'networkidle' });
      const info = await page.evaluate(() => ({
        debordement: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        entreesMenu: [...document.querySelectorAll('nav a')].filter((a) => a.getAttribute('href') === '/entretiens').length,
        libellesMenu: [...new Set([...document.querySelectorAll('nav a')].map((a) => a.textContent.trim()))],
        onglets: [...document.querySelectorAll('[role=tablist] a, nav[aria-label="Sections des entretiens"] a')].map((a) => a.textContent.trim()),
      }));
      rapport.push({ vue: nom, r, e, ...info });
      await page.screenshot({ path: `${OUT}/module-c-${r}-${e}-${nom}.png`, fullPage: true });
    }
    await ctx.close();
  }
  console.log(JSON.stringify(rapport, null, 1));
  await b.close();
})();

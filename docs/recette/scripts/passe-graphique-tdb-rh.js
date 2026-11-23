// Passe visuelle du tableau de bord RH « Où en est l'entreprise ? » : 390 / 768 / 1280 px, états normal, petits effectifs, indisponible, base vide, non applicable.
// Usage : node passe-graphique-tdb-rh.js <URL de la copie avec /demo-tbrh> <dossier>   (copie hors dépôt, vrais composants et feuilles de style, données fictives)
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE = 'http://localhost:3377', OUT = '.'] = process.argv.slice(2);
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const CAPTURES = { 'normal@1280': 'tdb-rh-normal-1280', 'normal@768': 'tdb-rh-normal-768', 'normal@390': 'tdb-rh-normal-390', 'petits@1280': 'tdb-rh-petits-effectifs-1280', 'indispo@390': 'tdb-rh-indisponible-390', 'vide@768': 'tdb-rh-base-vide-768' };
(async () => {
  const b = await chromium.launch(); const r = {}; const f = [];
  for (const e of ['normal', 'petits', 'indispo', 'vide', 'nonapp']) for (const w of [390, 768, 1280]) {
    const t = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: t, isMobile: t });
    const p = await ctx.newPage(); await p.goto(`${BASE}/demo-tbrh?e=${e}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    r[`${e}@${w}`] = await p.evaluate(() => {
      const cartes = [...document.querySelectorAll('ul > li > section')];
      const tops = [...new Set(cartes.map((c) => Math.round(c.getBoundingClientRect().top)))];
      const hauteurs = cartes.map((c) => Math.round(c.getBoundingClientRect().height));
      const bar = document.querySelector('[data-bulle-jules]');
      const cibles = [...document.querySelectorAll('section a[href], section button')].filter((x) => x.getClientRects().length && (x.getBoundingClientRect().height < 44 || x.getBoundingClientRect().width < 44)).map((x) => (x.textContent || x.getAttribute('aria-label') || '').trim().slice(0, 25) + ' ' + Math.round(x.getBoundingClientRect().width) + 'x' + Math.round(x.getBoundingClientRect().height));
      const colonnes = [...new Set(cartes.map((c) => Math.round(c.getBoundingClientRect().left)))].length;
      return { debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, cartes: cartes.length, colonnes, lignes: tops.length, hauteurs, bulle: bar ? bar.textContent : null, cibles,
        titres: [...document.querySelectorAll('h3')].map((h) => h.textContent), texte: document.body.innerText.replace(/\s+/g, ' ').slice(0, 900) };
    });
    const k = `${e}@${w}`;
    if (CAPTURES[k]) { await p.screenshot({ path: `${OUT}/${CAPTURES[k]}.png`, fullPage: true }); f.push(CAPTURES[k] + '.png'); }
    await ctx.close();
  }
  console.log(JSON.stringify(r, null, 1)); console.log(f.join('\n')); await b.close();
})();

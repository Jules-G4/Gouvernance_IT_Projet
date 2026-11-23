// Passe visuelle de la refonte graphique (D-099) : 390 / 768 / 1280 px, avant/après, 5 écrans, sur copies hors dépôt (vrais composants, vraies feuilles de style,
// actions serveur remplacées par des bouchons, pages d'exemple /demo/<écran>, données fictives).
// Usage : node passe-graphique-refonte.js <URL avant> <URL après> <dossier de preuves>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [AVANT, APRES, OUT = '.'] = process.argv.slice(2);
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const ECRANS = ['accueil', 'liste', 'fiche', 'kanban', 'absences'];
const CAPTURES = new Set(['accueil@1280', 'accueil@390', 'liste@1280', 'liste@390', 'fiche@1280', 'fiche@390', 'kanban@1280', 'kanban@768', 'absences@1280', 'absences@390']);
(async () => {
  const b = await chromium.launch(); const res = {};
  for (const [nom, base] of [['avant', AVANT], ['apres', APRES]]) for (const w of [390, 768, 1280]) for (const e of ECRANS) {
    const t = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: t, isMobile: t });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (x) {} });
    const p = await ctx.newPage(); await p.goto(`${base}/demo/${e}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    res[`${nom} ${e}@${w}`] = await p.evaluate(() => ({
      debordPage: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      police: getComputedStyle(document.querySelector('h1') || document.body).fontFamily.slice(0, 30) + ' ' + getComputedStyle(document.querySelector('h1') || document.body).fontWeight,
      cibles: [...document.querySelectorAll('button, a[href]')].filter((x) => x.getClientRects().length && (x.getBoundingClientRect().height < 44 || x.getBoundingClientRect().width < 44) && !x.closest('table') && !x.closest('p')).map((x) => ((x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 22) + ' ' + Math.round(x.getBoundingClientRect().width) + 'x' + Math.round(x.getBoundingClientRect().height))).slice(0, 6),
    }));
    if (CAPTURES.has(`${e}@${w}`)) await p.screenshot({ path: `${OUT}/refonte-${nom === 'avant' ? 'avant' : 'apres'}-${e}-${w}.png`, fullPage: true });
    await ctx.close();
  }
  console.log(JSON.stringify(res, null, 1)); await b.close();
})();

// Affichage LOCAL du site carrière à 390 px et 1280 px : débordement horizontal, cibles tactiles, lang, titres, images sans alternative, requêtes vers un autre domaine, cookies.
// Observe seulement. Usage : node carriere-affichage.js <URL> <référence d'offre> <dossier de sortie des captures>
const { chromium } = require('playwright');
const path = require('path');
const [URL_, REF, OUT] = [process.argv[2] || 'http://127.0.0.1:3113', process.argv[3], process.argv[4] || '.'];
(async () => {
  const b = await chromium.launch();
  for (const [nom, w, h] of [['mobile-390', 390, 844], ['bureau-1280', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, extraHTTPHeaders: { 'x-forwarded-for': '10.33.0.1' } });
    const page = await ctx.newPage();
    const tiers = new Set();
    page.on('request', (r) => { const u = new URL(r.url()); if (u.host !== new URL(URL_).host) tiers.add(u.host); });
    for (const [id, chemin] of [['liste', '/carrieres'], ['offre', `/carrieres/${REF}`], ['formulaire', `/carrieres/${REF}/postuler`], ['mentions', '/carrieres/mentions-legales'], ['introuvable', '/carrieres/zzz']]) {
      await page.goto(URL_ + chemin, { waitUntil: 'networkidle' });
      const m = await page.evaluate(() => ({
        debordement: document.documentElement.scrollWidth - document.documentElement.clientWidth, lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length,
        imagesSansAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
        petitesCibles: [...document.querySelectorAll('a,button,input:not([type=hidden]),select,textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && e.getAttribute('tabindex') !== '-1' && (r.height < 24 || r.width < 24); }).map((e) => e.tagName + (e.id ? '#' + e.id : '')).slice(0, 6),
        champsSansLibelle: [...document.querySelectorAll('input:not([type=hidden]):not([tabindex="-1"]),select,textarea')].filter((e) => !(e.labels && e.labels.length) && !e.getAttribute('aria-label')).map((e) => e.id || e.name).slice(0, 6),
      }));
      console.log(`${nom} ${id}`.padEnd(26), JSON.stringify(m));
      if (['liste', 'formulaire'].includes(id)) await page.screenshot({ path: path.join(OUT, `carriere-${id}-${nom}.png`), fullPage: false });
    }
    const cookies = await ctx.cookies();
    console.log(`${nom} domaines tiers : ${[...tiers].join(',') || 'aucun'} ; cookies posés : ${cookies.length}`);
    await ctx.close();
  }
  await b.close();
})();

// Recette du tableau de bord RH : rendu Chromium 390 / 768 / 1280 px sur la page d'exemple /demo-tbrh d'une copie hors dépôt (vrais composants et feuilles de style, données fictives).
// Usage : node tdb-rh-retest-rendu.js <URL de base> <dossier de sortie>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE = 'http://localhost:3391', OUT = '.'] = process.argv.slice(2);
const VP = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const ETATS = { normal: 'e=normal', petits: 'e=petits', indispo: 'e=indispo', vide: 'e=vide', squelette: 'e=squelette', nonapp: 'e=normal&d=2027-01-02', ferie: 'e=absents&d=2026-12-15' };
(async () => {
  const b = await chromium.launch(); const res = {};
  for (const [nom, q] of Object.entries(ETATS)) for (const w of [390, 768, 1280]) {
    const tact = w < 1024; const ctx = await b.newContext({ viewport: VP[w], hasTouch: tact, isMobile: tact }); const p = await ctx.newPage();
    await p.goto(`${BASE}/demo-tbrh?${q}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    res[`${nom}@${w}`] = await p.evaluate(() => {
      const cartes = [...document.querySelectorAll('ul > li > section')];
      const lefts = [...new Set(cartes.map((c) => Math.round(c.getBoundingClientRect().left)))].length;
      const hauts = {}; cartes.forEach((c) => { const t = Math.round(c.getBoundingClientRect().top); (hauts[t] = hauts[t] || []).push(Math.round(c.getBoundingClientRect().height)); });
      const inter = [...document.querySelectorAll('main a[href], main button')].filter((x) => x.getClientRects().length);
      const petites = inter.filter((x) => { const r = x.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map((x) => `${(x.textContent || x.getAttribute('aria-label') || '').trim().slice(0, 30)} ${Math.round(x.getBoundingClientRect().width)}x${Math.round(x.getBoundingClientRect().height)}`);
      const hach = [...document.querySelectorAll('[class*="barreAutres"]')].map((x) => getComputedStyle(x).backgroundImage.slice(0, 40));
      const barres = [...document.querySelectorAll('[class*="ligneBarre"]')].map((x) => x.textContent.trim().replace(/\s+/g, ' '));
      const resumes = [...document.querySelectorAll('[role="img"],[aria-label],.sr-only')].map((x) => (x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 90)).filter(Boolean);
      return { debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, nbCartes: cartes.length, colonnes: lefts, lignes: Object.keys(hauts).length, hauteursParLigne: Object.values(hauts).map((h) => [...new Set(h)]),
        bulle: (document.querySelector('[role="status"]') || {}).textContent || null, ciblesSous44: petites, hachures: hach, barres, resumes: resumes.slice(0, 14), titres: [...document.querySelectorAll('h3')].map((h) => h.textContent), texte: document.body.innerText.replace(/\s+/g, ' ') };
    });
    if (w === 1280 && nom === 'normal') {  // clavier
      const ord = []; for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); const r = await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const s = getComputedStyle(a); const r = a.getBoundingClientRect(); return { t: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 40), ou: Math.round(s.outlineWidth.replace('px', '')) , st: s.outlineStyle, h: Math.round(r.height) }; }); if (r) ord.push(r); }
      res['clavier@1280'] = ord;
    }
    if (w === 1280 && nom === 'normal') await p.screenshot({ path: `${OUT}/tdb-rh-retest-normal-1280.png`, fullPage: true });
    if (w === 390 && nom === 'petits') await p.screenshot({ path: `${OUT}/tdb-rh-retest-petits-390.png`, fullPage: true });
    if (w === 768 && nom === 'indispo') await p.screenshot({ path: `${OUT}/tdb-rh-retest-indispo-768.png`, fullPage: true });
    if (w === 390 && nom === 'normal') { await p.emulateMedia({ forcedColors: 'none' }); await p.addStyleTag({ content: 'html{filter:grayscale(1)}' }); await p.screenshot({ path: `${OUT}/tdb-rh-retest-gris-390.png`, fullPage: true }); }
    await ctx.close();
  }
  console.log(JSON.stringify(res, null, 1)); await b.close();
})();

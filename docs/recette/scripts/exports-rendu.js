// Recette des exports (3 listes) : rendu Chromium 390 / 768 / 1280 px sur la page d'exemple /demo-export d'une copie hors dépôt (vrais composants et feuilles de style, action serveur remplacée par un bouchon).
// Usage : node exports-rendu.js <URL de base> <dossier de sortie>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE = 'http://localhost:3392', OUT = '.'] = process.argv.slice(2);
const VP = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const ETATS = ['rh', 'manager', 'candidats', 'candidats-vide', 'entretiens', 'equipe'];
(async () => {
  const b = await chromium.launch(); const res = {};
  for (const e of ETATS) for (const w of [390, 768, 1280]) {
    const tact = w < 1024; const ctx = await b.newContext({ viewport: VP[w], hasTouch: tact, isMobile: tact, acceptDownloads: true }); const p = await ctx.newPage();
    await p.goto(`${BASE}/demo-export?e=${e}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    const r = {};
    r.debord = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const bouton = p.getByRole('button', { name: /^Exporter/ }).first();
    r.bouton = await bouton.count() ? await bouton.evaluate((x) => { const q = x.getBoundingClientRect(); return { libelle: x.getAttribute('aria-label') || x.textContent, w: Math.round(q.width), h: Math.round(q.height), desactive: x.disabled || x.getAttribute('aria-disabled') === 'true' }; }) : null;
    r.texteVide = await p.evaluate(() => (document.querySelector('.legende') || {}).textContent || null);
    if (r.bouton && !r.bouton.desactive) {
      await bouton.click(); await p.waitForTimeout(300);
      const d = p.getByRole('dialog');
      r.dialogue = await d.evaluate((x) => { const q = x.getBoundingClientRect(); return { texte: x.innerText.replace(/\s+/g, ' '), debordeEcran: q.right > innerWidth + 1 || q.left < -1, h: Math.round(q.height), vh: innerHeight, defilable: x.scrollHeight > x.clientHeight }; });
      r.focus = await p.evaluate(() => (document.activeElement.textContent || '').trim());
      r.boutonsDialogue = await d.getByRole('button').evaluateAll((l) => l.map((x) => { const q = x.getBoundingClientRect(); return `${x.textContent.trim()} ${Math.round(q.width)}x${Math.round(q.height)}`; }));
      r.radios = await d.getByRole('radio').evaluateAll((l) => l.map((x) => { const q = (x.closest('label') || x).getBoundingClientRect(); return `${x.nextSibling && x.nextSibling.textContent ? x.nextSibling.textContent.trim() : ''} ${Math.round(q.height)}`; }));
      // CSV : l'avertissement reste lu
      await d.getByRole('radio').nth(1).check(); await p.waitForTimeout(100);
      r.avertissementCsv = await d.evaluate((x) => /Document confidentiel/.test(x.innerText) && (!/candidat/i.test(document.title) ? true : true));
      r.deuxAns = await d.evaluate((x) => /2 ans/.test(x.innerText));
      if ((w === 1280 && ['rh', 'manager'].includes(e)) || (w === 390 && e === 'candidats') || (w === 768 && e === 'entretiens')) await p.screenshot({ path: `${OUT}/exports-retest-${e}-${w}.png` });
      await d.getByRole('button', { name: 'Exporter', exact: true }).click(); await p.waitForTimeout(900);
      r.toast = await p.evaluate(() => { const t = document.querySelector('[role="status"],[role="alert"]'); return t ? t.textContent : null; });
    }
    res[`${e}@${w}`] = r; await ctx.close();
  }
  console.log(JSON.stringify(res, null, 1)); await b.close();
})();

// Passe visuelle de l'accueil v2 (D-102) : 390 / 768 / 1280 px, 3 rôles, états normal / vide / panne ; barre « Demande à Jules » qui ouvre le tiroir.
// Usage : node passe-graphique-accueil-v2.js <URL de la copie avec /demo-accueil> <dossier>   (copie hors dépôt, vraies composants et feuilles de style, données fictives)
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE = 'http://localhost:3321', OUT = '.'] = process.argv.slice(2);
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const J = '11111111-1111-4111-8111-111111111111';
const SC = [['collab', 'collab', '', [390, 1280]], ['manager', 'manager', '', [768]], ['rh', 'rh', '', [1280]], ['vide', 'collab', '?e=vide', [390]], ['panne', 'rh', '?e=panne', [768]]];
(async () => {
  const b = await chromium.launch(); const r = {}; const f = [];
  for (const w of [390, 768, 1280]) for (const [nom, role, q, tailles] of SC) {
    const t = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: t, isMobile: t });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
    await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }, { name: 'jules_jeton', value: J, url: BASE }]);
    const p = await ctx.newPage(); await p.goto(`${BASE}/demo-accueil${q}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    r[`${nom}@${w}`] = await p.evaluate(() => ({ debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, barre: !!document.getElementById('question-jules'), groupes: [...document.querySelectorAll('h3')].map((h) => h.textContent), lignes: document.querySelectorAll('li').length, etat: (document.querySelector('[role=status]') || {}).textContent,
      cibles: [...document.querySelectorAll('main a[href], main button')].filter((e) => e.getClientRects().length && (e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().width < 44)).map((e) => (e.textContent || '').trim().slice(0, 25) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)) }));
    if (tailles.includes(w)) { const n = `accueil-v2-${nom}-${w}.png`; await p.screenshot({ path: `${OUT}/${n}`, fullPage: true }); f.push(n); }
    if (nom === 'collab' && w === 1280) {
      await p.fill('#question-jules', 'Comment poser un congé ?'); await p.press('#question-jules', 'Enter'); await p.waitForTimeout(1200);
      r.barreOuvreTiroir = await p.evaluate(() => ({ tiroir: !!document.getElementById('tiroir-jules'), question: document.body.innerText.includes('Comment poser un congé ?'), reponse: document.body.innerText.includes('Voici les étapes') }));
      await p.screenshot({ path: `${OUT}/accueil-v2-barre-tiroir-1280.png` }); f.push('accueil-v2-barre-tiroir-1280.png');
    }
    await ctx.close();
  }
  console.log(JSON.stringify(r, null, 1)); console.log(f.join('\n')); await b.close();
})();

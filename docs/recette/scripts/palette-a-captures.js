// Captures avant / après de la palette A « Indigo ardoise » (D-102) : 390 / 768 / 1280 px, page d'exemple avec la vraie coquille (barre, bouton, liens, tiroir ouvert à 1280 px).
// Usage : node palette-a-captures.js <URL de la copie avec /demo-jules> <dossier> <avant|apres>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE = 'http://localhost:3321', OUT = '.', QUAND = 'avant'] = process.argv.slice(2);
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 768, 1280]) {
    const t = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: t, isMobile: t });
    await ctx.addCookies([{ name: 'demo-role', value: 'rh', url: BASE }, { name: 'jules_jeton', value: '11111111-1111-4111-8111-111111111111', url: BASE }]);
    const p = await ctx.newPage(); await p.goto(BASE + '/demo-jules', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    if (w === 1280) { await p.keyboard.press('?'); await p.fill('#champ-jules', 'Où créer une offre ?'); await p.click('button:has-text("Demander")'); await p.waitForTimeout(900); }
    await p.screenshot({ path: `${OUT}/palette-a-${QUAND}-${w}.png` }); await ctx.close();
  }
  await b.close();
})();

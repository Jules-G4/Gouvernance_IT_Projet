// Captures de la palette (D-094) : accueil manager d'exemple et page des composants, à 390 / 768 / 1280 px.
// Usage : node passe-graphique-palette.js <URL de la copie avec /demo-palette> <dossier> <avant|apres>
// Méthode : copie hors dépôt (git archive), proxy retiré, action serveur de l'assistant remplacée par un bouchon, page d'exemple
// /demo-palette qui monte les vrais composants et la vraie feuille de style. Aucune donnée réelle.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE, OUT, SERIE] = [process.argv[2], process.argv[3], process.argv[4]];
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 768, 1280]) {
    const t = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: t, isMobile: t, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
    const page = await ctx.newPage();
    for (const [nom, chemin] of [['accueil', '/demo-palette'], ['composants', '/demo-palette?p=composants']]) {
      await page.goto(BASE + chemin, { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/palette-${SERIE}-${nom}-${w}.png`, fullPage: true });
    }
    await ctx.close();
  }
  await b.close();
})();

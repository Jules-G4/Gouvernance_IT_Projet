// Retest 2 : non-régression rapide CT-AST-16 à 19 dans le navigateur (copie hors dépôt, voir retest2-accueil-v2.js). Usage : node retest2-non-regression-ct.js <URL>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:3341', J = '11111111-1111-4111-8111-111111111111', J2 = '33333333-3333-4333-8333-333333333333';
const cles = (p) => p.evaluate(() => ({ s: Object.keys(sessionStorage).filter((k) => k.startsWith('jules.')), l: Object.keys(localStorage).filter((k) => k.startsWith('jules.tiroir')), tiroir: !!document.getElementById('tiroir-jules') }));
async function pret(b, role, jeton = J) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('_i')) { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } } catch (e) {} });
  await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }, { name: 'jules_jeton', value: jeton, url: BASE }]);
  const p = await ctx.newPage(); await p.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
  await p.fill('#question-jules', role === 'rh' ? 'Où importer le fichier des collaborateurs ?' : 'Comment poser un congé ?'); await p.press('#question-jules', 'Enter'); await p.waitForTimeout(1200);
  return { ctx, p };
}
(async () => {
  const b = await chromium.launch(); const R = {};
  { const { ctx, p } = await pret(b, 'collab'); R.avant = await cles(p);
    await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }, { name: 'jules_jeton', value: J2, url: BASE }]);
    await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(800); R.ct16_poste_partage = await cles(p);
    await p.reload({ waitUntil: 'networkidle' }); R.ct16_apres_rechargement = await cles(p); await ctx.close(); }
  { const { ctx, p } = await pret(b, 'collab'); await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }]);
    await p.reload({ waitUntil: 'networkidle' }); R.ct17_jeton_absent = await cles(p); await ctx.close(); }
  { const { ctx, p } = await pret(b, 'collab'); await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }, { name: 'jules_jeton', value: J2, url: BASE }]);
    await p.reload({ waitUntil: 'networkidle' }); R.ct18_deux_comptes = await cles(p); await ctx.close(); }
  { const { ctx, p } = await pret(b, 'rh'); R.ct19_avant_rh = await cles(p);
    await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: 'rhc', url: BASE }, { name: 'jules_jeton', value: J, url: BASE }]);
    await p.reload({ waitUntil: 'networkidle' }); R.ct19_vue_collaborateur = await cles(p);
    R.ct19_fuite_question_rh = await p.evaluate(() => /importer|Imports/i.test(document.body.innerText) && !!document.getElementById('tiroir-jules')); await ctx.close(); }
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();

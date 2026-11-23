// Contrôle de minutage : Entrée pressée tout de suite après la saisie (comme une personne) ou après une pause. Usage : node filtres-minutage.js <URL>/demo-filtres/vivier
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const [nom, saisie, pause] of [['handicap', 'handicap', 0], ['handicap-apres-pause', 'handicap', 900], ['sirh excel', 'sirh excel', 0], ['sirh excel apres pause', 'sirh excel', 900]]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (x) {} });
    const p = await ctx.newPage(); await p.goto(process.argv[2], { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const c = p.getByLabel('Rechercher', { exact: true });
    await c.pressSequentially(saisie, { delay: 60 }); if (pause) await p.waitForTimeout(pause); await c.press('Enter'); await p.waitForTimeout(1200);
    out[nom] = { pastilles: await p.locator('[data-pastille]').allInnerTexts(), compteur: await p.locator('[data-filtres] p[role=status]').first().innerText(), erreur: await p.locator('[data-filtres] [role=alert], [data-filtres] [id$=-erreur]').allInnerTexts(), session: await p.evaluate(() => sessionStorage.getItem('jules-fil-vivier')) };
    if (nom === 'handicap') { await c.pressSequentially('paie', { delay: 60 }); await c.press('Enter'); await p.waitForTimeout(1200); out['handicap puis paie'] = { pastilles: await p.locator('[data-pastille]').allInnerTexts(), compteur: await p.locator('[data-filtres] p[role=status]').first().innerText(), erreur: await p.locator('[data-filtres] [role=alert], [data-filtres] [id$=-erreur]').allInnerTexts() }; }
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();

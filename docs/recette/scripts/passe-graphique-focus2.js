const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = 'http://localhost:3210';
const SC = { connexion: '/connexion', accueilCollab: '/demo-qa?r=collab&e=accueil', accueilManager: '/demo-qa?r=manager&e=accueil', accueilRh: '/demo-qa?r=rh&e=accueil', liste: '/demo-qa?r=rh&e=liste', tableau: '/demo-qa?r=rh&e=tableau', conge: '/demo-qa?r=collab&e=conge', kanban: '/demo-qa?r=rh&e=kanban', ninebox: '/demo-qa?r=rh&e=ninebox', assistant: '/demo-qa?r=collab&e=assistant', import: '/demo-qa?r=rh&e=import', galerie: '/demo-qa', entretien: '/demo-qa?r=manager&e=entretien' };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  const bad = {}, total = {};
  for (const [nom, url] of Object.entries(SC)) {
    await page.goto(BASE + url, { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
    if (nom === 'entretien') await page.getByRole('dialog').waitFor();
    bad[nom] = []; total[nom] = 0;
    for (let i = 0; i < 70; i++) {
      await page.keyboard.press('Tab'); await page.waitForTimeout(220);
      const r = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body || e.tagName === 'NEXTJS-PORTAL') return null; const cs = getComputedStyle(e); const rect = e.getBoundingClientRect();
        return { k: e.tagName.toLowerCase() + '.' + String(e.className).replace(/[a-zA-Z0-9_-]*__/g, '').slice(0, 28) + ':' + (e.getAttribute('aria-label') || e.textContent || e.value || e.type || '').trim().slice(0, 24), style: cs.outlineStyle, w: cs.outlineWidth, c: cs.outlineColor, off: cs.outlineOffset, ombre: cs.boxShadow !== 'none', fv: e.matches(':focus-visible'), taille: `${Math.round(rect.width)}x${Math.round(rect.height)}`, href: e.getAttribute('type') }; });
      if (r === null) { if (i > 3) break; else continue; }
      total[nom]++;
      if (!(r.style !== 'none' && parseFloat(r.w) >= 2) && !r.ombre) bad[nom].push(r);
    }
  }
  // Mobile : éléments invisibles qui reçoivent le focus (en-tête de tableau écrêté)
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const pm = await m.newPage(); await pm.goto(BASE + SC.liste, { waitUntil: 'networkidle' }); await pm.waitForTimeout(400);
  const caches = [];
  for (let i = 0; i < 60; i++) { await pm.keyboard.press('Tab'); await pm.waitForTimeout(60); const r = await pm.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const t = e.closest('thead'); return { k: e.tagName + ':' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 25), dansThead: !!t, theadW: t ? Math.round(t.getBoundingClientRect().width) : null }; }); if (r && r.dansThead) caches.push(r); }
  console.log(JSON.stringify({ total, bad, focusSurEnteteMasqueMobile: caches }, null, 1));
  await b.close();
})();

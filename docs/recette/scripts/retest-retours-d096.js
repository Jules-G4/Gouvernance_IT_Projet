// Retest local des retours de recette D-096 (rendu Chromium sur pages d'exemple, actions serveur remplacées par des bouchons ; données fictives).
// Usage : node retest-retours-d096.js <URL de la copie avec /demo-onb /demo-accueil /demo-suivi /demo-boutons /demo-compteur> <dossier des captures>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:3466'; const OUT = process.argv[3] || '.';
const VP = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
(async () => {
  const b = await chromium.launch(); const R = {};
  // 1. Accueil, 3 rôles, 3 largeurs
  for (const w of [390, 768, 1280]) {
    const ctx = await b.newContext({ viewport: VP[w] }); await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
    const p = await ctx.newPage();
    for (const role of ['collab', 'manager', 'rh']) {
      await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }]);
      await p.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' });
      const main = await p.evaluate(() => document.querySelector('main') ? document.querySelector('main').innerText : document.body.innerText);
      const body = await p.evaluate(() => document.body.innerText);
      const interdits = ['Importer', 'Nouvelle offre', 'Lancer une campagne', 'Voir les incohérences', 'Voir toutes', 'tape', 'M2 SIRH', 'données fictives', 'Agenda', 'Mon agenda'];
      R[`accueil-${role}@${w}`] = {
        interditsDansMain: interdits.filter((x) => main.includes(x)), interditsDansPage: interdits.filter((x) => body.includes(x)),
        demanderAJules: await p.locator('label:has-text("Demander à Jules")').first().isVisible(),
        puces: await p.locator('section[aria-labelledby="titre-aide"] li').count(), liens: await p.locator('section[aria-labelledby="titre-aide"] a').count(),
        carteFaire: await p.locator('[aria-labelledby="titre-faire-maintenant"] li').count(), debord: await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      };
      if ((w === 1280 && role === 'manager') || (w === 390 && role === 'rh')) await p.screenshot({ path: `${OUT}/retours-retest-accueil-${role}-${w}.png`, fullPage: true });
    }
    await ctx.close();
  }
  // Question non comprise : un seul exemple
  { const ctx = await b.newContext({ viewport: VP[390] }); await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); } catch (e) {} });
    await ctx.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }]); const p = await ctx.newPage(); await p.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' });
    await p.fill('#question-jules', 'zzz'); await p.click('button:has-text("Demander")'); await p.waitForTimeout(800);
    R.questionInconnue = await p.evaluate(() => { const z = document.querySelector('[aria-live=polite]'); return { texte: z.innerText, items: z.querySelectorAll('li').length }; }); await ctx.close(); }
  // 2. Boutons : alignement
  for (const w of [390, 768, 1280]) {
    const ctx = await b.newContext({ viewport: VP[w] }); const p = await ctx.newPage(); await p.goto(BASE + '/demo-boutons', { waitUntil: 'networkidle' });
    R[`boutons@${w}`] = await p.evaluate(() => [...document.querySelectorAll('[data-barre]')].map((d) => {
      const els = [...d.querySelectorAll('a,button,input')].filter((e) => e.getBoundingClientRect().width > 0); const bx = els.map((e) => e.getBoundingClientRect());
      const lignes = [...new Set(bx.map((r) => Math.round(r.top)))].length; const centres = bx.map((r) => Math.round(r.top + r.height / 2)); const bas = bx.map((r) => Math.round(r.bottom));
      const gaps = []; for (let i = 1; i < bx.length; i++) if (Math.abs(bx[i].top - bx[i - 1].top) < 3) gaps.push(Math.round(bx[i].left - bx[i - 1].right));
      return { barre: d.dataset.barre, hauteurs: [...new Set(bx.map((r) => Math.round(r.height)))], lignes, centresEgaux: new Set(centres).size === 1, bordsBasEgaux: new Set(bas).size === 1, ecarts: [...new Set(gaps)], debord: Math.round(Math.max(...bx.map((r) => r.right)) - innerWidth) };
    }));
    await p.screenshot({ path: `${OUT}/retours-retest-boutons-${w}.png`, fullPage: true }); await ctx.close();
  }
  // 3. Suivi de campagne
  { const ctx = await b.newContext({ viewport: VP[390] }); const p = await ctx.newPage(); await p.goto(BASE + '/demo-suivi', { waitUntil: 'networkidle' });
    R.suivi = await p.evaluate(() => ({ boutons: document.querySelectorAll('button').length, formulaires: document.querySelectorAll('form, input, textarea, select').length, retour: (document.querySelector('a[href="/entretiens?onglet=campagnes"]') || {}).textContent, mots: ['potentiel', '9-box', '9 box'].filter((m) => document.body.innerText.toLowerCase().includes(m)), titres: [...document.querySelectorAll('h2,h3')].map((h) => h.textContent) }));
    await p.screenshot({ path: `${OUT}/retours-retest-suivi-campagne-390.png`, fullPage: true }); await ctx.close(); }
  // 4. Coche d'onboarding
  { const ctx = await b.newContext({ viewport: VP[390] }); const p = await ctx.newPage(); await p.goto(BASE + '/demo-onb', { waitUntil: 'networkidle' });
    await fetch(BASE + '/demo-compteur?raz=1'); await p.reload({ waitUntil: 'networkidle' }); const cases = p.locator('input[type=checkbox]'); const n = await cases.count(); const avant = await p.locator('role=status').first().innerText().catch(() => '');
    const t0 = Date.now(); await cases.nth(1).check(); const dt = Date.now() - t0; const coche1 = await cases.nth(1).isChecked(); const avImmediat = await p.locator('[role=status]:has-text("Avancement")').innerText();
    await cases.nth(1).uncheck({ force: true }).catch(() => {}); // clic pendant l'enregistrement
    await p.waitForTimeout(1800);
    const appels1 = await (await fetch(BASE + '/demo-compteur')).json();
    const apres = await p.locator('[role=status]:has-text("Avancement")').innerText();
    // échec : case 3 (numero 3)
    await cases.nth(2).check(); const cochee2Immediat = await cases.nth(2).isChecked(); await p.waitForTimeout(250);
    const attente = await p.locator('text=Enregistrement').count(); await p.waitForTimeout(1500);
    const cochee2Apres = await cases.nth(2).isChecked(); const msg = await p.locator('text=Oups').count();
    const avancementApres = await p.locator('[role=status]:has-text("Avancement")').innerText();
    await p.screenshot({ path: `${OUT}/retours-retest-coche-echec-390.png`, fullPage: true });
    // rechargement
    await p.reload({ waitUntil: 'networkidle' }); const rech = await p.locator('input[type=checkbox]').evaluateAll((l) => l.map((x) => x.checked));
    const appels = await (await fetch(BASE + '/demo-compteur')).json();
    R.coche = { nbCases: n, delaiAffichageMs: dt, coche1Immediate: coche1, avancementImmediat: avImmediat, avancementAvant: avant, avancementApresCoche: apres, appelsApresCase2: appels1.map((a) => `${a.numero}:${a.cochee}`), cochee2Immediat, attenteAffichee: attente, cochee2ApresEchec: cochee2Apres, messageErreur: msg, avancementApresEchec: avancementApres, etatApresRechargement: rech.slice(0, 4), appelsTotal: appels.map((a) => `${a.numero}:${a.cochee}`) };
    await ctx.close(); }
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();

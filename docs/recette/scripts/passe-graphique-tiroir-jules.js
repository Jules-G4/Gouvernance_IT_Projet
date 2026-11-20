// Passe visuelle et fonctionnelle du tiroir de Jules (D-100, D-101) : 390 / 768 / 1280 px, 3 rôles.
// Usage : node passe-graphique-tiroir-jules.js <URL de la copie avec la page /demo-jules> <dossier des captures>
// Méthode (comme les passes précédentes) : copie hors dépôt du HEAD, proxy retiré, actions serveur de l'assistant remplacées par des appels du VRAI service
// avec un contexte fictif, page d'exemple qui monte la VRAIE coquille. Aucune donnée réelle. Le cookie du jeton est posé comme le fait la connexion.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:3321';
const OUT = process.argv[3] || '.';
const J = '11111111-1111-4111-8111-111111111111';
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const lum = (r, g, b) => { const c = [r, g, b].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(...a), y = lum(...b); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
async function ouvrir(b, w, role, chemin = '/demo-jules', opts = {}) {
  const tactile = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: tactile, isMobile: tactile, reducedMotion: opts.reduit ? 'reduce' : 'no-preference' });
  await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }, { name: 'jules_jeton', value: J, url: BASE }]);
  const page = await ctx.newPage(); await page.goto(BASE + chemin, { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
  return { ctx, page };
}
const poser = async (page, q) => { await page.fill('#champ-jules', q); await page.click('button:has-text("Demander")'); await page.waitForTimeout(900); };
const stock = (page) => page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
(async () => {
  const b = await chromium.launch(); const r = {}; const fichiers = [];
  const cap = async (page, nom) => { const f = `tiroir-jules-${nom}.png`; await page.screenshot({ path: `${OUT}/${f}` }); fichiers.push(f); };
  // 1. Bureau RH : bouton, ouverture, état vide, raccourci ?, Échap et focus
  { const { ctx, page } = await ouvrir(b, 1280, 'rh');
    r.boutonBureau = await page.evaluate(() => [...document.querySelectorAll('[data-bouton-jules]')].map((e) => ({ visible: e.getClientRects().length > 0, label: e.getAttribute('aria-label') })));
    await page.keyboard.press('?'); await page.waitForTimeout(300);
    r.ouvertParRaccourci = await page.evaluate(() => !!document.getElementById('tiroir-jules'));
    r.focusChamp = await page.evaluate(() => document.activeElement && document.activeElement.id);
    r.largeurTiroir = await page.evaluate(() => Math.round(document.getElementById('tiroir-jules').getBoundingClientRect().width));
    r.debordement = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await cap(page, 'vide-rh-1280');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    r.fermeParEchap = await page.evaluate(() => !document.getElementById('tiroir-jules'));
    r.focusRendu = await page.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-bouton-jules'));
    // « ? » dans un champ : ne s'ouvre pas
    await page.keyboard.press('?'); await page.waitForTimeout(200);
    await page.fill('#champ-jules', ''); await page.keyboard.type('Quoi ?'); r.pointInterrogationDansChamp = await page.evaluate(() => document.getElementById('champ-jules').value);
    // Y aller : halo sur le menu Recrutement
    await poser(page, 'Où créer une offre ?');
    r.yAller = await page.evaluate(() => [...document.querySelectorAll('button')].some((x) => x.textContent === 'Y aller'));
    await page.click('button:has-text("Y aller")'); await page.waitForTimeout(900);
    r.halo = await page.evaluate(() => { const h = document.querySelector('[class*="halo"]'); const e = document.querySelector('[class*="etiquette"]'); const bl = document.querySelector('[data-halo-bulle]'); return { halo: !!h, etiquette: e && e.textContent, bulle: bl && bl.textContent, bandeau: (document.querySelector('[class*="bandeau"]') || {}).textContent, focus: document.activeElement.getAttribute('href') }; });
    await cap(page, 'halo-menu-rh-1280');
    r.stockageApres = await stock(page);
    await ctx.close(); }
  // 2. Mémoire : rechargement, récentes, effacer, changement de rôle
  { const { ctx, page } = await ouvrir(b, 1280, 'collab');
    await page.keyboard.press('?'); await poser(page, 'Combien de jours de congés me reste-t-il ?'); await poser(page, 'Comment poser un congé pour Paul DURAND ?'); await poser(page, 'Où retrouver un entretien ?');
    const s = await stock(page); r.stockageCollab = s;
    r.contientTexteTape = JSON.stringify(s).includes('DURAND'); r.contientSolde = /12,5|12\.5/.test(JSON.stringify(s)); r.contientEntretien = JSON.stringify(s).includes('FICHE_02');
    await page.reload({ waitUntil: 'networkidle' }); await page.keyboard.press('?'); await page.waitForTimeout(500);
    r.apresRechargement = await page.evaluate(() => ({ restaure: document.body.innerText.includes('Réponse non conservée'), recentes: (document.body.innerText.match(/Questions récentes \((\d+)\)/) || [])[1] }));
    await cap(page, 'recentes-collab-1280');
    await page.click('button:has-text("Tout effacer")'); await page.click('button:text-is("Effacer")'); await page.waitForTimeout(300);
    r.apresEffacer = await stock(page); r.toast = await page.evaluate(() => document.body.innerText.includes("C'est effacé"));
    // autre compte : jeton changé
    await poser(page, 'Comment poser un congé ?'); await ctx.addCookies([{ name: 'jules_jeton', value: '22222222-2222-4222-8222-222222222222', url: BASE }]);
    await page.reload({ waitUntil: 'networkidle' }); r.autreJeton = await stock(page);
    await ctx.close(); }
  // 3. Falsification du stockage
  { const { ctx, page } = await ouvrir(b, 1280, 'collab');
    await page.evaluate((J) => { localStorage.setItem('jules.tiroir.recentes', JSON.stringify({ v: 1, jeton: J, vue: 'collaborateur', items: [{ c: '<img src=x onerror="window.__xss=1">', d: '2026-11-20' }, { c: 'FICHE_09', d: '2026-11-20' }] })); sessionStorage.setItem('jules.tiroir.fil', '{cassé'); }, J);
    await page.reload({ waitUntil: 'networkidle' }); await page.keyboard.press('?'); await page.waitForTimeout(400);
    r.falsification = await page.evaluate(() => ({ xss: window.__xss === undefined, stock: localStorage.getItem('jules.tiroir.recentes'), fil: sessionStorage.getItem('jules.tiroir.fil') }));
    await ctx.close(); }
  // 4. Tablette manager + téléphone collaborateur
  { const { ctx, page } = await ouvrir(b, 768, 'manager'); await page.click('[data-bouton-jules]:visible'); await page.waitForTimeout(300);
    await poser(page, 'Où valider les demandes de mon équipe ?'); r.tablette = await page.evaluate(() => ({ largeur: Math.round(document.getElementById('tiroir-jules').getBoundingClientRect().width), modal: document.getElementById('tiroir-jules').getAttribute('aria-modal') })); await cap(page, 'reponse-manager-768'); await ctx.close(); }
  { const { ctx, page } = await ouvrir(b, 390, 'collab'); r.mobileBouton = await page.evaluate(() => { const e = [...document.querySelectorAll('[data-bouton-jules]')].find((x) => x.getClientRects().length); const q = e.getBoundingClientRect(); return { w: Math.round(q.width), h: Math.round(q.height), texteVisible: getComputedStyle(e.querySelector('span:last-child')).width }; });
    await page.click('[data-bouton-jules]:visible'); await page.waitForTimeout(300); r.mobilePleinEcran = await page.evaluate(() => { const q = document.getElementById('tiroir-jules').getBoundingClientRect(); return { w: Math.round(q.width), h: Math.round(q.height), deb: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    await cap(page, 'vide-collab-390');
    await poser(page, 'Comment poser un congé ?'); await page.click('button:has-text("Tout effacer")'); r.mention390 = await page.evaluate(() => document.body.innerText.includes('Ton historique reste sur cet appareil') && document.body.innerText.includes('Effacer le fil'));
    await cap(page, 'effacer-collab-390'); await ctx.close(); }
  // 5. Halo : étape 2 via l'adresse, paramètre retiré, valeurs piégées silencieuses, mouvement réduit, contrastes
  for (const [nom, w, role, reduit] of [['halo-etape2-390', 390, 'rh', false], ['halo-reduit-1280', 1280, 'rh', true]]) {
    const { ctx, page } = await ouvrir(b, w, role, '/demo-jules?p=reco&jules=creer-offre-2', { reduit });
    r[nom] = await page.evaluate(() => { const h = document.querySelector('[class*="halo"]'); return { halo: !!h, anim: h && getComputedStyle(h).animationName, bandeau: (document.querySelector('[class*="bandeau"]') || {}).textContent, url: location.search, bulle: (document.querySelector('[data-halo-bulle]') || {}).textContent }; });
    if (!reduit) await cap(page, nom); await ctx.close(); }
  for (const v of ['inconnu', 'x%22%5D', '%3Cscript%3E', 'nouvelle-offre', 'poser-conge-2']) {
    const { ctx, page } = await ouvrir(b, 1280, 'collab', `/demo-jules?p=reco&jules=${v}`);
    r[`param-${v}`] = await page.evaluate(() => ({ halo: !!document.querySelector('[class*="halo"]'), message: !!document.querySelector('[data-halo-bulle]') && !document.querySelector('[class*="halo"]'), url: location.search })); await ctx.close(); }
  // contrastes du halo (sauge sur les 3 surfaces)
  { const { ctx, page } = await ouvrir(b, 1280, 'rh'); const c = await page.evaluate(() => { const g = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return { halo: g('--jules-halo'), papier: g('--jules-papier'), surface: g('--jules-surface-2'), blanc: g('--jules-blanc'), action: g('--jules-action') }; });
    r.contrastesHalo = { halo: c.halo, sur_papier: ratio(hex(c.halo), hex(c.papier)), sur_surface_douce: ratio(hex(c.halo), hex(c.surface)), sur_blanc: ratio(hex(c.halo), hex(c.blanc)), etiquette_blanc_sur_halo: ratio(hex(c.blanc), hex(c.halo)) }; await ctx.close(); }
  // 6. Barre latérale : étroite, clavier, mémoire
  { const { ctx, page } = await ouvrir(b, 1280, 'rh');
    await page.focus('[role=separator]'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(200);
    r.barre = { largeur1: await page.evaluate(() => Math.round(document.querySelector('nav[aria-label]').getBoundingClientRect().width)), memo: await page.evaluate(() => localStorage.getItem('jules.barre')) };
    await cap(page, 'barre-etroite-1280');
    await page.reload({ waitUntil: 'networkidle' }); r.barre.apresRechargement = await page.evaluate(() => Math.round(document.querySelector('nav[aria-label]').getBoundingClientRect().width));
    await page.focus('[role=separator]'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(200); r.barre.masquee = await page.evaluate(() => ({ memo: localStorage.getItem('jules.barre'), poignee: !!document.querySelector('[role=separator]') }));
    await ctx.close(); }
  console.log(JSON.stringify(r, null, 1)); console.log(fichiers.join('\n')); await b.close();
})();

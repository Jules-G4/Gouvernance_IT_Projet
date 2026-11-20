// Passe visuelle du Palier 1 (D-090, Q7) : accueil des 3 rôles, « Offres ouvertes », liste des collaborateurs (bouton Imports),
// « Mes entretiens », barre du bas ; 390 / 768 / 1280 px ; contrastes, cibles tactiles, débordement, clavier (« / » et Ctrl+K).
// Usage : node passe-graphique-palier1.js <URL de la copie avec pages d'exemple> <dossier des captures>
// Méthode : copie hors dépôt du HEAD, proxy retiré, actions serveur remplacées par des bouchons, pages d'exemple qui montent
// les VRAIS composants et la VRAIE feuille de style (même méthode que passe-graphique-audit.js). Aucune donnée réelle.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:3210';
const OUT = process.argv[3] || '.';
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
// [nom, rôle, chemin, tailles à enregistrer]
const SC = [
  ['accueil-rh', 'rh', '/', [390, 768, 1280]],
  ['accueil-manager', 'manager', '/', [390]],
  ['accueil-collab', 'collab', '/', [390, 1280]],
  ['offres-collab', 'collab', '/recrutement', [390, 768]],
  ['offres-rh', 'rh', '/recrutement', []],
  ['liste-rh', 'rh', '/collaborateurs', [390, 1280]],
  ['entretiens', 'collab', '/entretiens', [390, 768]],
];

const mesures = () => {
  const lum = (r, g, b) => { const c = [r, g, b].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const fondDe = (el) => { const pile = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { pile.push(c); if (c.a === 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of pile.reverse()) b = over(c, b); return b; };
  const ratio = (a, b) => { const x = lum(a.r, a.g, a.b), y = lum(b.r, b.g, b.b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.sr-only'); };
  const res = { contrastes: [], cibles: [], debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()), barreBas: [], menuBureau: [] };
  const vus = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    if (!n.textContent.trim()) continue; const el = n.parentElement; if (!el || !visible(el) || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el); const fg = parse(cs.color); if (!fg) continue;
    const bg = fondDe(el); const r = ratio(over(fg, bg), bg);
    const taille = parseFloat(cs.fontSize), gras = parseInt(cs.fontWeight) >= 700; const seuil = (taille >= 24 || (taille >= 18.66 && gras)) ? 3 : 4.5;
    if (r < seuil) { const cle = el.tagName + el.className + r.toFixed(2); if (!vus.has(cle)) { vus.add(cle); res.contrastes.push({ texte: n.textContent.trim().slice(0, 40), ratio: +r.toFixed(2), seuil }); } }
  }
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=tab]')) {
    if (!visible(el)) continue; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    const enLigne = el.tagName === 'A' && cs.display === 'inline' && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 3;
    if ((r.width < 44 || r.height < 44) && !enLigne) res.cibles.push({ tag: el.tagName, texte: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
  }
  const bas = document.querySelector('nav[aria-label*="téléphone"]');
  if (bas && visible(bas)) res.barreBas = [...bas.querySelectorAll('li')].map((li) => ({ t: li.textContent.trim(), w: Math.round(li.getBoundingClientRect().width), tronque: li.querySelector('span') ? li.querySelector('span').scrollWidth > li.querySelector('span').clientWidth + 1 : false }));
  const lat = document.querySelector('nav[aria-label="Navigation principale"], nav[aria-label*="Navigation"]');
  res.menuBureau = [...document.querySelectorAll('nav a')].filter((a) => visible(a) && a.closest('nav') !== bas).map((a) => a.textContent.trim().slice(0, 30));
  return res;
};

(async () => {
  const b = await chromium.launch();
  const rapport = {}; const sauves = []; const clavier = [];
  for (const w of [390, 768, 1280]) {
    const tactile = w < 1024;
    const ctx = await b.newContext({ viewport: VPS[w], deviceScaleFactor: 1, hasTouch: tactile, isMobile: tactile, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const [nom, role, chemin, tailles] of SC) {
      await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }]);
      await page.goto(BASE + chemin, { waitUntil: 'networkidle' }); await page.waitForTimeout(500);
      rapport[`${nom}@${w}`] = await page.evaluate(mesures);
      if (tailles.includes(w)) { const f = `palier1-${nom}-${w}.png`; await page.screenshot({ path: `${OUT}/${f}` }); sauves.push(f); }
    }
    await ctx.close();
  }
  // Clavier, souris 1280 px : « / » et Ctrl+K
  const ctx = await b.newContext({ viewport: VPS[1280] });
  const page = await ctx.newPage();
  const champActif = () => page.evaluate(() => { const e = document.activeElement; return e && e.tagName === 'INPUT' && e.getAttribute('role') === 'combobox'; });
  const url = () => new URL(page.url()).pathname;
  const t = async (nom, f) => { try { clavier.push({ nom, ok: !!(await f()) }); } catch (e) { clavier.push({ nom, ok: false, erreur: e.message.slice(0, 100) }); } };
  for (const role of ['rh', 'manager', 'collab']) {
    await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }]);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
    await t(`${role} : « / » sur l'accueil place le curseur dans la recherche`, async () => { await page.keyboard.press('/'); return champActif(); });
    await t(`${role} : « / » tapé dans le champ reste un caractère`, async () => { await page.keyboard.type('a/b'); return (await page.inputValue('input[role=combobox]')) === 'a/b'; });
    await page.evaluate(() => document.activeElement.blur());
    await t(`${role} : Ctrl+K sur l'accueil ${role === 'collab' ? 'ne fait rien (recherche de pages seule)' : 'place le curseur dans la recherche'}`, async () => { await page.keyboard.press('Control+k'); return role === 'collab' ? !(await champActif()) : champActif(); });
    await page.goto(BASE + '/recrutement', { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
    await t(`${role} : « / » depuis /recrutement ${role === 'collab' ? 'ne bouge pas' : "renvoie à l'accueil, curseur dans la recherche"}`, async () => { await page.keyboard.press('/'); await page.waitForTimeout(1200); return role === 'collab' ? url() === '/recrutement' : url() === '/' && (await champActif()); });
    if (role !== 'collab') {
      await page.goto(BASE + '/recrutement', { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
      await t(`${role} : Ctrl+K depuis /recrutement renvoie à l'accueil, curseur dans la recherche`, async () => { await page.keyboard.press('Control+k'); await page.waitForTimeout(1200); return url() === '/' && (await champActif()); });
    }
  }
  await page.goto(BASE + '/collaborateurs', { waitUntil: 'networkidle' }); await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: 'rh', url: BASE }]);
  await page.goto(BASE + '/collaborateurs', { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
  await t('rh : sur la liste, un clic dans un champ puis « / » ne quitte pas la page', async () => { await page.getByRole('button', { name: /Filtres/ }).first().click(); const c = page.locator('main input:visible:not([type=checkbox]):not([type=radio]), main select:visible').first(); await c.focus(); await page.keyboard.press('/'); await page.waitForTimeout(800); return url() === '/collaborateurs'; });
  await t('rh : aria-keyshortcuts sur la recherche', async () => { await page.goto(BASE + '/', { waitUntil: 'networkidle' }); return (await page.getAttribute('input[role=combobox]', 'aria-keyshortcuts')) === '/ Control+K Meta+K'; });
  await b.close();
  require('fs').writeFileSync(`${OUT}/../palier1-rapport.json`, JSON.stringify({ rapport, clavier, sauves }, null, 1));
  console.log('captures', sauves.length); for (const c of clavier) console.log(c.ok ? 'OK ' : 'KO ', c.nom, c.erreur || '');
})();

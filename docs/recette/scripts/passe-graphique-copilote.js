// Passe visuelle Jules Copilot + carte « À faire maintenant » (D-091) : 390 / 768 / 1280 px.
// Usage : node passe-graphique-copilote.js <URL de la copie avec page /demo-copilote> <dossier des captures>
// Méthode : copie hors dépôt du HEAD, proxy retiré, action serveur de l'assistant remplacée par un appel du VRAI service poserQuestion avec
// un contexte fictif, page d'exemple qui monte les VRAIS composants et la VRAIE feuille de style. Aucune donnée réelle.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:3211';
const OUT = process.argv[3] || '.';
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const SC = [
  ['carte-rh', 'rh', '/demo-copilote?e=rh', [390, 1280]], ['carte-manager', 'manager', '/demo-copilote?e=manager', [390]], ['carte-collab', 'collab', '/demo-copilote?e=collab', [768]],
  ['carte-vide', 'collab', '/demo-copilote?e=vide', [390]], ['carte-panne', 'collab', '/demo-copilote?e=panne', [390]],
  ['assistant-rh', 'rh', '/demo-copilote?e=assistant', [1280]], ['assistant-collab', 'collab', '/demo-copilote?e=assistant', [390]],
];
const mesures = () => {
  const lum = (r, g, b) => { const c = [r, g, b].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const fondDe = (el) => { const pile = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { pile.push(c); if (c.a === 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of pile.reverse()) b = over(c, b); return b; };
  const ratio = (a, b) => { const x = lum(a.r, a.g, a.b), y = lum(b.r, b.g, b.b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.sr-only'); };
  const res = { contrastes: [], cibles: [], debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, lignes: document.querySelectorAll('[aria-labelledby="titre-faire-maintenant"] li').length, liensParLigne: [...document.querySelectorAll('[aria-labelledby="titre-faire-maintenant"] li')].map((li) => li.querySelectorAll('a').length) };
  const vus = new Set(); const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    if (!n.textContent.trim()) continue; const el = n.parentElement; if (!el || !visible(el) || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el); const fg = parse(cs.color); if (!fg) continue; const bg = fondDe(el); const r = ratio(over(fg, bg), bg);
    const taille = parseFloat(cs.fontSize), gras = parseInt(cs.fontWeight) >= 700; const seuil = (taille >= 24 || (taille >= 18.66 && gras)) ? 3 : 4.5;
    if (r < seuil) { const cle = el.tagName + el.className + r.toFixed(2); if (!vus.has(cle)) { vus.add(cle); res.contrastes.push({ texte: n.textContent.trim().slice(0, 40), ratio: +r.toFixed(2), seuil }); } }
  }
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea')) {
    if (!visible(el)) continue; const r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) res.cibles.push({ tag: el.tagName, texte: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return res;
};
(async () => {
  const b = await chromium.launch(); const rapport = {}; const sauves = [];
  for (const w of [390, 768, 1280]) {
    const tactile = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: tactile, isMobile: tactile, reducedMotion: 'reduce' }); const page = await ctx.newPage();
    for (const [nom, role, chemin, tailles] of SC) {
      await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }]);
      await page.goto(BASE + chemin, { waitUntil: 'networkidle' }); await page.waitForTimeout(500);
      if (nom.startsWith('assistant')) { // scénario : première suggestion, puis une question neutre
        const bouton = page.locator('button', { hasText: 'Comment poser un congé ?' }).first(); await bouton.click(); await page.waitForTimeout(600);
      }
      rapport[`${nom}@${w}`] = await page.evaluate(mesures);
      if (tailles.includes(w)) { const f = `copilote-${nom}-${w}.png`; await page.screenshot({ path: `${OUT}/${f}`, fullPage: true }); sauves.push(f); }
    }
    await ctx.close();
  }
  // Clavier : Tab sur la carte RH et focus visible
  const ctx = await b.newContext({ viewport: VPS[1280] }); const page = await ctx.newPage();
  await ctx.addCookies([{ name: 'demo-role', value: 'rh', url: BASE }]); await page.goto(BASE + '/demo-copilote?e=rh', { waitUntil: 'networkidle' });
  const focus = [];
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); focus.push(await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { t: (e.textContent || '').trim().slice(0, 25), outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, focusVisible: e.matches(':focus-visible') }; })); }
  await b.close();
  console.log(JSON.stringify({ sauves, focus, rapport }, null, 1));
})();

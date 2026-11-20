// Passe visuelle de l'accueil copilote (D-094, D-095) : 390 / 768 / 1280 px, 3 rôles, états normal / rien à faire / plus de 3 actions / source en panne.
// Usage : node passe-graphique-accueil-copilote.js <URL de la copie avec la page /demo-accueil> <dossier des captures>
// Méthode (comme passe-graphique-copilote.js) : copie hors dépôt du HEAD (git archive), proxy retiré, actions serveur remplacées par des bouchons,
// page d'exemple /demo-accueil qui monte les VRAIS composants (AccueilCopilote, Coquille, TableauDeBordManager, BarreRecherche) et la VRAIE feuille
// de style ; tableau de bord manager calculé par le vrai service sur le fichier fictif. Aucune donnée réelle.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const BASE = process.argv[2] || 'http://localhost:3212';
const OUT = process.argv[3] || '.';
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
// [nom, rôle, chemin, tailles à enregistrer]
const SC = [
  ['collab', 'collab', '/demo-accueil', [390, 1280]], ['collab-rien', 'collab', '/demo-accueil?e=rien&h=15', [390]], ['collab-panne', 'collab', '/demo-accueil?e=panne', [390]],
  ['manager', 'manager', '/demo-accueil', [390, 768]], ['manager-ouvert', 'manager', '/demo-accueil?ouvert=1', [1280]], ['manager-sept', 'manager', '/demo-accueil?e=sept', []],
  ['rh', 'rh', '/demo-accueil', [390, 768, 1280]], ['rh-rien', 'rh', '/demo-accueil?e=rien', []], ['rh-panne', 'rh', '/demo-accueil?e=panne', []],
];
const mesures = () => {
  const lum = (r, g, b) => { const c = [r, g, b].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const fondDe = (el) => { const pile = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { pile.push(c); if (c.a === 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of pile.reverse()) b = over(c, b); return b; };
  const ratio = (a, b) => { const x = lum(a.r, a.g, a.b), y = lum(b.r, b.g, b.b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.sr-only'); };
  const res = { contrastes: [], cibles: [], debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, lignes: document.querySelectorAll('[aria-labelledby="titre-faire-maintenant"] li').length, h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()), etat: (document.querySelector('[role=status]:not([hidden])') || {}).textContent, regions: [...document.querySelectorAll('section[aria-labelledby]')].map((s) => (document.getElementById(s.getAttribute('aria-labelledby')) || {}).textContent), imagesJules: [...document.querySelectorAll('img[src*="jules"]')].filter(visible).map((im) => ({ alt: im.alt, h: Math.round(im.closest('div').getBoundingClientRect().height) })) };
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
    const tactile = w < 1024; const ctx = await b.newContext({ viewport: VPS[w], hasTouch: tactile, isMobile: tactile, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
    const page = await ctx.newPage();
    for (const [nom, role, chemin, tailles] of SC) {
      await ctx.clearCookies(); await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }]);
      await page.goto(BASE + chemin, { waitUntil: 'networkidle' }); await page.waitForTimeout(500);
      rapport[`${nom}@${w}`] = await page.evaluate(mesures);
      if (tailles.includes(w)) { const f = `accueil-copilote-${nom}-${w}.png`; await page.screenshot({ path: `${OUT}/${f}`, fullPage: true }); sauves.push(f); }
    }
    await ctx.close();
  }
  // Question inline : réponse sur place avec son lien, focus sur la réponse (390 px, collaborateur)
  { const ctx = await b.newContext({ viewport: VPS[390], hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
    const page = await ctx.newPage(); await ctx.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }]);
    await page.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' });
    await page.fill('#question-jules', 'Combien de jours de conges me reste-t-il ?'); await page.click('form button[type=submit]:has-text("Demander")'); await page.waitForTimeout(1200);
    rapport.questionInline = await page.evaluate(() => ({ focusSurReponse: document.activeElement && document.activeElement.getAttribute('aria-live') === 'polite', reponse: (document.activeElement.textContent || '').slice(0, 80), lien: !!document.activeElement.querySelector('a[href="/absences"]') }));
    await page.screenshot({ path: `${OUT}/accueil-copilote-question-390.png`, fullPage: true }); sauves.push('accueil-copilote-question-390.png'); await ctx.close(); }
  // Visite guidée : première visite (stockage vide), dialogue, Suivant x2, Échap, non-réaffichage, relance par « Revoir la visite »
  { const ctx = await b.newContext({ viewport: VPS[390], hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); const page = await ctx.newPage();
    await ctx.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }]); await page.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' }); await page.waitForTimeout(500);
    const v = {}; v.ouverte = await page.evaluate(() => !!document.querySelector('dialog[open]'));
    v.titre1 = await page.evaluate(() => (document.querySelector('dialog[open] h2') || {}).textContent);
    v.focus = await page.evaluate(() => (document.activeElement.textContent || '').trim());
    await page.screenshot({ path: `${OUT}/accueil-copilote-visite-390.png`, fullPage: false }); sauves.push('accueil-copilote-visite-390.png');
    await page.click('dialog[open] button:has-text("Suivant")'); v.titre2 = await page.evaluate(() => document.querySelector('dialog[open] h2').textContent);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200); v.fermeeParEchap = await page.evaluate(() => !document.querySelector('dialog[open]'));
    v.indicateur = await page.evaluate(() => localStorage.getItem('visite-vue'));
    await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(400); v.reaffichee = await page.evaluate(() => !!document.querySelector('dialog[open]'));
    await page.click('button:has-text("Revoir la visite")'); await page.waitForTimeout(200); v.relancee = await page.evaluate(() => !!document.querySelector('dialog[open]'));
    v.carte1Apres = await page.evaluate(() => document.querySelector('dialog[open] h2').textContent);
    rapport.visite = v; await ctx.close();
    // Stockage indisponible : la visite se propose et se passe en un clic
    const ctx2 = await b.newContext({ viewport: VPS[1280] }); await ctx2.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } }); });
    const p2 = await ctx2.newPage(); await ctx2.addCookies([{ name: 'demo-role', value: 'collab', url: BASE }]); await p2.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' }); await p2.waitForTimeout(400);
    const d = {}; d.proposee = await p2.evaluate(() => !!document.querySelector('dialog[open]')); await p2.click('dialog[open] button:has-text("Passer la visite")'); d.passeeEnUnClic = await p2.evaluate(() => !document.querySelector('dialog[open]'));
    rapport.stockageIndisponible = d; await ctx2.close(); }
  // Clavier : ordre de focus (barre, question, actions, première ligne de « À faire maintenant ») pour le manager à 1280 px
  { const ctx = await b.newContext({ viewport: VPS[1280] }); await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
    const page = await ctx.newPage(); await ctx.addCookies([{ name: 'demo-role', value: 'manager', url: BASE }]); await page.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' });
    const focus = [];
    for (let i = 0; i < 40 && focus.length < 40; i++) { await page.keyboard.press('Tab'); focus.push(await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return (e.getAttribute('aria-label') || e.textContent || e.id || e.tagName).trim().slice(0, 28) + ' | ' + (e.matches(':focus-visible') ? 'focus visible' : 'PAS de focus visible') + ' ' + cs.outlineWidth; })); }
    rapport.focusManager = focus;
    await page.keyboard.press('Shift+Tab'); await page.goto(BASE + '/demo-accueil', { waitUntil: 'networkidle' }); await page.keyboard.press('/');
    rapport.raccourciSlash = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('role'));
    await ctx.close(); }
  await b.close();
  console.log(JSON.stringify({ sauves, rapport }, null, 1));
})();

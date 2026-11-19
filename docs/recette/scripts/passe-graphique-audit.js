const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const BASE = 'http://localhost:3210';
const OUT = process.argv[2];
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
// [nom, url, ouvrir(page), tailles à enregistrer]
const SC = [
  ['connexion', '/connexion', null, [390, 768, 1280]],
  ['accueil-collab', '/demo-qa?r=collab&e=accueil', null, [390, 1280]],
  ['accueil-manager', '/demo-qa?r=manager&e=accueil', null, [390, 1280]],
  ['accueil-rh', '/demo-qa?r=rh&e=accueil', null, [1280]],
  ['liste-collaborateurs', '/demo-qa?r=rh&e=liste', null, [390, 768, 1280]],
  ['tableau-interactif', '/demo-qa?r=rh&e=tableau', null, [390, 1280]],
  ['conge-pose', '/demo-qa?r=collab&e=conge', async (p) => { const j = p.locator('button[class*="jour"]:not([disabled])'); if (await j.count() > 12) { await j.nth(8).click(); await j.nth(10).click(); } }, [390, 1280]],
  ['kanban', '/demo-qa?r=rh&e=kanban', null, [390, 1280]],
  ['panneau-candidat', '/demo-qa?r=rh&e=kanban', async (p) => { await p.getByRole('button', { name: /Camille/ }).first().click(); await p.getByRole('dialog').waitFor(); await p.waitForTimeout(400); }, [390, 1280]],
  ['entretien', '/demo-qa?r=manager&e=entretien', async (p) => { await p.getByRole('dialog').waitFor(); await p.waitForTimeout(400); }, [390, 1280]],
  ['ninebox', '/demo-qa?r=rh&e=ninebox', null, [390, 1280]],
  ['assistant', '/demo-qa?r=collab&e=assistant', null, [1280]],
  ['import-aide-tableau', '/demo-qa?r=rh&e=import', async (p) => { await p.getByRole('button', { name: /Lancer/ }).first().click(); await p.locator('summary').first().click(); await p.waitForTimeout(200); }, [390, 1280]],
  ['import-confirmation', '/demo-qa?r=rh&e=import', async (p) => { await p.setInputFiles('input[type=file]', '/home/user/Gouvernance_IT_Projet/docs/donnees/collaborateurs.csv'); await p.getByRole('button', { name: /Lancer/ }).first().click(); await p.getByRole('dialog').waitFor(); }, []],
  ['modale', '/demo-qa?r=rh&e=modale', async (p) => { await p.getByRole('dialog').waitFor(); }, [390, 1280]],
  ['etats-vides', '/demo-qa?r=rh&e=vide', null, []],
  ['galerie', '/demo-qa', null, [390, 1280]],
];
const SAVE_MAX = 30;

const fonctionsPage = () => {
  const lum = (r, g, b) => { const c = [r, g, b].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const fondDe = (el) => { const pile = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { pile.push(c); if (c.a === 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of pile.reverse()) b = over(c, b); return b; };
  const ratio = (a, b) => { const x = lum(a.r, a.g, a.b), y = lum(b.r, b.g, b.b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.sr-only') && cs.clip !== 'rect(0px, 0px, 0px, 0px)'; };
  const res = { contrastes: [], cibles: [], debord: document.documentElement.scrollWidth - document.documentElement.clientWidth, coarse: matchMedia('(pointer: coarse)').matches, tables: {} };
  const vus = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    if (!n.textContent.trim()) continue; const el = n.parentElement; if (!el || !visible(el) || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el); const fg = parse(cs.color); if (!fg) continue;
    const bg = fondDe(el); const fgm = over(fg, bg); const r = ratio(fgm, bg);
    const taille = parseFloat(cs.fontSize), gras = parseInt(cs.fontWeight) >= 700; const grand = taille >= 24 || (taille >= 18.66 && gras);
    const seuil = grand ? 3 : 4.5;
    if (r < seuil) { const cle = (el.className || el.tagName) + '|' + r.toFixed(2); if (!vus.has(cle)) { vus.add(cle); res.contrastes.push({ texte: n.textContent.trim().slice(0, 40), classe: String(el.className).slice(0, 60), tag: el.tagName, ratio: +r.toFixed(2), seuil, fg: cs.color, bg: `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`, px: taille }); } }
  }
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=tab], [role=button], [tabindex]:not([tabindex="-1"])')) {
    if (!visible(el)) continue; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    // une case dont le libellé fait toute la cible : la cible est l'étiquette
    let box = r; const lab = el.closest('label'); if (lab && (el.type === 'checkbox' || el.type === 'radio')) box = lab.getBoundingClientRect();
    // lien dans une phrase : exempté par WCAG 2.5.8 (en ligne)
    const enLigne = el.tagName === 'A' && cs.display === 'inline' && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 3;
    if (box.width < 44 || box.height < 44) res.cibles.push({ tag: el.tagName, classe: String(el.className).slice(0, 50), texte: (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().slice(0, 30), w: Math.round(box.width), h: Math.round(box.height), enLigne });
  }
  const tr = document.querySelector('tbody tr'); const th = document.querySelector('thead th');
  if (tr && visible(tr) && getComputedStyle(tr).display !== 'block') res.tables = { ligne: Math.round(tr.getBoundingClientRect().height), entete: th ? Math.round(th.getBoundingClientRect().height) : null, lignes: [...document.querySelectorAll('tbody tr')].map((t) => Math.round(t.getBoundingClientRect().height)) };
  // signatures
  const sig = (el) => { const cs = getComputedStyle(el); return [Math.round(el.getBoundingClientRect().height), cs.borderRadius, cs.fontSize, cs.fontWeight, cs.backgroundColor, cs.color, cs.borderTopColor + ' ' + cs.borderTopWidth, cs.fontFamily.split(',')[0]].join(' | '); };
  const par = (sel, f) => { const m = {}; for (const el of document.querySelectorAll(sel)) if (visible(el)) { const k = f ? f(el) : sig(el); m[k] = (m[k] || 0) + 1; } return m; };
  res.sig = {
    principal: par('button[class*="principal"], a[class*="principal"]'), secondaire: par('button[class*="secondaire"], a[class*="secondaire"]'), danger: par('button[class*="danger"]'),
    champ: par('input[class*="saisie"], select[class*="saisie"], textarea[class*="saisie"]'), badge: par('span[class*="badge"]'),
    onglet: par('[class*="onglet"]'), th: par('thead th'), td: par('tbody td'), banniere: par('div[class*="banniere"]'),
  };
  res.nonCommuns = [...document.querySelectorAll('button, a')].filter(visible).filter((e) => !/principal|secondaire|discret|danger|boutonIcone|puce|onglet|lien|entree|boutonTri|bouton/.test(e.className) ).map((e) => `${e.tagName}.${String(e.className).replace(/[a-zA-Z0-9_-]*__/g, '').slice(0, 50)}:${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)}`).slice(0, 15);
  return res;
};

async function focusAudit(page, max) {
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
  const rows = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e);
      return { tag: e.tagName.toLowerCase(), cls: String(e.className).replace(/[a-zA-Z0-9_-]*__/g, '').slice(0, 30), txt: (e.getAttribute('aria-label') || e.textContent || e.value || '').trim().slice(0, 22), role: e.getAttribute('role') || '',
        outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} off${cs.outlineOffset}`, ombre: cs.boxShadow !== 'none', visible: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 && cs.outlineColor !== 'rgba(0, 0, 0, 0)', focusVisible: e.matches(':focus-visible'), dansDialogue: !!e.closest('[role=dialog]') };
    });
    if (info === null) break; rows.push(info);
  }
  return rows;
}

(async () => {
  const b = await chromium.launch();
  const rapport = {}; let nbSauve = 0; const sauves = [];
  for (const w of [390, 768, 1280]) {
    const tactile = w < 1024;
    const ctx = await b.newContext({ viewport: VPS[w], deviceScaleFactor: 1, hasTouch: tactile, isMobile: tactile, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const [nom, url, ouvrir, tailles] of SC) {
      await page.goto(BASE + url, { waitUntil: 'networkidle' }); await page.waitForTimeout(500);
      if (ouvrir) { try { await ouvrir(page); } catch (e) { console.error('OUVRIR', nom, w, e.message.slice(0, 120)); } }
      await page.waitForTimeout(300);
      const m = await page.evaluate(fonctionsPage);
      m.polices = await page.evaluate(() => [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))]);
      rapport[`${nom}@${w}`] = m;
      if (tailles.includes(w) && nbSauve < SAVE_MAX) { const f = `passe-graphique-${nom}-${w}.png`; await page.screenshot({ path: `${OUT}/${f}`, fullPage: !/panneau|entretien|modale|confirmation/.test(nom) }); nbSauve++; sauves.push(f); }
    }
    await ctx.close();
  }
  // Clavier (souris, 1280 px) : focus et pièges
  const ctx = await b.newContext({ viewport: VPS[1280], deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); const clavier = {};
  for (const [nom, url, ouvrir] of SC) {
    await page.goto(BASE + url, { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
    if (ouvrir) { try { await ouvrir(page); } catch (e) {} }
    clavier[nom] = await focusAudit(page, nom === 'liste-collaborateurs' || nom === 'galerie' ? 60 : 40);
  }
  // Piège de focus et Échap : modale, panneau candidat, panneau entretien
  const pieges = {};
  for (const [nom, url, ouvrir] of SC.filter((s) => ['modale', 'panneau-candidat', 'entretien', 'import-confirmation'].includes(s[0]))) {
    await page.goto(BASE + url, { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
    let declencheur = null;
    if (nom === 'panneau-candidat') { declencheur = page.getByRole('button', { name: /Camille/ }).first(); await declencheur.focus(); await declencheur.click(); }
    else if (nom === 'import-confirmation') { await page.setInputFiles('input[type=file]', '/home/user/Gouvernance_IT_Projet/docs/donnees/collaborateurs.csv'); declencheur = page.getByRole('button', { name: /Lancer/ }).first(); await declencheur.focus(); await declencheur.click(); }
    else if (nom === 'modale') { await page.keyboard.press('Escape'); await page.waitForTimeout(200); declencheur = page.getByRole('button', { name: 'Ouvrir la modale' }); await declencheur.focus(); await declencheur.click(); }
    else await ouvrir(page);
    await page.getByRole('dialog').waitFor(); await page.waitForTimeout(500);
    const dehors = []; let focusInitial = await page.evaluate(() => !!document.activeElement.closest('[role=dialog]'));
    for (let i = 0; i < 25; i++) { await page.keyboard.press('Tab'); if (!(await page.evaluate(() => !!document.activeElement.closest('[role=dialog]')))) dehors.push(i + 1); }
    for (let i = 0; i < 6; i++) { await page.keyboard.press('Shift+Tab'); if (!(await page.evaluate(() => !!document.activeElement.closest('[role=dialog]')))) dehors.push(-(i + 1)); }
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    const ferme = (await page.getByRole('dialog').count()) === 0;
    const retour = declencheur ? await page.evaluate(() => (document.activeElement.textContent || document.activeElement.getAttribute('aria-label') || '').trim().slice(0, 30)) : null;
    pieges[nom] = { focusInitialDansDialogue: focusInitial, sorties: dehors, fermeParEchap: ferme, focusApresFermeture: retour };
  }
  await b.close();
  fs.writeFileSync(`${OUT}/../rapport-audit.json`, JSON.stringify({ rapport, clavier, pieges, sauves }, null, 1));
  console.log('sauvées', sauves.length);
})();

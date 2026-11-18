// Recette de la page de connexion (sans identifiants) : affichage 390 px et 1280 px, contrastes,
// focus clavier, textes alternatifs, liens, cibles tactiles. Observe seulement ; n'envoie aucun mot de passe.
// Usage : node connexion-visuel.js <URL> <dossier-de-sortie>
const { chromium } = require('playwright');
const URL_ = process.argv[2] || 'https://gouvernance-it-projet.vercel.app';
const OUT = process.argv[3] || '.';

const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

async function analyser(page, nom) {
  return await page.evaluate(() => {
    const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map((v) => parseFloat(v)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const fondEffectif = (el) => { let e = el; while (e) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return [c.r, c.g, c.b]; e = e.parentElement; } return [255, 255, 255]; };
    const out = { texte: [], images: [], liens: [], cibles: [], debordement: document.documentElement.scrollWidth - document.documentElement.clientWidth, titre: document.title, h1: [...document.querySelectorAll('h1')].map((h) => h.textContent), lang: document.documentElement.lang };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const vus = new Set();
    while (walker.nextNode()) {
      const n = walker.currentNode; const t = n.textContent.trim(); if (!t) continue;
      const el = n.parentElement; if (vus.has(el)) continue; vus.add(el);
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
      const c = parse(cs.color); out.texte.push({ t: t.slice(0, 60), couleur: [c.r, c.g, c.b], fond: fondEffectif(el), taille: parseFloat(cs.fontSize), gras: parseInt(cs.fontWeight) >= 700, famille: cs.fontFamily.split(',')[0] });
    }
    document.querySelectorAll('img').forEach((i) => { const r = i.getBoundingClientRect(); out.images.push({ src: i.getAttribute('src').slice(0, 80), alt: i.getAttribute('alt'), w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 }); });
    document.querySelectorAll('a').forEach((a) => out.liens.push({ href: a.getAttribute('href'), t: a.textContent.trim() }));
    document.querySelectorAll('button, input, a, [role=button]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width === 0) return; out.cibles.push({ el: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.type ? '[' + e.type + ']' : ''), t: (e.getAttribute('aria-label') || e.textContent || e.placeholder || '').trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height) }); });
    out.champs = [...document.querySelectorAll('input')].map((i) => ({ id: i.id, type: i.type, autocomplete: i.autocomplete, libelle: (document.querySelector('label[for="' + i.id + '"]') || {}).textContent, placeholder: i.placeholder, valeur: i.value ? '(rempli)' : '' }));
    return out;
  });
}

(async () => {
  const b = await chromium.launch();
  const res = {};
  for (const [nom, vp] of [['390', { width: 390, height: 844 }], ['1280', { width: 1280, height: 800 }], ['768', { width: 768, height: 1024 }]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const r = await page.goto(URL_ + '/connexion', { waitUntil: 'networkidle' });
    const a = await analyser(page, nom);
    a.statut = r.status();
    await page.screenshot({ path: `${OUT}/connexion-${nom}.png`, fullPage: true });
    // contrastes
    a.contrastes = a.texte.map((x) => ({ t: x.t, taille: x.taille, gras: x.gras, ratio: +ratio(x.couleur, x.fond).toFixed(2), couleur: x.couleur.join(','), fond: x.fond.join(',') }));
    delete a.texte;
    res[nom] = a;
    if (nom === '390') {
      // focus clavier : on parcourt avec Tab et on mesure le contour de l'élément actif
      const parcours = [];
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        parcours.push(await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { el: e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''), t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30), outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor + ' decalage ' + cs.outlineOffset, boxShadow: cs.boxShadow.slice(0, 70), borderColor: cs.borderColor, h: Math.round(r.height) }; }));
      }
      res.focus = parcours;
      await page.screenshot({ path: `${OUT}/connexion-390-focus.png` });
      // soumission vide (aucun identifiant envoyé) : messages d'erreur
      await page.goto(URL_ + '/connexion', { waitUntil: 'networkidle' });
      await page.click('button[type=submit]');
      await page.waitForTimeout(800);
      res.erreursVides = await page.evaluate(() => [...document.querySelectorAll('[role=alert], [aria-live], .erreur, p')].map((e) => e.textContent.trim()).filter((t) => /obligatoire|saisis|indique|renseigne|e-mail|mot de passe/i.test(t)).slice(0, 8));
      res.focusApresErreur = await page.evaluate(() => document.activeElement.id);
      await page.screenshot({ path: `${OUT}/connexion-390-erreur-vide.png`, fullPage: true });
      // mauvais identifiants (fictifs, jamais ceux de l'équipe) : message neutre
      await page.fill('#email', 'personne.inexistante@exemple.invalid');
      await page.fill('#motDePasse', 'pas-le-bon-mot-de-passe');
      await page.click('button[type=submit]');
      await page.waitForTimeout(2500);
      res.mauvaisIdentifiants = await page.evaluate(() => [...document.querySelectorAll('div,p')].map((e) => e.children.length === 0 ? e.textContent.trim() : '').filter((t) => /incorrect|identifiant|inactif|technique/i.test(t)));
      await page.screenshot({ path: `${OUT}/connexion-390-mauvais.png`, fullPage: true });
    }
    await ctx.close();
  }
  // réduction de mouvement : animations
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();

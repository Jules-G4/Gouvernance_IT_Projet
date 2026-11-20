// Retest 2 de l'accueil v2 / tiroir (ANO-QA-01 à 05). Usage : node retest2-accueil-v2.js <URL de la copie hors dépôt avec /demo> <dossier captures>
// Copie hors dépôt : vraies composants et vrai service, actions serveur remplacées par des appels du service avec un contexte fictif. Données fictives.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE = 'http://localhost:3341', OUT = '.'] = process.argv.slice(2);
const J = '11111111-1111-4111-8111-111111111111';
const VP = { 390: [390, 844], 768: [768, 1024], 1023: [1023, 800], 1280: [1280, 800] };
async function nouveau(b, w, role) {
  const t = w < 1024; const [width, height] = VP[w];
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: t, isMobile: t });
  await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (e) {} });
  await ctx.addCookies([{ name: 'demo-role', value: role, url: BASE }, { name: 'jules_jeton', value: J, url: BASE }]);
  return { ctx, p: await ctx.newPage() };
}
const marq = (p) => p.evaluate(() => ({ halo: !!document.querySelector('[class*=halo]'), bandeau: ((document.querySelector('[class*=bandeau]') || {}).textContent || '').trim(), absente: !!document.querySelector('[class*=bulleAbsente]'), bulle: ((document.querySelector('[data-halo-bulle]') || {}).textContent || '').trim(), tiroir: !!document.getElementById('tiroir-jules'), cible: (() => { const h = document.querySelector('[class*=halo]'); if (!h) return null; const r = h.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e ? (e.closest('a,button') || e).textContent.trim().slice(0, 30) : null; })() }));
(async () => {
  const b = await chromium.launch(); const R = {};
  // ANO-QA-01
  R.q01 = {};
  for (const role of ['rh', 'manager', 'collab', 'rhm', 'rhc']) for (const e of ['mixte', 'panne', 'vide', 'plein']) {
    const { ctx, p } = await nouveau(b, 1280, role); await p.goto(`${BASE}/demo?e=${e}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    R.q01[`${role}/${e}`] = await p.evaluate(() => { const t = document.querySelector('#contenu').innerText; return { aJour: /Tout est à jour/.test(t), partiel: /Je n'arrive pas à tout lire/.test(t), erreurBloc: /n'a pas pu être chargé/.test(t), statut: ((document.querySelector('#contenu [role=status]') || {}).textContent || '').trim().slice(0, 70), lignes: document.querySelectorAll('#contenu section[aria-labelledby^=taches] li').length }; });
    if (role === 'collab' && e === 'mixte') await p.screenshot({ path: `${OUT}/accueil-v2-retest2-mixte-collab-1280.png`, fullPage: true });
    await ctx.close();
  }
  // ANO-QA-02
  R.q02 = {};
  for (const w of [390, 768, 1023, 1280]) {
    const { ctx, p } = await nouveau(b, w, 'rh'); await p.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
    await p.fill('#question-jules', 'Où importer le fichier des collaborateurs ?'); await p.press('#question-jules', 'Enter'); await p.waitForTimeout(1200);
    const y = p.locator('#tiroir-jules button:has-text("Y aller")'); const n = await y.count(); const r = { yAller: n };
    if (n) { await y.first().click(); await p.waitForTimeout(1600); Object.assign(r, await marq(p), { debord: await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) });
      if (w === 390) await p.screenshot({ path: `${OUT}/accueil-v2-retest2-yaller-importer-390.png` }); }
    R.q02[w] = r; await ctx.close();
  }
  // ANO-QA-03
  const ATT = { 'creer-offre': ['rh'], 'poser-conge': ['rhc', 'collab'], valider: ['rh', 'manager'], onboarding: ['rh', 'manager'], importer: ['rh'] };
  const REP = { 'creer-offre': 'creer-offre-1', 'poser-conge': 'poser-conge-1', valider: 'valider-1', onboarding: 'onboarding-1', importer: 'importer-1' };
  R.q03 = {};
  for (const role of ['rh', 'rhm', 'rhc', 'manager', 'collab']) for (const [ch, rep] of Object.entries(REP)) {
    const { ctx, p } = await nouveau(b, 1280, role); await p.goto(`${BASE}/demo?p=/absences/a-valider&jules=${rep}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
    const m = await marq(p); const url = p.url().replace(BASE, '');
    const permis = (ATT[ch] || []).includes(role) || (role === 'rhm' && (ch === 'valider' || ch === 'onboarding'));
    R.q03[`${role}/${ch}`] = { permis, avancee: !!(m.halo || m.bandeau || m.absente), url, m: permis ? { halo: m.halo, bandeau: m.bandeau.slice(0, 50), absente: m.absente } : undefined }; await ctx.close();
  }
  R.q03piege = [];
  for (const v of ['x"]', '<script>alert(1)</script>', 'inconnu', 'creer-offre-9', '../../etc', 'creer-offre-1&jules=creer-offre-1', '']) {
    const { ctx, p } = await nouveau(b, 1280, 'collab'); await p.goto(`${BASE}/demo?jules=${encodeURIComponent(v)}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
    const m = await marq(p); R.q03piege.push({ v, url: p.url().replace(BASE, ''), halo: m.halo, bandeau: m.bandeau, absente: m.absente, tiroir: m.tiroir }); await ctx.close();
  }
  // tiroir ouvert, puis navigation interne vers un repère d'un autre rôle (collaborateur) puis permis (RH)
  for (const [role, v] of [['collab', 'creer-offre-1'], ['collab', 'importer-1'], ['rhc', 'creer-offre-1'], ['rh', 'creer-offre-1']]) {
    const { ctx, p } = await nouveau(b, 1280, role); await p.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
    await p.fill('#question-jules', 'Comment poser un congé ?'); await p.press('#question-jules', 'Enter'); await p.waitForTimeout(1000);
    const avant = await p.evaluate(() => !!document.getElementById('tiroir-jules'));
    const ok = await p.evaluate((v) => { try { window.next.router.push('/demo?jules=' + v); return true; } catch (e) { return String(e); } }, v); await p.waitForTimeout(1800);
    const m = await marq(p); (R.q03ouvert = R.q03ouvert || []).push({ role, v, routeur: ok, tiroirAvant: avant, tiroirApres: m.tiroir, halo: m.halo, bandeau: m.bandeau, absente: m.absente });
    if (role === 'collab' && v === 'creer-offre-1') await p.screenshot({ path: `${OUT}/accueil-v2-retest2-tiroir-ouvert-collab-1280.png` });
    await ctx.close();
  }
  // ANO-QA-05
  R.q05 = {};
  { const { ctx, p } = await nouveau(b, 1280, 'collab'); await p.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
    const jr = []; p.on('console', (m) => { if (m.text().includes('JOURNAL')) jr.push(m.text()); });
    for (const q of ['Comment poser un congé ?', "Comment sont comptés les jours d'absence ?", 'Combien me reste-t-il de jours de congés ?']) { await p.fill('#question-jules', q); await p.press('#question-jules', 'Enter'); await p.waitForTimeout(1300); }
    const lire = () => p.evaluate(() => ({ fil: sessionStorage.getItem('jules.tiroir.fil'), tiroir: document.getElementById('tiroir-jules') ? document.getElementById('tiroir-jules').innerText : null, loc: Object.keys(localStorage).filter((k) => k.startsWith('jules.tiroir')) }));
    const a = await lire(); R.q05.ecrit = a.fil; R.q05.texteDansStockage = /étapes|jours|Voici/.test(a.fil || '');
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    const ouvrir = p.locator('button:has-text("Jules")').first(); if (!(await p.evaluate(() => !!document.getElementById('tiroir-jules')))) { await ouvrir.click().catch(() => {}); await p.waitForTimeout(500); }
    const b1 = await lire(); R.q05.rechargement = { tiroir: !!b1.tiroir, texteFiche: /Voici les étapes pour poser un congé/.test(b1.tiroir || ''), texteFiche11: /jours ouvrés|compt/i.test(b1.tiroir || ''), donneeAffichee: /\d+(,\d)? jours? de (congés|CP)|12,5/.test(b1.tiroir || ''), reposer: /Reposer la question|Réponse non conservée/.test(b1.tiroir || ''), extrait: (b1.tiroir || '').slice(0, 500) };
    if (b1.tiroir) await p.screenshot({ path: `${OUT}/accueil-v2-retest2-fil-restaure-1280.png` });
    // falsification
    const env = JSON.parse(b1.fil || '{"v":1}');
    const cas = { v: 1, jeton: env.jeton, vue: env.vue, items: [{ c: 'FICHE_09', k: false, t: '<img src=x onerror="window.__x=1">TEXTE FALSIFIE', l: ['LIGNE FALSIFIEE'] }, { c: 'FICHE_02', k: false, t: 'sensible' }, { c: 'FICHE_01', k: false, t: 'hors rôle' }, { c: 'FICHE_99', k: false }, { c: 'CONGES_SOLDE', k: true, t: 'SOLDE FAUX 99 jours' }, { c: 'FICHE_11', k: false }] };
    await p.evaluate((c) => sessionStorage.setItem('jules.tiroir.fil', JSON.stringify(c)), cas);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
    if (!(await p.evaluate(() => !!document.getElementById('tiroir-jules')))) { await ouvrir.click().catch(() => {}); await p.waitForTimeout(500); }
    const c1 = await lire();
    R.q05.falsifie = { stockageApres: c1.fil, falsifieAffiche: /FALSIFIE|SOLDE FAUX|hors rôle|sensible/.test(c1.tiroir || ''), executeJs: await p.evaluate(() => window.__x || 0), imgDansTiroir: await p.evaluate(() => !!document.querySelector('#tiroir-jules img[src="x"]')), texteServeur09: /Voici les étapes pour poser un congé/.test(c1.tiroir || ''), nbCartes: (c1.tiroir || '').split('Jules').length - 1 };
    await p.screenshot({ path: `${OUT}/accueil-v2-retest2-fil-falsifie-1280.png` });
    // rechargement avec jeton d'un autre compte
    await p.evaluate((c) => { c.jeton = '22222222-2222-4222-8222-222222222222'; sessionStorage.setItem('jules.tiroir.fil', JSON.stringify(c)); }, cas);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(600); R.q05.autreJeton = { fil: await p.evaluate(() => sessionStorage.getItem('jules.tiroir.fil')), loc: await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('jules.tiroir'))) };
    R.q05.journal = [...new Set(jr)]; await ctx.close(); }
  // appel direct du serveur : le service ne renvoie que ce qui est permis (vérifié par tests vitest, rejoué ici par le service réel hors dépôt)
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();

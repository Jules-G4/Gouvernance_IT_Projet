// Rendu Chromium des filtres (390 / 768 / 1280 px) sur une copie hors dépôt du HEAD (proxy retiré, actions serveur remplacées par un bouchon qui applique
// les VRAIES fonctions pures de lecture des mots, pages d'exemple /demo-filtres/*, données fictives). Usage : node filtres-rendu.js <URL de base> <dossier de preuves>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [BASE, OUT = '.'] = process.argv.slice(2);
const VPS = { 390: { width: 390, height: 844 }, 768: { width: 768, height: 1024 }, 1280: { width: 1280, height: 800 } };
const res = {};
const note = (k, v) => { res[k] = v; };
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 768, 1280]) {
    const t = w < 1024;
    const ctx = await b.newContext({ viewport: VPS[w], hasTouch: t, isMobile: t });
    await ctx.addInitScript(() => { try { localStorage.setItem('visite-vue', '1'); localStorage.setItem('jules.slogan.vu', '1'); } catch (x) {} });
    const p = await ctx.newPage();
    const reqs = [];
    p.on('request', (r) => reqs.push({ url: r.url(), method: r.method(), headers: r.headers(), body: r.postData() }));
    const overflow = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const texte = (sel) => p.locator(sel).first().innerText().catch(() => null);
    const compteur = () => p.locator('[data-filtres] p[role=status]').first().innerText().catch(() => null);
    const lignes = () => p.locator('table tbody tr, [data-filtres] ~ div table tbody tr').count();
    const K = (s) => `${s}@${w}`;

    // ---------- CANDIDATURES ----------
    await p.goto(`${BASE}/demo-filtres/vivier`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    note(K('cand.titre'), await p.title());
    note(K('cand.debord'), await overflow());
    note(K('cand.compteurInitial'), await compteur());
    note(K('cand.consigne'), (await p.locator('[data-filtres]').innerText()).includes('Ne partage pas de capture'));
    note(K('cand.aide'), (await p.locator('[data-filtres]').innerText()).includes('2 lettres au moins par mot, 5 mots au plus.'));
    const champ = p.getByLabel('Rechercher', { exact: true });
    await champ.fill('excel'); await champ.press('Enter'); await p.waitForTimeout(700);
    note(K('cand.apresExcel'), { compteur: await compteur(), pastilles: await p.locator('[data-pastille]').allInnerTexts(), toutEffacer: await p.getByRole('button', { name: 'Tout effacer' }).count(), url: p.url() });
    // étape : popover (>= 768) ou tiroir (390)
    if (w >= 640) {
      await p.getByRole('button', { name: /^Étiquette/ }).click();
      note(K('cand.popoverOuvert'), { expanded: await p.getByRole('button', { name: /^Étiquette/ }).getAttribute('aria-expanded'), cases: await p.locator('[role=group][aria-label=Étiquette] input[type=checkbox]').count() });
      await p.locator('[role=group][aria-label=Étiquette] label', { hasText: 'Comptabilité' }).click(); await p.waitForTimeout(700);
      if (w === 1280) await p.screenshot({ path: `${OUT}/filtres-retest-popover-1280.png`, fullPage: false });
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      note(K('cand.echapFerme'), { ferme: (await p.locator('[role=group][aria-label=Étiquette]').count()) === 0, focusSurBouton: await p.evaluate(() => (document.activeElement && document.activeElement.textContent || '').trim()) });
    } else {
      await p.getByRole('button', { name: /^Filtres/ }).click(); await p.waitForTimeout(250);
      const tiroir = p.getByRole('dialog');
      note(K('cand.tiroir'), { ouvert: await tiroir.count(), cases: await tiroir.locator('input[type=checkbox]').count(),
        petitesCibles: await tiroir.evaluate((el) => [...el.querySelectorAll('label, button')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().height < 44).map((x) => (x.textContent || '').trim().slice(0, 20) + ' ' + Math.round(x.getBoundingClientRect().height)).slice(0, 8)) });
      await tiroir.locator('label', { hasText: 'Comptabilité' }).click(); await p.waitForTimeout(700);
      note(K('cand.tiroirVoir'), await tiroir.getByRole('button', { name: /^Voir/ }).innerText());
      if (w === 390) await p.screenshot({ path: `${OUT}/filtres-retest-tiroir-390.png`, fullPage: false });
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      note(K('cand.tiroirEchap'), { ferme: (await p.getByRole('dialog').count()) === 0, focus: await p.evaluate(() => (document.activeElement && document.activeElement.textContent || '').trim().slice(0, 20)) });
    }
    note(K('cand.avecEtape'), { compteur: await compteur(), pastilles: await p.locator('[data-pastille]').allInnerTexts(), url: p.url().replace(BASE, '') });
    // rechargement : codes + mots conservés, mot absent de l'adresse
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
    note(K('cand.apresRechargement'), { pastilles: await p.locator('[data-pastille]').allInnerTexts(), compteur: await compteur(), url: p.url().replace(BASE, ''), session: await p.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith('jules-fil')).map((k) => k + '=' + sessionStorage.getItem(k))) });
    // tout effacer
    await p.getByRole('button', { name: 'Tout effacer' }).first().click(); await p.waitForTimeout(700);
    note(K('cand.apresToutEffacer'), { pastilles: await p.locator('[data-pastille]').count(), toutEffacer: await p.getByRole('button', { name: 'Tout effacer' }).count(), compteur: await compteur(), session: await p.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith('jules-fil')).length), focus: await p.evaluate(() => document.activeElement && document.activeElement.tagName) });
    // mots sensibles et saisies invalides
    for (const [nom, saisie] of [['sensible', 'handicap'], ['sensible2', 'paie enceinte'], ['court', 'p'], ['sixMots', 'aa bb cc dd ee ff']]) {
      await champ.fill(''); await champ.fill(saisie); await champ.press('Enter'); await p.waitForTimeout(800);
      note(K(`cand.${nom}`), { erreur: await p.locator('[data-filtres]').evaluate((e) => [...e.querySelectorAll('[role=alert], [id$=-erreur], .erreur')].map((x) => x.textContent.trim()).join(' | ')), pastilles: await p.locator('[data-pastille]').count(), compteur: await compteur(), motDansPage: (await p.locator('[data-filtres]').innerText()).toLowerCase().includes(saisie.split(' ').pop()) });
    }
    await champ.fill('');
    // état vide
    await champ.fill('zzzz'); await champ.press('Enter'); await p.waitForTimeout(800);
    note(K('cand.vide'), { compteur: await compteur(), titre: await p.getByText('Aucune personne ne correspond à ces critères.').count(), toutEffacer: await p.getByRole('button', { name: 'Tout effacer' }).count(), astuce: await p.getByText(/Astuce/).count(), debord: await overflow() });
    if (w === 768) await p.screenshot({ path: `${OUT}/filtres-retest-vide-768.png`, fullPage: true });
    // limite de 30 : après 30 appels du bouchon, message
    // requêtes réseau : aucun mot dans l'adresse, les en-têtes, les cookies
    const motsVus = ['excel', 'zzzz', 'handicap', 'enceinte'];
    const fuite = reqs.filter((r) => r.method !== 'GET' || true).filter((r) => motsVus.some((m) => (r.url + JSON.stringify(Object.entries(r.headers).filter(([k]) => k !== 'referer'))).toLowerCase().includes(m)));
    const posts = reqs.filter((r) => r.method === 'POST');
    note(K('reseau'), { requetes: reqs.length, posts: posts.length, motDansUrlOuEntete: fuite.map((r) => r.method + ' ' + r.url.replace(BASE, '')).slice(0, 5), motDansLeCorps: posts.filter((r) => /excel|zzzz/i.test(r.body || '')).length, referer: [...new Set(reqs.map((r) => r.headers.referer || '').filter((x) => /excel|zzzz|handicap/i.test(x)))] });
    note(K('cookies'), (await ctx.cookies()).map((c) => c.name + '=' + c.value).filter((x) => /excel|zzzz|handicap/i.test(x)));
    note(K('localStorage'), await p.evaluate(() => Object.keys(localStorage).filter((k) => /fil|mot|recherche/i.test(k))));

    // ---------- KANBAN ----------
    await p.goto(`${BASE}/demo-filtres/kanban`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    note(K('kan.titre'), await p.title());
    note(K('kan.debord'), await overflow());
    note(K('kan.entetesSansFiltre'), await p.locator('h3').allInnerTexts());
    note(K('kan.filtresProposes'), { offre: await p.getByRole('button', { name: /^Offre/ }).count(), etape: await p.getByRole('button', { name: /^Étiquette/ }).count(), source: await p.getByRole('button', { name: /^Source/ }).count() + (t ? 0 : 0), date: await p.getByRole('button', { name: /^Date/ }).count(), boutonFiltres: await p.getByRole('button', { name: /^Filtres/ }).count() });
    const champK = p.getByLabel('Rechercher', { exact: true });
    await champK.fill('excel'); await champK.press('Enter'); await p.waitForTimeout(900);
    note(K('kan.excel'), { entetes: await p.locator('h3').allInnerTexts(), cartesVisibles: await p.locator('li[draggable]').allInnerTexts().then((a) => a.map((x) => x.split('\n')[0])), compteur: await compteur() });
    if (w === 1280) await p.screenshot({ path: `${OUT}/filtres-retest-kanban-1280.png`, fullPage: true });
    await champK.fill('zzzz'); await champK.press('Enter'); await p.waitForTimeout(900);
    note(K('kan.zzzz'), { entetes: await p.locator('h3').allInnerTexts(), compteur: await compteur(), vide: await p.getByText('Aucune candidature ne correspond à ces critères.').count() });
    note(K('kan.debordApres'), await overflow());

    // ---------- VIVIER ----------
    await p.goto(`${BASE}/demo-filtres/vivier`, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    note(K('viv.titre'), await p.title());
    note(K('viv.debord'), await overflow());
    const champV = p.getByLabel('Rechercher', { exact: true });
    await champV.fill('sirh excel'); await champV.press('Enter'); await p.waitForTimeout(900);
    note(K('viv.sirhExcel'), { compteur: await compteur(), noms: await p.locator('table tbody tr, ul li').allInnerTexts().then((a) => a.filter((x) => /MARCHAND|BENALI/.test(x)).map((x) => x.slice(0, 30))), aideEtiquette: (await p.locator('[data-filtres]').innerText()).includes('Pour chercher par domaine') });
    // contraste/cibles du bouton principal sur mobile
    note(K('viv.petitesCibles'), await p.evaluate(() => [...document.querySelectorAll('[data-filtres] button, [data-filtres] input[type=text], [data-filtres] select')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().height < 44).map((x) => ((x.getAttribute('aria-label') || x.textContent || x.id || '').trim().slice(0, 24) + ' ' + Math.round(x.getBoundingClientRect().height))).slice(0, 8)));
    await ctx.close();
  }
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();

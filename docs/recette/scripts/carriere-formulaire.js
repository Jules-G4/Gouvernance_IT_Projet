// Recette LOCALE du formulaire du site carrière (RG-CAR-05 à 11, 16 ; CT-CAR-06, 07, 12, 14, 18, 19, 21).
// Observe seulement. Données entièrement fictives. Cible : une instance `next start` configurée avec CARRIERE_DEPOT_ACTIF=oui et une base FACTICE
// (serveur de simulation hors dépôt) : les résultats prouvent le comportement du serveur web, pas celui de la vraie base Supabase.
// Usage : node carriere-formulaire.js <URL de l'instance> <référence d'offre> <dossier de travail>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const URL_ = process.argv[2] || 'http://127.0.0.1:3113';
const REF = process.argv[3];
const DIR = process.argv[4] || '.';
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const resultats = [];
const DOUBLE = `double${Math.floor(Math.random() * 1e6)}@example.org`;
const note = (id, ok, detail) => { resultats.push({ id, ok, detail }); console.log((ok ? 'OK  ' : 'KO  ') + id + ' : ' + detail); };

function fichiers() {
  const pdf = (extra = '') => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n' + extra + '\ntrailer<</Root 1 0 R>>\n%%EOF\n');
  const f = {
    'cv-ok.pdf': pdf(),
    'cv-js.pdf': pdf('2 0 obj<</S/JavaScript/JS(app.alert(1))>>endobj'),
    'cv-chiffre.pdf': pdf('trailer<</Encrypt 5 0 R>>'),
    'cv-vide.pdf': Buffer.alloc(0),
    'cv-image-renommee.pdf': Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(200)]),
    'cv-2-5mo.pdf': Buffer.concat([pdf(), Buffer.alloc(2.5 * 1024 * 1024 - 60, 0x20)]),
    'cv-2mo-pile.pdf': (() => { const b = pdf(); return Buffer.concat([b, Buffer.alloc(2 * 1024 * 1024 - b.length, 0x20)]); })(),
    'lettre.docx': Buffer.from('PK\u0003\u0004fictif'),
    'cv-sans-extension': pdf(),
    'cv-double.exe.pdf': pdf(),
  };
  for (const [n, b] of Object.entries(f)) fs.writeFileSync(path.join(DIR, n), b);
  return Object.keys(f);
}

async function ouvrir(browser, ip) {
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': ip } });
  const page = await ctx.newPage();
  await page.goto(`${URL_}/carrieres/${REF}/postuler`, { waitUntil: 'networkidle' });
  return { ctx, page };
}
async function remplir(page, v) {
  for (const [k, val] of Object.entries(v)) if (k !== 'case' && k !== 'cv' && k !== 'piege') await page.fill('#' + k, val);
  if (v.case) await page.check('#case');
  if (v.cv) await page.setInputFiles('#cv', path.join(DIR, v.cv));
  if (v.piege) await page.evaluate((x) => { document.querySelector('input[name=site_web]').value = x; }, v.piege);
}
const textePage = async (page) => (await page.locator('main').innerText()).replace(/\s+/g, ' ');
const BON = { nom: 'TEST', prenom: 'Samir', email: 'samir.test@example.org', telephone: '+33 6 39 98 12 34', message: 'Je suis intéressé par le poste.', case: true, cv: 'cv-ok.pdf' }; // D-123 : le CV est obligatoire

(async () => {
  fichiers();
  const browser = await chromium.launch();
  let n = 0; const ip = () => `10.0.${Math.floor(++n / 250)}.${n % 250}`;

  // 1. Envoi trop rapide (moins de 3 s) : refus générique, rien d'enregistré
  { const { ctx, page } = await ouvrir(browser, ip()); await remplir(page, BON); await page.click('button[type=submit]'); await attendre(1800);
    const t = await textePage(page); note('CT-CAR-14 envoi < 3 s', /Trop de demandes\. Réessayez dans quelques minutes\./.test(t), t.includes('Trop de demandes') ? 'message générique M-CAR-41' : 'autre : ' + t.slice(0, 120)); await ctx.close(); }

  // 2. Champ-piège rempli (après 3,5 s)
  { const { ctx, page } = await ouvrir(browser, ip()); await attendre(3500); await remplir(page, { ...BON, email: 'piege@example.org', piege: 'http://x.example' }); await page.click('button[type=submit]'); await attendre(2500);
    const t = await textePage(page); note('CT-CAR-14 champ-piège', /Trop de demandes/.test(t), /Trop de demandes/.test(t) ? 'même message générique' : t.slice(0, 120)); await ctx.close(); }

  // 3. Erreurs de champ : un poste (adresse) différent par cas, pour ne pas atteindre la limite de 5 envois par heure
  {
    const { ctx, page } = await ouvrir(browser, ip()); await attendre(3500);
    await page.click('button[type=submit]'); await attendre(2500);
    const t = await textePage(page);
    note('RG-CAR-05/08 formulaire vide', /Indiquez votre nom\./.test(t) && /Indiquez votre prénom\./.test(t) && /Indiquez votre adresse e-mail\./.test(t) && /cochez la case ci-dessus/.test(t) && /Joignez votre CV au format PDF/.test(t) && /5 champs sont à corriger/.test(t), t.match(/Votre candidature n'a pas été envoyée[^.]*\./)?.[0] ?? 'résumé absent');
    await ctx.close();
    const cas = [
      ['CT-CAR-19 nom =CMD', { nom: '=CMD' }, /Ce texte ne peut pas commencer par ce signe/],
      ['CT-CAR-19 nom +1', { nom: '+1' }, /Ce texte ne peut pas commencer par ce signe/],
      ['CT-CAR-19 nom -1', { nom: '-1' }, /Ce texte ne peut pas commencer par ce signe/],
      ['CT-CAR-19 nom @x', { nom: '@x' }, /Ce texte ne peut pas commencer par ce signe/],
      ['RG-CAR-05 nom 101 car.', { nom: 'A'.repeat(101) }, /Votre nom fait 101 caractères : 1 de trop/],
      ['RG-CAR-05 e-mail sans @', { email: 'samir.test' }, /ne semble pas valide/],
      ['RG-CAR-05 e-mail =a@b.fr', { email: '=a@b.fr' }, /Ce texte ne peut pas commencer par ce signe/],
      ['RG-CAR-05 téléphone abc', { telephone: 'abc' }, /Ce numéro ne semble pas valide/],
      ['CT-CAR-19 téléphone =1', { telephone: '=1234' }, /Ce texte ne peut pas commencer par ce signe/],
      ['CT-CAR-19 téléphone -1', { telephone: '-1234' }, /Ce texte ne peut pas commencer par ce signe/],
      ['CT-CAR-19 message ligne 3 en « - »', { message: 'ok\nok\n-1+1' }, /La ligne 3 de votre message commence par un signe/],
      ['CT-CAR-19 message ligne 2 en « = »', { message: 'ok\n=SOMME(A1)' }, /La ligne 2 de votre message commence par un signe/],
      ['RG-CAR-07 message 1 001 car.', { message: 'a'.repeat(1001) }, /Votre message fait 1 001 caractères : 1 de trop/],
      ['RG-CAR-07 « Je suis malade »', { message: 'Je suis malade depuis un an' }, /Ce texte ne semble pas lié au poste/],
      ['E-08 « arrêt maladie » (refusé sur le site public)', { message: 'Je suis en arrêt maladie' }, /Ce texte ne semble pas lié au poste/],
      ['CT-CAR-18 apostrophes, guillemets, point-virgule', { nom: "D'ARCY \"x\"; DROP TABLE candidatures;--", _ok: true }, null],
      ['RG-CAR-05 caractère de contrôle (nom)', { nom: 'A\u0007B' }, /caractère qui n'est pas accepté/],
      ['RG-CAR-05 e-mail en majuscules accepté', { email: 'MAJ.TEST@Example.org', _ok: true }, null],
      ['RG-CAR-07 « mur d\'enceinte » toléré', { message: "Le mur d'enceinte du site", _ok: true }, null],
    ];
    for (const [id, over, attendu] of cas) {
      const c = await ouvrir(browser, ip()); await attendre(3500);
      const { _ok, ...v } = over;
      await remplir(c.page, { ...BON, email: `c${n}@example.org`, ...v, case: true });
      if (id.includes('contrôle')) await c.page.evaluate(() => { const i = document.querySelector('#nom'); const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, 'A\u0007B'); i.dispatchEvent(new Event('input', { bubbles: true })); });
      await c.page.click('button[type=submit]'); await attendre(2300); const tt = await textePage(c.page);
      if (_ok) note(id, /Candidature reçue/.test(tt), /Candidature reçue/.test(tt) ? 'accepté (écran « Candidature reçue »)' : 'obtenu : ' + tt.slice(0, 160));
      else note(id, attendu.test(tt), attendu.test(tt) ? 'refus avec le message attendu' : 'obtenu : ' + tt.slice(0, 160));
      await c.ctx.close();
    }
  }

  // 3 bis. D-123 : aucun CV, toutes les autres valeurs correctes ; la saisie reste affichée ; aucun message d'erreur avant l'envoi
  { const { ctx, page } = await ouvrir(browser, ip()); const avant = await textePage(page);
    note('D-123 aucune erreur affichée avant l\'envoi', !/à corriger|Joignez votre CV/.test(avant), 'page vierge sans message d\'erreur');
    note('D-123 champ CV : libellé « Votre CV * » et aria-required', (await page.locator('input#cv').getAttribute('aria-required')) === 'true' && /Votre CV/.test(avant), 'aria-required=' + (await page.locator('input#cv').getAttribute('aria-required')));
    await attendre(3500); await remplir(page, { ...BON, email: 'sanscv@example.org', cv: undefined }); await page.click('button[type=submit]'); await attendre(2300);
    const t = await textePage(page); const nom = await page.inputValue('#nom');
    const contact = await page.locator('#cv-contact a[href^="mailto:"]').count();
    note('D-124 M-CAR-80 contact RH sous « CV manquant » (adresse de la configuration, aucune voie alternative)', contact === 1 && /ne propose pas|n'accepte pas de candidature sans CV/.test(t), `lien mailto : ${contact} ; texte : ${(t.match(/Vous ne pouvez pas déposer de CV[^.]*\./) || [''])[0]}`);
    note('CT-CAR-31 sans CV : refus, message M-CAR-15, saisie conservée', /Joignez votre CV au format PDF \(2 Mo au plus\) pour envoyer votre candidature\./.test(t) && nom === 'TEST', /Joignez/.test(t) ? 'message affiché ; nom conservé = ' + nom : t.slice(0, 160)); await ctx.close(); }

  // 4. Fichiers (chaque essai sur un poste différent pour ne pas atteindre la limite horaire)
  for (const [fic, attendu, id] of [
    ['lettre.docx', /Seuls les fichiers PDF sont acceptés/, 'RG-CAR-06 .docx'],
    ['cv-image-renommee.pdf', /Seuls les fichiers PDF sont acceptés/, 'CT-CAR-21 image renommée .pdf'],
    ['cv-js.pdf', /Ce fichier ne peut pas être accepté/, 'CT-CAR-21 PDF avec /JavaScript'],
    ['cv-chiffre.pdf', /Ce fichier ne peut pas être lu/, 'CT-CAR-21 PDF chiffré'],
    ['cv-vide.pdf', /Joignez votre CV au format PDF/, 'CT-CAR-32 PDF vide (0 octet) traité comme absent'],
    ['cv-2-5mo.pdf', /2,5 Mo : c'est trop lourd/, 'RG-CAR-06 2,5 Mo'],
    ['cv-sans-extension', /Seuls les fichiers PDF sont acceptés/, 'RG-CAR-06 fichier sans extension .pdf'],
  ]) {
    const { ctx, page } = await ouvrir(browser, ip()); await attendre(3500);
    await remplir(page, { ...BON, email: `f${n}@example.org`, cv: fic }); await page.click('button[type=submit]'); await attendre(2500);
    const t = await textePage(page); note(id, attendu.test(t), attendu.test(t) ? 'refus avec le message attendu' : 'obtenu : ' + t.slice(0, 200)); await ctx.close();
  }

  // 5. Envoi valide avec CV de 2 Mo pile, accusé, rechargement
  { const { ctx, page } = await ouvrir(browser, ip()); await attendre(3500); await remplir(page, { ...BON, cv: 'cv-2mo-pile.pdf' }); await page.click('button[type=submit]'); await attendre(2500);
    const t = await textePage(page);
    note('RG-CAR-06/16 PDF 2 Mo pile accepté + accusé', /Candidature reçue/.test(t) && /Aucun e-mail de confirmation n'est envoyé\./.test(t) && /\b[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}\b/.test(t) && /2 ans/.test(t), t.slice(0, 260));
    note('RG-CAR-16 le nom du manager est absent de l\'accusé', !/FRANCOIS|1002/.test(t), 'vérifié sur le texte de la page');
    note('RG-CAR-16 URL après envoi', page.url().endsWith('/carrieres/candidature-recue'), page.url());
    await page.reload({ waitUntil: 'networkidle' }); const t2 = await textePage(page);
    note('RG-CAR-16 rechargement : accusé non réaffiché (M-CAR-34)', /ne s'affiche qu'une seule fois/.test(t2) && !/Votre référence/.test(t2), t2.slice(0, 200)); await ctx.close(); }

  // 6. Doublon (même e-mail en majuscules) : même écran
  { const { ctx, page } = await ouvrir(browser, ip()); await attendre(3500); await remplir(page, { ...BON, email: 'SAMIR.TEST@Example.org' }); await page.click('button[type=submit]'); await attendre(2500);
    const t = await textePage(page); note('RG-CAR-10 doublon : même écran « Candidature reçue » + phrase neutre', /Candidature reçue/.test(t) && /Si une candidature existe déjà/.test(t) && /Votre référence/.test(t), t.slice(0, 160)); await ctx.close(); }

  // 7. Limite : 6 envois depuis le même poste
  { const { ctx, page } = await ouvrir(browser, '10.99.' + Math.floor(Math.random() * 250) + '.1'); await attendre(3500); let dernier = '';
    for (let i = 1; i <= 6; i++) {
      await page.goto(`${URL_}/carrieres/${REF}/postuler`, { waitUntil: 'networkidle' }); await attendre(3300);
      await remplir(page, { ...BON, email: `l${i}@example.org` }); await page.click('button[type=submit]'); await attendre(2200); dernier = await textePage(page);
      if (i <= 5 && /Trop de demandes/.test(dernier)) { note('CT-CAR-12 limite par poste', false, `refus dès l'envoi ${i}`); break; }
    }
    note('CT-CAR-12 6e envoi du même poste refusé', /Trop de demandes\. Réessayez dans quelques minutes\./.test(dernier), dernier.includes('Trop de demandes') ? 'message générique' : dernier.slice(0, 120)); await ctx.close(); }

  // 8. Double clic sur « Envoyer »
  { const { ctx, page } = await ouvrir(browser, ip()); await attendre(3500); await remplir(page, { ...BON, email: DOUBLE });
    await page.dblclick('button[type=submit]'); await attendre(3000);
    let appels = 'journal illisible';
    try { const j = await (await fetch(process.env.JOURNAL_BASE_FACTICE || 'http://127.0.0.1:9100/__journal')).json(); const n2 = j.journal.filter((x) => x.fn === 'car_deposer' && x.p.p_email === DOUBLE).length; appels = String(n2); note('RG-CAR-10 double clic : un seul appel au serveur (bouton désactivé pendant l\'envoi)', n2 === 1, `${n2} appel(s) car_deposer pour ${DOUBLE} (la protection serveur contre les envois simultanés est dans la base : non testable avec la base factice)`); }
    catch (e) { note('RG-CAR-10 double clic', false, 'non vérifié : ' + appels); }
    await ctx.close(); }

  await browser.close();
  fs.writeFileSync(path.join(DIR, 'resultats-formulaire.json'), JSON.stringify(resultats, null, 1));
})();

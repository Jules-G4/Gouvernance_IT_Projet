// Recette LOCALE des contournements du dépôt public (CT-CAR-04, 06, 07, 16, 25) : capture la requête réelle de l'action serveur faite par la page,
// puis la rejoue modifiée (champs en plus, jeton falsifié ou absent, autre origine, corps trop gros). Observe seulement ; données fictives.
// Cible : instance `next start` avec CARRIERE_DEPOT_ACTIF=oui et une base FACTICE (le serveur de simulation journalise les appels reçus).
// Usage : node carriere-contournements.js <URL> <référence d'offre> <URL du journal de la base factice>
const { chromium } = require('playwright');
const URL_ = process.argv[2] || 'http://127.0.0.1:3113';
const REF = process.argv[3];
const JOURNAL = process.argv[4] || 'http://127.0.0.1:9100/__journal';
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const note = (id, ok, d) => console.log((ok ? 'OK  ' : 'KO  ') + id + ' : ' + d);
const depots = async () => (await (await fetch(JOURNAL)).json()).journal.filter((x) => x.fn === 'car_deposer').map((x) => x.p);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': '10.200.0.1' } });
  const page = await ctx.newPage();
  let capture = null;
  page.on('request', (r) => { if (r.method() === 'POST' && r.headers()['next-action']) capture = { url: r.url(), headers: r.headers(), body: r.postDataBuffer() }; });
  await page.goto(`${URL_}/carrieres/${REF}/postuler`, { waitUntil: 'networkidle' });
  await attendre(3500);
  await page.fill('#nom', 'ORIGINE'); await page.fill('#prenom', 'Test'); await page.fill('#email', 'origine.test@example.org'); await page.check('#case');
  await page.click('button[type=submit]'); await attendre(2500);
  await browser.close();
  if (!capture) { console.log('KO  capture de la requête impossible'); process.exit(1); }
  const ct = capture.headers['content-type'];
  const corps = capture.body.toString('latin1');
  console.log('Requête capturée : type =', ct.split(';')[0], '| taille =', capture.body.length, '| champs =', [...corps.matchAll(/name="([^"]+)"/g)].map((m) => m[1]).join(', '));
  const base = { ...capture.headers }; delete base['content-length']; delete base['cookie'];
  const avantRacine = (c, fin, parties) => c.replace(`--${fin}\r\nContent-Disposition: form-data; name="0"`, () => parties + `--${fin}\r\nContent-Disposition: form-data; name="0"`);
  const envoyer = async (modifier, entetes = {}) => {
    const fin = ct.match(/boundary=(.+)$/)[1];
    let c = modifier(corps, fin);
    // D-123 : un CV valide est joint par défaut (sauf si le cas teste justement l'absence ou un autre fichier)
    if (!entetes.sansCv && !c.includes('name="_1_cv"')) c = avantRacine(c, fin, `--${fin}\r\nContent-Disposition: form-data; name="_1_cv"; filename="cv.pdf"\r\nContent-Type: application/pdf\r\n\r\n%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n\r\n`);
    return fetch(capture.url, { method: 'POST', headers: { ...base, 'x-forwarded-for': entetes.ip ?? '10.200.1.' + Math.floor(Math.random() * 250), ...entetes.h }, body: Buffer.from(c, 'latin1') });
  };
  const ajout = (champs) => (c, fin) => avantRacine(c, fin, Object.entries(champs).map(([k, v]) => `--${fin}\r\nContent-Disposition: form-data; name="_1_${k}"\r\n\r\n${v}\r\n`).join(''));
  const remplace = (k, v) => (c) => c.replace(new RegExp(`(name="_1_${k}"\\r\\n\\r\\n)[^\\r]*`), `$1${v}`);
  const nouveaux = async (avant) => (await depots()).slice(avant);

  // Référence : la requête rejouée telle quelle (même e-mail : doublon, mais la réponse doit rester du même type)
  let avant = (await depots()).length;
  let r = await envoyer((c) => c.replace('origine.test@example.org', 'rejeu.test@example.org').replace(/name="_1_jeton"/, 'name="_1_jeton"'), { ip: '10.200.5.5' });
  const t0 = await r.text();
  note('Rejeu à l\'identique (jeton valide, déjà > 3 s)', r.status === 200, `HTTP ${r.status}, ${t0.length} octets ; appels base : ${(await nouveaux(avant)).length}`);

  // CT-CAR-06 : champs en trop
  avant = (await depots()).length;
  r = await envoyer((c, f) => ajout({ source: 'Interne', colonne: 'Intégré', statut: 'integre', auteur: '1091', date_candidature: '2020-01-01', offre_id: '00000000-0000-0000-0000-000000000000', version: '9', info_version: '9', reference_publique: 'ffffffffffffffffffffffffffffffff' })(c.replace('origine.test@example.org', 'enplus.test@example.org'), f));
  const n = await nouveaux(avant);
  const p = n.find((x) => x.p_email === 'enplus.test@example.org');
  note('CT-CAR-06 champs en trop (source, colonne, auteur, date, offre, version) ignorés', !!p && p.p_reference === REF && p.p_version === 2 && p.p_jour !== '2020-01-01' && Object.keys(p).every((k) => !/source|colonne|auteur/.test(k)), p ? `offre=${p.p_reference.slice(0, 6)}… version=${p.p_version} jour=${p.p_jour} ; paramètres : ${Object.keys(p).join(',')}` : `aucun appel base (HTTP ${r.status})`);

  // D-123 : CV manquant contrôlé AVANT le doublon (même réponse que pour n'importe quel visiteur, jamais la page « reçue » d'un doublon)
  avant = (await depots()).length;
  r = await envoyer((c) => c.replace('origine.test@example.org', 'rejeu.test@example.org'), { sansCv: true, ip: '10.200.6.6' });
  const tdbl = await r.text(); const tnew = await (await envoyer((c) => c.replace('origine.test@example.org', 'tout.neuf@example.org'), { sansCv: true, ip: '10.200.6.7' })).text();
  const msg = (t) => /Joignez votre CV/.test(t);
  note('D-123 CV manquant avant doublon : même réponse pour un e-mail déjà reçu et pour un e-mail neuf', msg(tdbl) && msg(tnew) && (await nouveaux(avant)).length === 0, `refus CV dans les deux cas = ${msg(tdbl) && msg(tnew)} ; aucun appel base = ${(await nouveaux(avant)).length === 0}`);

  // CT-CAR-16 / 07 : jeton falsifié, absent, d'une autre offre
  const jetonValide = (corps.match(/name="_1_jeton"\r\n\r\n([^\r]+)/) || [])[1];
  for (const [id, mod] of [
    ['jeton modifié (référence d\'offre changée)', remplace('jeton', (jetonValide || '').replace(REF, 'ffffffffffffffffffffffffffffffff'))],
    ['jeton modifié (version 2 -> 1, CT-CAR-34)', remplace('jeton', (jetonValide || '').replace(`${REF}.2.`, `${REF}.1.`))],
    ['jeton modifié (version 2 -> 9)', remplace('jeton', (jetonValide || '').replace(`${REF}.2.`, `${REF}.9.`))],
    ['jeton modifié (heure d\'ouverture reculée)', remplace('jeton', (jetonValide || '').replace(/\.(\d{13})\./, '.1000000000000.'))],
    ['jeton absent', (c) => c.replace(/--[^\r]*\r\nContent-Disposition: form-data; name="_1_jeton"\r\n\r\n[^\r]*\r\n/, '')],
    ['jeton vide', remplace('jeton', '')],
    ['jeton de 5 000 caractères', remplace('jeton', 'a'.repeat(5000))],
  ]) {
    avant = (await depots()).length;
    r = await envoyer((c, f) => mod(c.replace('origine.test@example.org', `j${Math.floor(Math.random() * 1e6)}@example.org`), f));
    const t = await r.text();
    note('CT-CAR-16 ' + id, (await nouveaux(avant)).length === 0, `HTTP ${r.status} ; aucune création = ${(await nouveaux(avant)).length === 0} ; fuite technique = ${/(supabase|postgres|stack|at \w+ \(|ECONN)/i.test(t)}`);
  }

  // CT-CAR-16 : autre origine
  avant = (await depots()).length;
  r = await envoyer((c) => c.replace('origine.test@example.org', 'origine2.test@example.org'), { h: { origin: 'http://evil.example' } });
  const to = await r.text();
  note('CT-CAR-16 requête d\'une autre origine (Origin: http://evil.example)', (await nouveaux(avant)).length === 0, `HTTP ${r.status} ; aucune création = ${(await nouveaux(avant)).length === 0} ; corps : ${to.slice(0, 100).replace(/\s+/g, ' ')}`);
  // Sans en-tête Origin du tout
  avant = (await depots()).length;
  const sansOrigin = { ...base }; delete sansOrigin.origin; delete sansOrigin.referer;
  r = await fetch(capture.url, { method: 'POST', headers: { ...sansOrigin, 'x-forwarded-for': '10.200.9.9' }, body: Buffer.from(corps.replace('origine.test@example.org', 'sansorigin.test@example.org'), 'latin1') });
  note('CT-CAR-16 requête sans en-tête Origin ni Referer', true, `HTTP ${r.status} ; création = ${(await nouveaux(avant)).length > 0} (Next.js accepte l'absence d'Origin : voir le procès-verbal)`);

  // CT-CAR-04 : corps trop gros, type inattendu, JSON cassé
  avant = (await depots()).length;
  r = await envoyer((c) => c + 'x'.repeat(4 * 1024 * 1024));
  let t = await r.text();
  note('CT-CAR-04 corps de 4 Mo (limite 3 Mo)', (await nouveaux(avant)).length === 0, `HTTP ${r.status} ; corps : ${t.slice(0, 120).replace(/\s+/g, ' ')}`);
  r = await fetch(capture.url, { method: 'POST', headers: { ...base, 'content-type': 'application/json' }, body: '{"cassé":' });
  t = await r.text();
  note('CT-CAR-04 JSON cassé / type inattendu', r.status < 600, `HTTP ${r.status} ; fuite technique = ${/(stack|at \w+ \(|node_modules|supabase)/i.test(t)} ; corps : ${t.slice(0, 120).replace(/\s+/g, ' ')}`);
  r = await fetch(capture.url, { method: 'POST', headers: { ...base, 'next-action': 'deadbeef' }, body: Buffer.from(corps, 'latin1') });
  t = await r.text();
  note('CT-CAR-04 identifiant d\'action inconnu', r.status < 600, `HTTP ${r.status} ; corps : ${t.slice(0, 120).replace(/\s+/g, ' ')}`);


  // CT-CAR-21 côté SERVEUR : le navigateur bloque déjà > 2 Mo ; ici le fichier est envoyé directement à l'action (contrôle sur le contenu reçu)
  const pdf = (extra = '') => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n' + extra + '\ntrailer<</Root 1 0 R>>\n%%EOF\n', 'latin1');
  const avecFichier = (nom, type, contenu) => (c, fin) => avantRacine(c, fin, `--${fin}\r\nContent-Disposition: form-data; name="_1_cv"; filename="${nom}"\r\nContent-Type: ${type}\r\n\r\n` + contenu.toString('latin1') + '\r\n');
  // D-123 : envoi sans aucun champ « cv » (formulaire contourné) : attendu = refus côté serveur, aucune carte
  avant = (await depots()).length;
  { const mail = `sanscv${Math.floor(Math.random() * 1e6)}@example.org`; r = await envoyer((c) => c.replace('origine.test@example.org', mail), { sansCv: true }); const cree = (await nouveaux(avant)).some((x) => x.p_email === mail);
    note('CT-CAR-31 (D-123) appel direct sans le champ CV', !cree, `HTTP ${r.status} ; carte créée = ${cree}${cree ? ' (écart D-123 : le CV n\'est pas exigé par le serveur)' : ''}`); }
  for (const [id, nom, type, contenu, attenduCree] of [
    ['PDF de 2,5 Mo envoyé directement', 'cv.pdf', 'application/pdf', Buffer.concat([pdf(), Buffer.alloc(2.5 * 1024 * 1024, 0x20)]), false],
    ['PDF de 2 Mo + 1 octet', 'cv.pdf', 'application/pdf', Buffer.concat([pdf(), Buffer.alloc(2 * 1024 * 1024 + 1 - pdf().length, 0x20)]), false],
    ['PDF avec /JavaScript', 'cv.pdf', 'application/pdf', pdf('/JS (x)'), false],
    ['PDF avec /OpenAction', 'cv.pdf', 'application/pdf', pdf('/OpenAction 3 0 R'), false],
    ['faux PDF (texte) nommé .pdf', 'cv.pdf', 'application/pdf', Buffer.from('MZ ceci est un exécutable'), false],
    ['PDF déclaré application/octet-stream', 'cv.pdf', 'application/octet-stream', pdf(), false],
    ['PDF avec double extension cv.pdf.exe', 'cv.pdf.exe', 'application/pdf', pdf(), false],
    ['fichier de 0 octet', 'cv.pdf', 'application/pdf', Buffer.alloc(0), false],
    ['nom de fichier piégé (chemin, balise)', '../../<img src=x onerror=1>.pdf', 'application/pdf', pdf(), true],
  ]) {
    avant = (await depots()).length;
    const mail = `fic${Math.floor(Math.random() * 1e6)}@example.org`;
    r = await envoyer((c, f) => avecFichier(nom, type, contenu)(c.replace('origine.test@example.org', mail), f));
    const nv = (await nouveaux(avant)).filter((x) => x.p_email === mail);
    const cree = nv.length > 0; const avecCv = cree && nv[0].p_cv_chemin !== null;
    note('CT-CAR-21 serveur : ' + id, attenduCree ? (cree && avecCv && !/img|\.\./.test(nv[0].p_cv_chemin + nv[0].p_cv_nom)) : !cree, `HTTP ${r.status} ; carte créée = ${cree} ; CV conservé = ${avecCv}${cree && !avecCv && !attenduCree ? ' (écart D-123 : la carte est créée SANS CV, sans erreur pour le candidat)' : ''}${avecCv ? ' ; chemin=' + nv[0].p_cv_chemin.replace(/[0-9a-f]{48}/, '<48 hex>') + ' ; libellé=' + nv[0].p_cv_nom : ''}`);
  }

  // CT-CAR-25 : paramètre de redirection
  r = await fetch(`${URL_}/carrieres/${REF}/postuler?redirect=http://evil.example&next=//evil.example&retour=http://evil.example`, { redirect: 'manual' });
  t = await r.text();
  const horsScripts = t.replace(/<script[\s\S]*?<\/script>/g, '');
  note('CT-CAR-25 paramètre de redirection ignoré', r.status === 200 && !/evil\.example/.test(horsScripts), `HTTP ${r.status} ; « evil.example » dans le contenu visible ou un lien = ${/evil\.example/.test(horsScripts)} (présent seulement dans les données internes de Next.js, encodé)`);

  // Usurpation d'adresse (limite par poste) : en-tête x-forwarded-for modifiable hors plateforme
  let refus = 0; for (let i = 0; i < 8; i++) { avant = (await depots()).length; await envoyer((c) => c.replace('origine.test@example.org', `ip${i}@example.org`), { ip: `172.16.${i}.1` }); }
  note('Info : limite par poste contournable en changeant x-forwarded-for (instance locale, hors plateforme)', true, `8 envois avec 8 adresses différentes : ${(await depots()).filter((x) => /^ip\d@/.test(x.p_email)).length} créations (à rejouer en ligne : Vercel remplace l'en-tête)`);
})();

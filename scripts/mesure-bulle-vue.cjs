const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const R = '/home/user/Gouvernance_IT_Projet/';
const css = ['src/app/theme.css','src/components/ui/ui.module.css'].map(f=>fs.readFileSync(R+f,'utf8')).join('\n');
const toast = `<div class="toast toastInfo" role="status" id="b"><div class="toastTexte">Tu es passé(e) en Vue Manager.</div></div>`;
const pages = {
  avant: `<div style="position:fixed;z-index:60;top:16px;left:50%;transform:translateX(-50%);width:min(92vw,420px)">${toast}</div>`,
  apres: toast };
(async()=>{
 const b = await chromium.launch({executablePath: process.env.CHROME||undefined});
 for (const [nom,html] of Object.entries(pages)) for (const [w,h] of [[1280,800],[768,1024],[390,844]]) {
  const p = await b.newPage({viewport:{width:w,height:h}});
  await p.setContent(`<style>:root{--jules-hauteur-barre-bas:64px}${css}.toast{animation:none}</style><body style="margin:0">${html}</body>`);
  const r = await p.evaluate(()=>{const x=document.getElementById('b').getBoundingClientRect();return {top:x.top,bottom:x.bottom,left:x.left,right:x.right,iw:innerWidth,ih:innerHeight}});
  const ok = r.top>=0&&r.left>=0&&r.right<=r.iw&&r.bottom<=r.ih;
  console.log(nom,w,JSON.stringify(r),ok?'VISIBLE':'TRONQUEE');
  if(nom==='apres') await p.screenshot({path:R+`docs/recette/preuves/bulle-vue-${w}.png`});
  await p.close();
 }
 await b.close();
})();

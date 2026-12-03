const fs=require('node:fs');
const {chromium}=require(process.env.OT_PLAYWRIGHT_PATH||'/workspace/scratch/3b5d3a74a7ab/ot-sales-pro/node_modules/playwright');
const packaged=require(process.env.OT_CHROMIUM_PATH||'/workspace/scratch/3b5d3a74a7ab/ot-sales-pro/node_modules/@sparticuz/chromium/build/index.js').default;
const assert=require('node:assert/strict');let count=0;const ok=(v,s)=>{assert.ok(v,s);count++};
const original=fs.readFileSync('assets/js/privacy.js','utf8');
const html='<html><head><title>PRIVATE TITLE</title><script src="/assets/js/privacy.js" defer></script></head><body><a href="#" data-privacy-settings>Privacidade</a><a id="contact" href="tel:+5519994531042">Telefone</a></body></html>';
(async()=>{const browser=await chromium.launch({executablePath:await packaged.executablePath(),args:packaged.args,headless:true});
for(const enabled of [false,true]){
 const ctx=await browser.newContext();const page=await ctx.newPage();let loaders=0,unexpected=[];
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin==='https://www.almeidaemileski.adv.br'){return r.fulfill({contentType:u.pathname.endsWith('.js')?'application/javascript':'text/html',body:u.pathname.endsWith('.js')?(enabled?original.replace('const MEASUREMENT_ENABLED = false;','const MEASUREMENT_ENABLED = true;'):original):html})}if(u.hostname==='www.googletagmanager.com'&&u.pathname==='/gtm.js'){loaders++;return r.fulfill({contentType:'application/javascript',body:'/* isolated loader stub: no Google service contacted */'})}unexpected.push(u.href);return r.abort()});
 await page.goto('https://www.almeidaemileski.adv.br/');
 ok(loaders===0,'initial no request');
 if(!enabled){ok(await page.locator('[data-action=accept]').count()===0,'production has no accept analytics');await page.locator('[data-action=necessary]').click();ok(loaders===0,'production refusal no request');await ctx.close();continue;}
 await page.locator('[data-action=necessary]').click();ok(loaders===0,'refusal no loader');
 await page.locator('[data-privacy-settings]').click();await page.locator('[data-action=accept]').click();
 await page.waitForFunction(()=>window.dataLayer?.some(x=>x.event==='ot_page_view'));
 ok(loaders===1,'accept one stub loader');
 await page.evaluate(()=>document.addEventListener('click',e=>{if(e.target.id==='contact')e.preventDefault()}));await page.locator('#contact').click();
 const e=await page.evaluate(()=>window.dataLayer.filter(x=>x.event==='ot_contact_intent'));
 ok(e.length===1&&e[0].ot_page_title==='Site institucional'&&!JSON.stringify(e).includes('PRIVATE'),'contact no raw title');
 await page.locator('[data-privacy-settings]').click();await page.locator('[data-action=reset]').click();
 await page.waitForFunction(()=>!window.dataLayer);ok(loaders===1,'revoke reload without loader');
 await page.locator('[data-action=accept]').click();await page.waitForFunction(()=>window.dataLayer?.some(x=>x.event==='ot_page_view'));ok(loaders===2,'reauthorization fresh loader once');
 ok(unexpected.length===0,'zero collection or other external requests');await ctx.close();
}
await browser.close();console.log(JSON.stringify({passed:count,failed:0,kind:'Chromium real privacy UI; synthetic page; Google loader stub; zero real collection'},null,2));})().catch(e=>{console.error(e);process.exit(1)});

const assert=require('node:assert/strict'),http=require('node:http');
const {relay,permits}=require('./transport.cjs');const {html,instrument}=require('./fixture.cjs');const P=require('./policy.cjs');const fs=require('node:fs');let count=0;
const check=(c,label)=>{assert.ok(c,label);count++};
(async()=>{
// New phase checks only; the previous 136 checks are not rerun.
for(const [phase,loader,collection] of [['BLOCKED',false,false],['AUTH',false,false],['CONNECT',true,false],['ARMED',true,true]]){check(permits(phase,'loader')===loader,'loader phase');check(permits(phase,'collection')===collection,'collection phase')}
let forbiddenHits=0;
const server=http.createServer((req,res)=>{if(req.url==='/target'){forbiddenHits++;res.end('forbidden')}else if(req.url==='/ok'){res.end('ok')}else{res.writeHead(Number(req.url.slice(1)),{Location:'/target'});res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const {chromium}=require(process.env.OT_PLAYWRIGHT_PATH||'playwright');let options={headless:true};if(process.env.OT_TEST_CHROMIUM){const c=require(process.env.OT_TEST_CHROMIUM).default;options={...options,executablePath:await c.executablePath(),args:c.args}}
const browser=await chromium.launch(options);
try{
const ctx=await browser.newContext({serviceWorkers:'block'});await ctx.route('**/*',r=>r.fulfill({body:'offline'}));const page=await ctx.newPage();await page.goto('https://local.invalid/');
// Real loopback server (not Google); use the exact relay implementation.
await ctx.unroute('**/*');let halted=0;await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?relay(r,{stop:()=>halted++,allowed:()=>true}):r.abort());
for(const status of [301,302,303,307,308]){const rp=await ctx.newPage();await rp.goto(`http://127.0.0.1:${server.address().port}/${status}`).catch(()=>{});await rp.close();check(forbiddenHits===0,'no redirect target hit '+status)}
check(halted===5,'five redirects halted');await page.goto(`http://127.0.0.1:${server.address().port}/ok`);check(await page.textContent('body')==='ok','non redirect fulfilled');
await ctx.close();
const c=await browser.newContext({serviceWorkers:'block'});let external=0;const paths=[];const source=fs.readFileSync(require('node:path').resolve(__dirname,'../../assets/js/privacy.js'),'utf8');
await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===P.HOST){paths.push(u.pathname);return r.fulfill({contentType:u.pathname.endsWith('.js')?'application/javascript':'text/html',body:u.pathname.endsWith('.js')?instrument(source):html})}if(u.hostname==='www.googletagmanager.com')return r.fulfill({contentType:'application/javascript',body:'/* stub, offline */'});external++;return r.abort()});
const p=await c.newPage();await p.goto(P.HOST+'/');await p.locator('[data-action=accept]').click();await p.waitForFunction(()=>window.dataLayer?.some(e=>e.event==='ot_page_view'));
check(await p.locator('a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"],a[href*="google.com/maps"]').count()===0,'no external protocol or contact anchors');
let expected=0;for(const channel of P.channels){const b=p.locator('[data-ot-channel="'+channel+'"]');await b.click();expected++;let e=await p.evaluate(()=>window.dataLayer.filter(e=>e.event==='ot_contact_intent'));check(e.length===expected&&e.at(-1).ot_channel===channel,'primary click '+channel);await b.click({button:'middle'});e=await p.evaluate(()=>window.dataLayer.filter(e=>e.event==='ot_contact_intent'));check(e.length===expected,'auxclick no duplicate '+channel);await b.focus();await p.keyboard.press('Enter');expected++;e=await p.evaluate(()=>window.dataLayer.filter(e=>e.event==='ot_contact_intent'));check(e.length===expected&&e.at(-1).ot_channel===channel,'keyboard '+channel);}
check(external===0,'no external contact request');check(p.url()===P.HOST+'/','no contact navigation');check(c.pages().length===1,'no contact popup');await c.close();
console.log(JSON.stringify({new_checks:count,passed:count,failed:0,google_requests:0,external_contact_requests:external,redirect_target_hits:forbiddenHits,previous_136:'NOT_RERUN'},null,2));
}finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exit(1)});

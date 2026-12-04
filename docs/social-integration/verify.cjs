// Run from repository root: node docs/social-integration/verify.cjs
// Requires Playwright, Chromium and sharp available in the validation environment.
const {chromium}=require('playwright');
const sharp=require('sharp');
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process'),assert=require('assert/strict');
const base='7402c435199ab99bfde59661e2e3343b295e5ea2';
const out=__dirname,root=process.cwd();
const files=cp.execFileSync('git',['ls-tree','-r','--name-only',base],{encoding:'utf8'}).trim().split('\n');
const pages=files.filter(p=>p.endsWith('.html')&&p!=='404.html');
const before=p=>cp.execFileSync('git',['show',`${base}:${p}`],{encoding:'utf8'});
const read=p=>fs.readFileSync(p,'utf8');
const schema=s=>JSON.parse(s.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
const socials=['https://www.facebook.com/almeidaemileski/','https://www.instagram.com/almeidaemileski/'];
const maps='https://maps.app.goo.gl/8nZwE2nN918RNGQGA';
const result={base,pages:pages.length,static:[],browser:[],externalRequests:[],errors:[],screenshots:[]};
function check(label,fn){fn();result.static.push(label)}
check('Protected JS, consent CSS, domain, robots, sitemap, 404 and photographs unchanged',()=>{
 for(const f of files.filter(p=>p.startsWith('assets/')&&!p.endsWith('site.css')||['CNAME','robots.txt','sitemap.xml','404.html'].includes(p)))assert.deepEqual(fs.readFileSync(f),cp.execFileSync('git',['show',`${base}:${f}`],{maxBuffer:20*1024*1024}));
});
check('13 pages preserve SEO, legal copy, navigation and non-contact content',()=>{
 for(const p of pages){
  const old=before(p),now=read(p);
  const clean=s=>s.replace(/<footer class="footer">.*?<\/footer>/s,'').replace(/<script type="application\/ld\+json">.*?<\/script>/s,'').replace(/<dl class="contact-data reveal">.*?<\/dl>/s,'').replaceAll('?v=social-1','?v=0.8.3');
  assert.equal(clean(now),clean(old),p);
  const oldMap=old.match(/https:\/\/www.google.com\/maps\/search\/[^"<>]+/)[0];
  let reverted=now.replaceAll('?v=social-1','?v=0.8.3').replaceAll(maps,oldMap)
   .replace(/<p class="office-hours">.*?<\/p>/g,'')
   .replace(/<div><dt>Horário de funcionamento<\/dt><dd>.*?<\/dd><\/div>/g,'')
   .replace(/<div><dt>Redes sociais oficiais<\/dt><dd>.*?<\/dd><\/div>/g,'')
   .replace(/<div class="social-links".*?<\/div>/g,'');
  const stripSchema=s=>s.replace(/<script type="application\/ld\+json">.*?<\/script>/s,'');
  assert.equal(stripSchema(reverted),stripSchema(old),`${p}: only requested content changed`);
  const a=schema(old),b=schema(now);
  if(p==='index.html'){
   const office=b['@graph'].find(x=>x['@type']==='LegalService');
   assert.deepEqual(office.sameAs,socials);assert.equal(office.hasMap,maps);
   assert.deepEqual(office.openingHoursSpecification,[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'19:00'},{'@type':'OpeningHoursSpecification',dayOfWeek:['Saturday','Sunday'],opens:'00:00',closes:'00:00'}]);
   for(const k of ['sameAs','hasMap','openingHoursSpecification'])delete office[k];
  }
  assert.deepEqual(b,a,p);
 }
});
check('Exactly one LegalService definition, retaining canonical office ID',()=>{
 const offices=pages.flatMap(p=>schema(read(p))['@graph']).filter(x=>x['@type']==='LegalService');
 assert.equal(offices.length,1);assert.equal(offices[0]['@id'],'https://www.almeidaemileski.adv.br/#office');
});
check('Only static local SVG icons added; measurement disabled',()=>{
 for(const name of ['facebook','instagram']){const s=read(`assets/icons/${name}.svg`);assert(!/<script|href=|<foreignObject/i.test(s));}
 assert(read('assets/js/privacy.js').includes('const MEASUREMENT_ENABLED = false;'));
});
const server=http.createServer((req,res)=>{
 try{
  let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname),baseline=p.startsWith('/__baseline__/');
  if(baseline)p=p.slice('/__baseline__'.length);
  if(p.endsWith('/'))p+='index.html';p=p.slice(1);
  assert(!p.includes('..'));
  const b=baseline?cp.execFileSync('git',['show',`${base}:${p}`],{maxBuffer:20*1024*1024}):fs.readFileSync(path.join(root,p));
  const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
  res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.end(b);
 }catch{res.statusCode=404;res.end('Not found');}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext();
  await context.route('**/*',async route=>{
   if(!route.request().url().startsWith(origin+'/')){result.externalRequests.push(route.request().url());return route.abort();}return route.continue();
  });
  const page=await context.newPage();
  page.on('pageerror',e=>result.errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)result.errors.push(`${r.status()} ${r.url()}`)});
  for(const width of [320,390,1440]){
   await page.setViewportSize({width,height:900});
   for(const p of pages){
    const route=p==='index.html'?'/':'/'+p.replace(/index.html$/,'');
    await page.goto(origin+route,{waitUntil:'networkidle'});
    const necessary=page.locator('[data-action="necessary"]');if(await necessary.isVisible())await necessary.click();
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${p} overflow ${width}`);
    const links=page.locator('footer .social-link');assert.equal(await links.count(),2);
    for(let i=0;i<2;i++){
     const l=links.nth(i);assert.equal(await l.getAttribute('href'),socials[i]);assert.equal(await l.getAttribute('target'),'_blank');assert.equal(await l.getAttribute('rel'),'noopener noreferrer');
     assert((await l.ariaSnapshot()).includes(i?'Instagram':'Facebook'));assert.equal(await l.locator('img').getAttribute('alt'),'');
     await l.scrollIntoViewIfNeeded();await l.focus();assert(await l.evaluate(el=>el===document.activeElement));
     const box=await l.boundingBox();assert(box.height>=44);await l.locator('img').evaluate(el=>el.decode());assert(await l.locator('img').evaluate(el=>el.complete&&el.naturalWidth>0));
    }
    assert((await page.locator('footer .office-hours').innerText()).includes('09h às 19h.\nSábados e domingos: fechado.'));
    for(const l of await page.locator('a[href*="maps"]').all())assert.equal(await l.getAttribute('href'),maps);
    for(const l of await page.locator('[data-internal][href]').all()){
     const href=await l.getAttribute('href');if(href.startsWith('#'))continue;
     const u=new URL(href,origin+route);let target=path.join(root,u.pathname);if(u.pathname.endsWith('/'))target=path.join(target,'index.html');assert(fs.existsSync(target),`${p}: ${href}`);
    }
    if(p==='contato/index.html'){
     assert.equal(await page.locator('main .social-link').count(),2);
     assert((await page.locator('main .contact-data').innerText()).includes('09h às 19h.\nSábados e domingos: fechado.'));
    }
    result.browser.push({page:p,width,overflow:false,links:2,icons:true,hours:true,navigation:true});
    if(width!==320&&['index.html','contato/index.html'].includes(p)){
     const name=`${p==='index.html'?'home-footer':'contact'}-${width}.png`;
     await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
     await page.evaluate(()=>document.activeElement?.blur());
     await page.locator(p==='index.html'?'footer':'.contact-data').screenshot({path:path.join(out,name),animations:'disabled',style:'.site-header,.skip,.wa-float{visibility:hidden!important}'});result.screenshots.push(name);
    }
   }
  }
  // The unmodified home introduction must render identically to the base commit.
  await page.setViewportSize({width:1440,height:900});
  const images=[];
  for(const route of ['/__baseline__/','/']){
   await page.goto(origin+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   const close=page.locator('[data-action="necessary"]');if(await close.isVisible())await close.click();
   images.push(await page.screenshot({animations:'disabled'}));
  }
  const raw=await Promise.all(images.map(b=>sharp(b).raw().toBuffer()));assert(raw[0].equals(raw[1]),'Home first viewport must be pixel-identical to base');
  result.static.push('Home desktop first viewport pixel-identical to base');
  assert.equal(result.externalRequests.length,0);assert.equal(result.errors.length,0);
 }finally{await browser.close();server.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');}
 console.log(JSON.stringify({static:result.static,browserCases:result.browser.length,externalRequests:result.externalRequests,errors:result.errors,screenshots:result.screenshots},null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

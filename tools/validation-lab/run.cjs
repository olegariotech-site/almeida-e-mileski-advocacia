'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const readline=require('node:readline/promises');const P=require('./policy.cjs');
const root=path.resolve(__dirname,'../..'), real=process.argv.includes('--real'), smoke=process.argv.includes('--smoke');
const source=fs.readFileSync(path.join(root,'assets/js/privacy.js'),'utf8');
if(!source.includes('const MEASUREMENT_ENABLED = false;'))throw Error('Public flag must remain false');
const expected='a64969535ff5be71d15107767da058069892e3bc0e68f2389cf317bb68783208';
if(crypto.createHash('sha256').update(source).digest('hex')!==expected)throw Error('Unexpected privacy.js source');
let ctx,dir,rl,phase='BLOCKED',halted=false,closed=false,finished=false;
const report={mode:real?'real-requested':'offline',source_sha256:crypto.createHash('sha256').update(source).digest('hex'),started:new Date().toISOString(),network:[],cookies:[],debugView:'NOT_VERIFIED',preview:'NOT_VERIFIED',cleanup:false,windows10:'NOT_VALIDATED'};
const adminHosts=new Set(['tagmanager.google.com','tagassistant.google.com','analytics.google.com','accounts.google.com','www.gstatic.com','ssl.gstatic.com','fonts.gstatic.com','fonts.googleapis.com','apis.google.com','content-autofill.googleapis.com','www.googletagmanager.com']);
const html=`<!doctype html><meta charset="utf-8"><title>OT synthetic PRIVATE TITLE</title><script src="/assets/js/privacy.js" defer></script><body><h1>OT Validation Lab — sintético</h1><a data-privacy-settings href="#">Privacidade</a><p><a href="${P.HOST}/">Home</a> <a href="${P.HOST}/contato/">Contato</a></p><p><a href="https://wa.me/5519994531042?text=OT_TEST_ONLY">whatsapp</a> <a href="tel:+5519994531042">telefone</a> <a href="mailto:almeidaemileski.adv@gmail.com">email</a> <a href="https://www.google.com/maps/search/?api=1&query=OT_TEST_ONLY">localizacao</a></p><script>addEventListener('DOMContentLoaded',()=>document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.href.startsWith('${P.HOST}'))e.preventDefault()}));</script>`;
function record(x){report.network.push({time:new Date().toISOString(),...x})}
function stop(reason){halted=true;phase='BLOCKED';record({action:'HALT',reason});console.log('BLOQUEADO: '+reason+' — não há retentativa automática. Use sair.');}
async function consent(page){return page.evaluate(()=>{try{const k='ot.almeida-mileski.privacy.v2',v=JSON.parse(localStorage.getItem(k));return location.origin==='https://www.almeidaemileski.adv.br'&&!location.search&&!location.hash&&v?.analytics===true&&v.mode==='analytics'&&v.marketing===false&&sessionStorage.getItem(k+'.session')===String(v.savedAt)&&window['ga-disable-G-RKGZ6JWTPB']===false}catch{return false}}).catch(()=>false)}
async function cleanup(){if(finished)return;finished=true;phase='BLOCKED';try{if(ctx&&!closed){await ctx.clearCookies();await ctx.close();closed=true}}catch{report.closeError=true}if(dir){try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:300});report.cleanup=!fs.existsSync(dir)}catch{report.cleanup=false;console.error('Perfil temporário não removido. Feche Edge e exclua: '+dir)}}report.eventCounts=Object.fromEntries(['page_view','ot_contact_intent'].map(en=>[en,report.network.filter(x=>x.action==='collection-released'&&x.event===en).length]));report.homologation='NOT_AUTOMATICALLY_APPROVED';report.finished=new Date().toISOString();const out=path.join(root,'validation-results');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'session-'+Date.now()+'.json'),JSON.stringify(report,null,2));rl?.close();}
(async()=>{
 const {chromium}=require(process.env.OT_PLAYWRIGHT_PATH||'playwright');dir=fs.mkdtempSync(path.join(os.tmpdir(),'ot-validation-'));
 const options={headless:smoke,serviceWorkers:'block',acceptDownloads:false,args:['--disable-background-networking','--disable-sync','--no-first-run']};
 if(process.env.OT_TEST_CHROMIUM){const c=require(process.env.OT_TEST_CHROMIUM).default;options.executablePath=await c.executablePath();options.args=[...c.args,...options.args]}else if(!process.argv.includes('--chromium'))options.channel='msedge';
 ctx=await chromium.launchPersistentContext(dir,options);ctx.on('close',()=>{closed=true;phase='BLOCKED'});
 const tests=new WeakSet();await ctx.routeWebSocket('**/*',ws=>ws.close());
 await ctx.route('**/*',async route=>{try{
  const req=route.request(),u=new URL(req.url());let page;try{page=req.frame().page()}catch{return route.abort()}
  if(u.origin===P.HOST){tests.add(page);if(req.isNavigationRequest())return route.fulfill({contentType:'text/html',body:html});if(u.pathname==='/assets/js/privacy.js'&&!u.search)return route.fulfill({contentType:'application/javascript',body:source.replace('const MEASUREMENT_ENABLED = false;','const MEASUREMENT_ENABLED = true;')});return route.abort()}
  if(tests.has(page)){
   if(halted||phase!=='ARMED'||!await consent(page)||!P.canonical(page.url())){record({action:'blocked',reason:'gate-or-consent'});return route.abort()}
   if(u.protocol!=='https:'||u.port&&u.port!=='443'){stop('transport');return route.abort()}
   if(u.hostname==='www.googletagmanager.com'&&['/gtm.js','/gtag/js'].includes(u.pathname)&&req.method()==='GET'&&u.searchParams.get('id')===(u.pathname==='/gtm.js'?P.GTM:P.GA)){
    const keys=[...u.searchParams.keys()];if(keys.some(k=>!['id','l','gtm_auth','gtm_preview','gtm_cookies_win','cx','gtm'].includes(k))){stop('unreviewed-loader-query');return route.abort()}
    if(halted||phase!=='ARMED')return route.abort();record({action:'loader-released',kind:u.pathname});return route.continue();
   }
   const checked=P.inspect(req.url(),req.postData()||'');if(!['GET','POST'].includes(req.method())||!checked.ok){stop(checked.reason||'method');return route.abort()}
   if(halted||phase!=='ARMED')return route.abort();for(const e of checked.events)record({action:'collection-released',...e});return route.continue();
  }
  if(real&&!halted&&['AUTH','ARMED'].includes(phase)&&u.protocol==='https:'&&adminHosts.has(u.hostname))return route.continue();
  return route.abort();
 }catch{stop('interception-error');await route.abort().catch(()=>{})}});
 // Install response observer without retaining URL query, headers or raw bodies.
 ctx.on('response',res=>{try{const u=new URL(res.url());if(['www.google-analytics.com','region1.google-analytics.com'].includes(u.hostname)&&u.pathname==='/g/collect')record({action:'collection-response',status:res.status()})}catch{}});
 const page=await ctx.newPage();tests.add(page);await page.goto(P.HOST+'/');
 if(smoke){await page.locator('[data-action=necessary]').click();const q=await ctx.newPage();tests.add(q);await q.goto(P.HOST+'/');await q.evaluate(()=>fetch('https://blocked.invalid/').catch(()=>{}));report.smoke={gate:phase,networkReleased:report.network.filter(x=>x.action.includes('released')).length};return;}
 console.log('OFFLINE. AUTH = habilitar somente login/Preview/DebugView administrativos (modo --real).');
 console.log('abrir = página sintética; armar = exige Preview manual confirmado; cookies = snapshot sem valores; limpar = apagar cookies do SITE; parar = bloquear; sair = encerrar/remover perfil.');
 rl=readline.createInterface({input:process.stdin,output:process.stdout});
 while(!closed){const cmd=(await rl.question('OT> ')).trim();
  if(cmd==='sair')break;
  if(cmd==='AUTH'&&real&&!halted){phase='AUTH';const p=await ctx.newPage();await p.goto('https://tagmanager.google.com/').catch(()=>console.log('Login bloqueado ou indisponível; não contornar.'));console.log('Autentique manualmente e abra Preview SEM sinal na URL; use DebugView manual na mesma sessão.');}
  if(cmd==='abrir'){const p=await ctx.newPage();tests.add(p);await p.goto(P.HOST+'/')}
  if(cmd==='armar'&&real&&phase==='AUTH'&&!halted){const a=await rl.question('Confirma Preview do WORKSPACE GTM-5RB2QGTQ conectado, URL sem query/hash? Digite PREVIEW CONFIRMADO: ');if(a==='PREVIEW CONFIRMADO'){phase='ARMED';report.preview='MANUALLY_CONFIRMED_NOT_AUTOMATICALLY_PROVEN';console.log('Gate aberto somente para página consentida; aceite na página sintética.')}}
  if(cmd==='cookies'){const cookies=(await ctx.cookies(P.HOST)).map(c=>({name:/^_ga(?:_[A-Z0-9]+)?$/.test(c.name)?c.name:'other-cookie',expires:c.expires,secure:c.secure,httpOnly:c.httpOnly,sameSite:c.sameSite,remainingSeconds:c.expires>0?Math.round(c.expires-Date.now()/1000):null}));report.cookies.push({time:new Date().toISOString(),cookies});console.log(JSON.stringify(cookies,null,2))}
  if(cmd==='limpar')await ctx.clearCookies({domain:/^(\.)?(www\.)?almeidaemileski\.adv\.br$/});
  if(cmd==='debugview'){const a=await rl.question('Confirma correspondência MANUAL de eventos no DebugView? Digite CONFIRMADO ou ENTER: ');if(a==='CONFIRMADO')report.debugView='MANUALLY_CONFIRMED_EVIDENCE_NOT_CAPTURED'}
  if(cmd==='parar')stop('operator');
 }
})().catch(()=>{report.executionError=true;console.error('Sessão não concluída. Verifique instalação/login/política local; sem repetição automática.');process.exitCode=1}).finally(cleanup);
process.once('SIGINT',()=>cleanup().then(()=>process.exit(130)));process.once('SIGTERM',()=>cleanup().then(()=>process.exit(143)));

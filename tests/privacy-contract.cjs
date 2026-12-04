const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('assets/js/privacy.js','utf8');
const factory=source.slice(source.indexOf('function createMeasurement('),source.lastIndexOf('\n})();'));
let count=0;const ok=(condition,label)=>{assert.ok(condition,label);count++};
function fixture({enabled=true,path='/',search='',hash='',referrer='',origin='https://www.almeidaemileski.adv.br',collision=false}={}){
 let consent=false,reloads=0,requests=[];
 const w={location:{origin,pathname:path,search,hash,reload(){reloads++}}};
 const d={referrer,cookie:'',querySelector(){return collision?{}:null},createElement(){return {remove(){this.removed=true}}},head:{appendChild(tag){requests.push(tag)}}};
 const make=vm.runInNewContext('('+factory+')',{URL,Date,Array});const m=make(w,d,enabled,()=>consent);
 return {w,d,m,requests,allow(v){consent=v},get reloads(){return reloads}};
}
for(const path of ['/','/o-escritorio/','/as-advogadas/','/contato/']){
 const f=fixture({path});f.m.sync();ok(f.requests.length===0,'no consent: no loader');
 f.allow(true);f.m.sync();f.m.sync();ok(f.requests.length===1,'one GTM loader');
 const layer=f.w.dataLayer,events=layer.filter(x=>x.event).map(x=>x.event);
 ok(events.join(',')==='gtm.js,ot_measurement_ready,ot_page_view','initialization order');
 ok(layer[0][0]==='consent'&&layer[0][1]==='default'&&layer[0][2].analytics_storage==='denied','default denied before GTM');
 ok(layer[3][2].analytics_storage==='granted'&&layer[3][2].ad_storage==='denied','only analytics granted');
 for(const [href,channel] of [['https://wa.me/5519994531042?text=PRIVATE','whatsapp'],['tel:+5519994531042','telefone'],['mailto:almeidaemileski.adv@gmail.com','email'],['https://www.google.com/maps/search/?api=1&query=PRIVATE','localizacao']]){
  ok(f.m.click(href),'contact accepted');const event=layer.at(-1);
  ok(event.ot_channel===channel&&event.ot_page_location==='https://www.almeidaemileski.adv.br'+path&&event.ot_page_title==='Site institucional'&&event.ot_page_referrer==='','sanitized contact context');
  ok(!JSON.stringify(event).includes('PRIVATE')&&!('href' in event),'no contact payload/URL');
 }
 ok(!f.m.click('mailto:person@example.org?body=PRIVATE'),'unapproved contact rejected');
 f.allow(false);f.m.stop();ok(f.w['ga-disable-G-RKGZ6JWTPB']===true&&f.reloads===1,'revoke disables and reloads');
 ok(!f.m.click('tel:+5519994531042'),'no contact after revoke');
 f.allow(true);f.m.sync();ok(f.requests.length===1,'stopped instance cannot restart');
 const fresh=fixture({path});fresh.allow(true);fresh.m.sync();ok(fresh.requests.length===1,'reauthorization after reload');
}
for(const opts of [{enabled:false},{path:'/areas/direito-de-familia-e-sucessoes/'},{path:'/conteudos/'},{path:'/politica-de-privacidade/'},{path:'/nao-autorizada/'},{search:'?email=PRIVATE'},{search:'?gtm_debug=x'},{search:'?utm_source=test'},{hash:'#PRIVATE'},{referrer:'https://www.almeidaemileski.adv.br/areas/direito-bancario/'},{referrer:'https://www.google.com/?q=PRIVATE'},{referrer:'https://external.example/PRIVATE'},{origin:'http://localhost:4173'},{collision:true}]){
 const f=fixture(opts);f.allow(true);f.m.sync();ok(f.requests.length===0&&!f.m.click('tel:+5519994531042'),'fail closed '+JSON.stringify(opts));
}
for(const referrer of ['https://www.google.com/','https://www.google.com.br/','https://www.bing.com/','https://www.almeidaemileski.adv.br/contato/']){const f=fixture({referrer});f.allow(true);f.m.sync();ok(f.requests.length===1,'allowed referrer');}
{const f=fixture();f.allow(true);f.m.sync();f.w.location.search='?PRIVATE';f.m.sync();ok(f.reloads===1&&f.w['ga-disable-G-RKGZ6JWTPB'],'unsafe URL after startup stops');}
ok(source.includes('const MEASUREMENT_ENABLED = false;'),'public switch remains false');
console.log(JSON.stringify({passed:count,failed:0,kind:'SIMULATED factory / no Google requests'},null,2));

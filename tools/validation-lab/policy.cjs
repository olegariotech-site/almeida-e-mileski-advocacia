'use strict';
const HOST='https://www.almeidaemileski.adv.br', GA='G-RKGZ6JWTPB', GTM='GTM-5RB2QGTQ';
const routes=['/','/o-escritorio/','/as-advogadas/','/contato/'];
const channels=['whatsapp','telefone','email','localizacao'];
function canonical(s){try{const u=new URL(s);return u.origin===HOST&&routes.includes(u.pathname)&&!u.search&&!u.hash}catch{return false}}
function inspect(url,body=''){
 try{
 const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.hash)return {ok:false,reason:'transport'};
 if(!['www.google-analytics.com','region1.google-analytics.com'].includes(u.hostname)||u.pathname!=='/g/collect')return {ok:false,reason:'endpoint'};
 if(body.length>65536)return {ok:false,reason:'size'};
 const query=[...u.searchParams], lines=body?body.split(/\r?\n/):[''];const events=[];
 for(const line of lines){const p=new Map();for(const [k,v] of [...query,...new URLSearchParams(line)]){if(p.has(k))return {ok:false,reason:'duplicate-key'};p.set(k,v)}
 if(p.get('tid')!==GA||!canonical(p.get('dl'))||p.get('dt')!=='Site institucional')return {ok:false,reason:'identity-or-page'};
 if(p.has('dr')&&p.get('dr')!==''&&!canonical(p.get('dr'))&&!['https://www.google.com/','https://www.google.com.br/','https://www.bing.com/'].includes(p.get('dr')))return {ok:false,reason:'referrer'};
 const en=p.get('en');if(!['page_view','ot_contact_intent'].includes(en))return {ok:false,reason:'event'};
 if(en==='ot_contact_intent'&&!channels.includes(p.get('ep.ot_channel')))return {ok:false,reason:'channel'};
 for(const [k,v] of p){
  if(['tid','dl','dt','dr','en'].includes(k))continue;
  if(k==='ep.ot_channel'){if(!channels.includes(v))return {ok:false,reason:'channel'};continue}
  if(['v','cid','sid','sct','seg','_p','_s','_ee','_ss','_fv','_nsi','npa','dma','_dbg','debug_mode','gcs','gcd','tfd','_et','frm','pscdl','sr','ul','uaa','uab','uap','uapv','uaw','are'].includes(k)){
   if(!/^[A-Za-z0-9 ._~x-]{0,100}$/.test(v)||/@|https?:/i.test(v))return {ok:false,reason:'technical-value'};continue;
  }
  if(k==='gtm'&&/^[A-Za-z0-9._-]{1,150}$/.test(v))continue;
  return {ok:false,reason:'unreviewed-parameter'};
 }
 events.push({event:en,channel:p.get('ep.ot_channel')||null,page:p.get('dl'),debug:p.get('_dbg')==='1'||p.get('debug_mode')==='1'});
 }
 return {ok:true,events};
 }catch{return {ok:false,reason:'parse'}}
}
module.exports={HOST,GA,GTM,routes,channels,canonical,inspect};

/* OT Legal V0.7.3 — staged measurement; activation requires separate reviewed release. */
(() => {
  'use strict';
  const MEASUREMENT_ENABLED = false;
  const script = document.currentScript;
  if (!script) return;
  const key = 'ot.almeida-mileski.privacy.v2';
  const version = 2;
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const live = MEASUREMENT_ENABLED && location.origin === 'https://www.almeidaemileski.adv.br';
  let temporary = null;
  // An affirmative choice requires both persistent storage and a session proof.
  // If either storage area becomes inaccessible, measurement fails closed.
  const sessionKey = key + '.session';
  const mode = live ? 'analytics' : 'preview';
  const valid = p => p && p.version === version && p.mode === mode &&
    typeof p.analytics === 'boolean' && (!p.analytics || live) &&
    p.marketing === false && Number.isFinite(p.savedAt) &&
    p.savedAt <= Date.now() && Date.now() - p.savedAt < lifetime;
  const read = () => {
    if (valid(temporary) && !temporary.analytics) return temporary;
    try {
      const raw=localStorage.getItem(key);
      if(raw===null)return null;
      let value;
      try { value=JSON.parse(raw); } catch (_) {}
      if(!valid(value)){localStorage.removeItem(key);return null;}
      if(!value.analytics)return value;
      const proof=String(value.savedAt);
      if(sessionStorage.getItem(sessionKey)!==proof)return null;
      // Confirm both stores remain writable, without extending consent validity.
      localStorage.setItem(key,raw);
      sessionStorage.setItem(sessionKey,proof);
      return value;
    } catch (_) { return null; }
  };
  const save = analytics => {
    const value={version,mode,analytics,marketing:false,savedAt:Date.now()};
    temporary=null;
    if(!analytics){
      temporary=value;
      try { sessionStorage.removeItem(sessionKey); } catch (_) {}
      try { localStorage.setItem(key,JSON.stringify(value)); } catch (_) {
        try { localStorage.removeItem(key); } catch (_) {}
      }
      return true;
    }
    if(!live)return false;
    try {
      localStorage.setItem(key,JSON.stringify(value));
      sessionStorage.setItem(sessionKey,String(value.savedAt));
      if(read()?.analytics===true)return true;
    } catch (_) {}
    save(false);
    return false;
  };
  const clear = () => {
    temporary={version,mode,analytics:false,marketing:false,savedAt:Date.now()};
    try { sessionStorage.removeItem(sessionKey); } catch (_) {}
    try { localStorage.removeItem(key); localStorage.removeItem('ot.almeida-mileski.privacy.v1'); } catch (_) {}
  };
  const measurement = createMeasurement(window,document,MEASUREMENT_ENABLED,()=>read()?.analytics===true);
  const panel = document.createElement('section');
  panel.className = 'ot-privacy-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby','ot-privacy-title');
  panel.innerHTML = '<h2 id="ot-privacy-title" tabindex="-1">Sua privacidade importa.</h2>' +
    (live ? '<p>Com sua autorização, usamos o Google Analytics para medir visitas a páginas institucionais gerais e cliques nos canais de contato. Você pode recusar ou revogar a qualquer momento. Não usamos publicidade personalizada.</p>' : '<p>Esta prévia não utiliza cookies de análise ou publicidade. Podemos guardar apenas a sua preferência de privacidade neste navegador.</p>') +
    '<div id="ot-privacy-details" hidden><dl><div><dt>Necessários</dt><dd>Preferência local de privacidade, por até 180 dias. A futura autorização de análise também será limitada à sessão do navegador.</dd></div><div><dt>Analíticos</dt><dd>' +
    (live ? 'Opcionais. GA4, com cookies configurados para 3 meses a partir da primeira visita. Não medimos páginas de áreas jurídicas ou URLs com parâmetros não homologados.' : 'Preparados para revisão, ainda desativados.') +
    '</dd></div><div><dt>Publicidade</dt><dd>Desativada.</dd></div></dl><button type="button" data-action="reset">Apagar preferência salva</button></div>' +
    '<div class="ot-privacy-actions"><button type="button" data-action="necessary">Somente necessários</button>' +
    (live ? '<button type="button" data-action="accept">Aceitar análise</button>' : '') +
    '<button type="button" data-action="details" aria-expanded="false" aria-controls="ot-privacy-details">Preferências</button><button type="button" data-action="close">Fechar</button></div>' +
    '<p class="ot-privacy-links"><a data-policy="cookies">Política de Cookies</a> · <a data-policy="privacy">Política de Privacidade</a></p>';
  panel.querySelector('[data-policy="cookies"]').href = new URL('../../politica-de-cookies/',script.src).href;
  panel.querySelector('[data-policy="privacy"]').href = new URL('../../politica-de-privacidade/',script.src).href;
  const title = panel.querySelector('h2');
  const details = panel.querySelector('#ot-privacy-details');
  const detailsButton = panel.querySelector('[data-action="details"]');
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  document.body.append(panel,status);
  let trigger = null;
  const setDetails = open => { details.hidden = !open; detailsButton.setAttribute('aria-expanded',String(open)); };
  const open = (expanded,focus,from) => {
    trigger = from || null; setDetails(expanded); panel.hidden = false;
    document.body.classList.add('ot-privacy-open'); if (focus) title.focus();
  };
  const close = () => {
    panel.hidden = true; document.body.classList.remove('ot-privacy-open');
    if (trigger && trigger.isConnected) trigger.focus(); trigger = null;
  };
  panel.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    switch (button.dataset.action) {
      case 'necessary': save(false); measurement.stop(); close(); status.textContent = 'Preferência registrada. Recursos opcionais desativados.'; break;
      case 'accept':
        if (!live) break;
        if (!save(true)) { measurement.stop(); status.textContent = 'Não foi possível registrar a escolha. A análise permanece desativada.'; break; }
        close(); measurement.sync(); status.textContent = 'Preferência de análise registrada. Publicidade desativada.'; break;
      case 'details': setDetails(details.hidden); break;
      case 'reset': clear(); measurement.stop(); status.textContent = 'Preferência revogada. Recursos opcionais desativados nesta sessão.'; break;
      case 'close': close(); break;
    }
  });
  panel.addEventListener('keydown',e => { if (e.key === 'Escape') close(); });
  document.querySelectorAll('[data-privacy-settings]').forEach(link => {
    link.addEventListener('click',e => { e.preventDefault(); open(true,true,link); });
  });
  document.addEventListener('click',e=>{
    if(!e.isTrusted||e.button!==0||e.defaultPrevented)return;
    const link=e.target.closest?.('a[href]');
    if(link)measurement.click(link.getAttribute('href'));
  });
  const sync = () => {
    const choice=read(); measurement.sync();
    if(!choice&&panel.hidden)open(false,false,null);
  };
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null)return;
    temporary=null;
    if(read())close();
    sync();
  });
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',()=>{if(live)measurement.sync();});
  document.addEventListener('visibilitychange',()=>{if(live&&!document.hidden)sync();});
  if(live)window.setInterval(()=>measurement.sync(),30000);
  if(!read())open(false,false,null);
  measurement.sync();
  function createMeasurement(w,d,enabled,hasConsent){
  'use strict';
  const host='https://www.almeidaemileski.adv.br';
  const ga='G-RKGZ6JWTPB',gtm='GTM-5RB2QGTQ',disable='ga-disable-'+ga;
  const routes=['/','/o-escritorio/','/as-advogadas/','/contato/'];
  const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  const granted={...denied,analytics_storage:'granted'};
  const safe=()=>enabled&&w.location.origin===host&&routes.includes(w.location.pathname)&&!w.location.search&&!w.location.hash&&(!d.referrer||routes.some(p=>d.referrer===host+p)||['https://www.google.com/','https://www.google.com.br/','https://www.bing.com/'].includes(d.referrer));
  const available=enabled&&w.location.origin===host;
  let started=false,stopped=false,layer=null,tag=null;
  function command(){layer.push(arguments);}
  const clearCookies=()=>{
    if(!available)return;
    let cookies; try { cookies=d.cookie.split(';'); } catch (_) { return; }
    for(const item of cookies){
      const name=item.trim().split('=')[0];
      if(!/^_ga(?:_[A-Z0-9]+)?$/.test(name)&&name!=='_gid'&&name!=='_gat')continue;
      for(const domain of ['', '; Domain=almeidaemileski.adv.br','; Domain=www.almeidaemileski.adv.br']){
        try { d.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+domain; } catch (_) {}
      }
    }
  };
  const pageContext=()=>({ot_page_location:host+w.location.pathname,ot_page_title:'Site institucional',ot_page_referrer:d.referrer||''});
  const start=()=>{
    if(started||stopped||!safe()||!hasConsent())return false;
    if(d.querySelector('script[src*="googletagmanager.com"],script[src*="google-analytics.com"]')||(w.dataLayer!==undefined&&(!Array.isArray(w.dataLayer)||w.dataLayer.length)))return false;
    w[disable]=true;
    layer=w.dataLayer=w.dataLayer||[];
    command('consent','default',{...denied});
    command('set','ads_data_redaction',true);
    command('set','url_passthrough',false);
    command('consent','update',{...granted});
    w[disable]=false;
    started=true;
    layer.push({'gtm.start':Date.now(),event:'gtm.js'});
    tag=d.createElement('script');
    tag.async=true;
    tag.referrerPolicy='no-referrer';
    tag.src='https://www.googletagmanager.com/gtm.js?id='+gtm;
    tag.onerror=()=>{w[disable]=true;stopped=true;};
    d.head.appendChild(tag);
    layer.push({event:'ot_measurement_ready',...pageContext()});
    layer.push({event:'ot_page_view',...pageContext()});
    return true;
  };
  const channel=href=>{
    if(/^https:\/\/wa\.me\/5519994531042(?:\?|$)/.test(href))return 'whatsapp';
    if(href==='tel:+5519994531042')return 'telefone';
    if(href==='mailto:almeidaemileski.adv@gmail.com')return 'email';
    if(/^https:\/\/www\.google\.com\/maps\/search\/\?/.test(href))return 'localizacao';
    return null;
  };
  const click=(href)=>{
    if(!started||stopped||!hasConsent()||!safe())return false;
    const value=channel(href);
    if(!value)return false;
    layer.push({event:'ot_contact_intent',ot_channel:value,...pageContext()});
    return true;
  };
  const stop=()=>{
    if(!available)return;
    w[disable]=true;
    clearCookies();
    if(!started||stopped)return;
    stopped=true;
    command('consent','update',{...denied});
    if(tag)tag.remove();
    w.location.reload();
  };
  const sync=()=>{
    if(!available)return;
    if(!hasConsent()){stop();return;}
    if(started&&!safe()){stop();return;}
    start();
  };
  return {available,start,stop,sync,click};
}
})();

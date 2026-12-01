/* OT Privacy First 1.0 — no optional integrations installed. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script) return;
  const key = 'ot.almeida-mileski.privacy.v1';
  const version = 1;
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  let temporary = null;
  const valid = p => p && p.version === version && p.analytics === false &&
    p.marketing === false && Number.isFinite(p.savedAt) &&
    p.savedAt <= Date.now() && Date.now() - p.savedAt < lifetime;
  const read = () => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try {
          const value = JSON.parse(raw);
          if (valid(value)) return value;
        } catch (_) {}
        localStorage.removeItem(key);
      }
    } catch (_) {}
    return valid(temporary) ? temporary : null;
  };
  const save = () => {
    temporary = {version, analytics:false, marketing:false, savedAt:Date.now()};
    try { localStorage.setItem(key, JSON.stringify(temporary)); } catch (_) {}
  };
  const clear = () => {
    temporary = null;
    try { localStorage.removeItem(key); } catch (_) {}
  };
  const panel = document.createElement('section');
  panel.className = 'ot-privacy-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby','ot-privacy-title');
  panel.innerHTML = '<h2 id="ot-privacy-title" tabindex="-1">Sua privacidade importa.</h2>' +
    '<p>Esta prévia não utiliza cookies de análise ou publicidade. Podemos guardar apenas a sua preferência de privacidade neste navegador.</p>' +
    '<div id="ot-privacy-details" hidden><dl><div><dt>Necessários</dt><dd>Preferência local de privacidade, por até 180 dias.</dd></div><div><dt>Analíticos</dt><dd>Não instalados nesta versão.</dd></div><div><dt>Publicidade</dt><dd>Não instalados nesta versão.</dd></div></dl><p>Qualquer futura ativação de recursos opcionais exigirá uma nova escolha informada.</p><button type="button" data-action="reset">Apagar preferência salva</button></div>' +
    '<div class="ot-privacy-actions"><button type="button" data-action="necessary">Somente necessários</button><button type="button" data-action="details" aria-expanded="false" aria-controls="ot-privacy-details">Preferências</button><button type="button" data-action="close">Fechar</button></div>' +
    '<p class="ot-privacy-links"><a data-policy="cookies">Política de Cookies</a> · <a data-policy="privacy">Política de Privacidade</a></p>';
  panel.querySelector('[data-policy="cookies"]').href = new URL('../../politica-de-cookies/',script.src).href;
  panel.querySelector('[data-policy="privacy"]').href = new URL('../../politica-de-privacidade/',script.src).href;
  const title = panel.querySelector('h2');
  const details = panel.querySelector('#ot-privacy-details');
  const detailsButton = panel.querySelector('[data-action="details"]');
  const closeButton = panel.querySelector('[data-action="close"]');
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  document.body.append(panel,status);
  let trigger = null;
  const setDetails = open => {
    details.hidden = !open;
    detailsButton.setAttribute('aria-expanded',String(open));
  };
  const open = (expanded,focus,from) => {
    trigger = from || null;
    setDetails(expanded);
    panel.hidden = false;
    document.body.classList.add('ot-privacy-open');
    if (focus) title.focus();
  };
  const close = () => {
    panel.hidden = true;
    document.body.classList.remove('ot-privacy-open');
    if (trigger && trigger.isConnected) trigger.focus();
    trigger = null;
  };
  panel.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    switch (button.dataset.action) {
      case 'necessary': save(); close(); status.textContent = 'Preferência registrada para esta navegação. Recursos opcionais permanecem desativados.'; break;
      case 'details': setDetails(details.hidden); break;
      case 'reset': clear(); status.textContent = 'Preferência apagada. Nenhum recurso opcional foi ativado.'; break;
      case 'close': close(); break;
    }
  });
  panel.addEventListener('keydown',e => { if (e.key === 'Escape') close(); });
  document.querySelectorAll('[data-privacy-settings]').forEach(link => {
    link.addEventListener('click', e => { e.preventDefault(); open(true,true,link); });
  });
  window.addEventListener('storage',e => {
    if (e.key !== key && e.key !== null) return;
    temporary = null;
    if (read()) close();
  });
  if (!read()) open(false,false,null);
})();

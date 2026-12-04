# V0.10 — registro inicial (superado pela conferência final)

**Atualização:** os ajustes pendentes descritos neste registro foram conferidos no export final. A proposta JSON foi desativada como proposta de importação. Cookies preservados: 7.884.000 segundos no ogt_cookie_settings, sem renovação. Configurações administrativas GA4 foram confirmadas pela direção, não reabertas nesta missão. Consulte `final-procedure.md` e `final-compatibility.json` para o parecer vigente. O texto abaixo registra o diagnóstico anterior, não novas pendências estruturais.

Base main: `7402c435199ab99bfde59661e2e3343b295e5ea2`.
GA4 `G-RKGZ6JWTPB`; GTM `GTM-5RB2QGTQ`.

## Diagnóstico e correção mínima

IDs, eventos e variáveis do backup são compatíveis com o contrato do código. Não foi repetida a auditoria estrutural 19/19 / 15/15 informada pela direção.

O código mantém `MEASUREMENT_ENABLED = false`. O início depende de consentimento afirmativo, prova na sessão e armazenamento acessível. A sequência é consent default negado, opções de publicidade restritas, analytics granted, gtm.js, ot_measurement_ready e ot_page_view. O carregador é único. Revogação desabilita GA, tenta limpar cookies, envia consent denied e recarrega; reautorização ocorre em nova instância após reload.

Correção do código: repetir o contexto sanitizado em cada evento de página/contato, sem depender só dos valores anteriores da dataLayer. Não há título DOM, href, telefone, e-mail, texto do WhatsApp ou busca de localização nos payloads.

**Pendência bloqueante no contêiner exportado:** a tag principal não define page_location, page_title ou page_referrer; o contato só define ot_channel. Isso não garante neutralização dos parâmetros automáticos do GA4 na inicialização/contato. A duração de três meses prometida no aviso também não está explícita no backup. A proposta `gtm-parameter-proposal.json` define os três parâmetros sanitizados nas três tags, cookie_expires=7884000, cookie_update=false e publicidade/sinais desabilitados na configuração. É proposta para revisão, NÃO é um JSON de importação; nenhuma configuração Google foi alterada.

Não afirmar que os parâmetros automáticos estão neutralizados em rede até validar o comportamento real das tags e da propriedade. Enhanced Measurement e demais configurações remotas do fluxo não são demonstradas pelo export GTM; precisam ser conferidas, especialmente page_view por histórico, cliques de saída, pesquisa, formulários, user-provided data, sinais Google e publicidade. Não há garantia de anonimato: mesmo uma ativação consentida pode transmitir identificadores de cookies e metadados de rede ao Google.

## Evidências reproduzíveis

- `node tests/privacy-contract.cjs`: 108/108 verificações simuladas do motor real extraído de privacy.js; sem Google. Inclui quatro rotas, quatro canais, bloqueio de URLs/referrers sensíveis, consentimento, duplicidade, revogação e reautorização após reload.
- `node tests/privacy-browser.cjs`: interface real de privacy.js em Chromium sobre HTML sintético. Flag true apenas em memória do teste; origem autorizada virtual interceptada. Todas as requisições são interceptadas; GTM recebe um stub vazio e nenhuma coleta real ocorre. Exercita modo público desligado, recusa, aceitação, contato, revogação e reautorização. Caminhos de Playwright/Chromium são configuráveis por OT_PLAYWRIGHT_PATH / OT_CHROMIUM_PATH; defaults são os instalados nesta sessão.
- Não houve Tag Assistant, DebugView ou transmissão real aos serviços Google nesta missão. Os testes NÃO homologam a execução interna das tags GTM/GA4.

## Lista autorizada preservada

Somente `/`, `/o-escritorio/`, `/as-advogadas/`, `/contato/`, na origem HTTPS oficial. Qualquer query ou hash bloqueia a medição (inclusive gtm_debug, utm e parâmetros de depuração). Referrers são limitados às quatro URLs institucionais exatas e às raízes Google/Google Brasil/Bing. Páginas de áreas jurídicas e demais rotas continuam bloqueadas. Não se flexibilizou qualquer regra.

## Próximo teste controlado — depende de autorização

1. Revisão independente desta PR e da proposta de parâmetros GTM; conferir configurações remotas do GA4. Reexportar e registrar versão exata do workspace ajustado antes de qualquer publicação.
2. Autorizar separadamente uma sessão de homologação com tráfego sintético real ao Google. Servir o código de teste apenas no navegador isolado por interceptação da origem oficial; manter a flag pública false. O stub do GTM só pode ser removido nessa sessão explicitamente autorizada. Nenhum DNS precisa mudar.
3. Conectar Tag Assistant ao workspace de teste. Se ele acrescentar query/hash, o bloqueio é resultado esperado: não remover a proteção. Uma sessão de preview sem parâmetros na URL precisa ser demonstrada; caso contrário, interromper e usar DebugView com debug_mode limitado ao ambiente/sessão de teste previamente aprovado. Não persistir debug_mode nas tags de produção.
4. Capturar requisições reais: GTM e g/collect; verificar tid, en, dl, dt, dr e todos os parâmetros adicionais. Garantir uma única page_view por inicialização consentida e um único contato por clique; quatro canais. Usar apenas dados sintéticos. Conferir referrer HTTP e parâmetros automáticos, sem assumir que o mapeamento de eventos basta.
5. Repetir aceitação, recusa, revogação/reload e reautorização; páginas sensíveis, query/hash e armazenamento indisponível devem ficar sem coleta. Verificar comportamento de requests em voo no momento da revogação. Confirmar no DebugView e comparar com a rede. Não confundir evento no dataLayer com recepção no GA4.

## Publicação, ativação e rollback

Após GO independente e autorização da direção: pode-se integrar primeiro o código com flag false; não ativa coleta. A publicação do contêiner corrigido exige autorização própria, registro da versão ativa anterior e backup. A ativação pública requer uma alteração posterior e expressamente autorizada da flag, após testes reais aprovados e revisão de privacidade. Publicar GTM isoladamente não constitui autorização de coleta pública.

Rollback: manter main/base e versão GTM anterior. Se houver coleta indevida, desativar a flag por release/revert e reverter o contêiner; confirmar ausência de novas requisições e limpar/revogar o consentimento no teste. Reverter tags não apaga dados já recebidos pelo Google nem impede retroativamente requests em voo. Nada foi integrado ou publicado nesta missão.

**Parecer: GO para revisão e preparação da homologação controlada; NO-GO para ativação pública.** Bloqueios: ajustes GTM ainda não aplicados/homologados, configuração remota GA4 não conferida e ausência de prova real de rede/DebugView.

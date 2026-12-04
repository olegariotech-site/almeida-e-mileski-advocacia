# V0.10 — conferência integrada final e autorização da sessão real

Base main: 7402c435199ab99bfde59661e2e3343b295e5ea2. Código funcional conferido: f89004200fa55f95c6156e8daacc09d1875cfb0d. Esta atualização modifica somente documentação/evidências; não altera privacy.js nem repete testes aprovados.

## Executado agora

Conferência incremental dos oito ajustes do export FINAL contra os contratos da PR: 8/8 compatíveis. Parâmetros de página das três tags, ot_channel, consentimento obrigatório, send_page_view=false, sinais/publicidade, cookies, eventos automáticos e dados fornecidos pelo usuário conferidos. Evidência: final-compatibility.json, com SHA-256 do anexo. Não houve nova auditoria estrutural 19/19 nem reexecução dos 108 + 10 testes anteriores.

Cookies preservados exatamente no ogt_cookie_settings: gaCookieExpiration=7884000 e gaCookieUpdate=false. A proposta anterior de 7776000 segundos foi documentalmente corrigida e marcada como superada; não deve ser importada. Nenhuma alteração administrativa foi executada. As configurações administrativas GA4 descritas pela direção são evidências fornecidas pela direção, não verificações de navegador desta etapa.

O export também contém ogt_dtc com preventAnalytics=true e preventAllConsent=true. Não inferimos desses campos internos, isoladamente, o comportamento final de coleta: sua interação com consentimento precisa ser observada na sessão real. Se impedirem eventos mesmo após consentimento, parar e apresentar o resultado; não modificar as configurações aprovadas para contornar o bloqueio.

## Ambiente preparado versus sessão ainda não aberta

O harness isolado já versionado em tests/privacy-browser.cjs intercepta a origem oficial e substitui GTM por um stub; seu resultado anterior continua válido. Serve de controle negativo/offline. A sessão real NÃO foi iniciada, não há cookie de preview instalado e nenhuma conexão Tag Assistant/DebugView foi aberta nesta etapa. A montagem de uma sessão Google autenticada isolada e a associação ao workspace correto são pré-condições de execução, não fatos já homologados.

O Google documenta Preview do workspace sem publicação e a opção de desmarcar Include debug signal in the URL: https://support.google.com/tagmanager/answer/6107056?hl=en . Possibilidade documental confirmada; conexão efetiva ainda não demonstrada.

## Procedimento exato submetido à autorização

1. Abrir uma sessão temporária isolada, sem cookies/histórico de navegação de clientes. A direção autentica a conta autorizada para Preview do workspace GTM-5RB2QGTQ e para DebugView da propriedade G-RKGZ6JWTPB. Não criar contas, contêineres ou versões publicadas. Se a ferramenta não conseguir controlar a sessão isolada, parar e solicitar a preparação manual dessa sessão; não reutilizar silenciosamente uma sessão pessoal.
2. Carregar a página sintética do harness na origem virtual https://www.almeidaemileski.adv.br/ por interceptação local do navegador. Servir privacy.js do HEAD funcional somente nessa sessão, com true apenas na cópia em memória. Manter o arquivo público e a PR com false. Instrumentar bloqueio de navegação dos quatro links após o observador de medição, para não abrir WhatsApp, telefone, e-mail ou Maps. Não alterar DNS, hospedagem, domínio ou código público.
3. Antes de qualquer conexão, ligar captura de rede/cookies e política de bloqueio total. Ativar Preview no workspace não publicado; desmarcar Include debug signal in the URL. Tag Assistant e DebugView são exceções de abas simultâneas, somente enquanto necessários. Verificar que a URL da página sintética continua sem query/hash. Se o preview exigir esses componentes, parar; o bloqueio deve continuar funcionando. Não inventar parâmetros gtm_auth/gtm_preview nem usar script de versão pública como substituto do workspace.
4. Após a autorização específica abaixo, permitir exclusivamente os serviços Google necessários ao Preview, ao carregador GTM/GA4 e à coleta da propriedade indicada. Verificar a ligação do draft no Tag Assistant antes de aceitar analytics. Antes da aceitação e na recusa, exigir zero carregamentos GTM/GA4 originados pela página e zero requisições de coleta. O tráfego administrativo do próprio Tag Assistant/GA4 deve ser separado do tráfego da página de teste.
5. Aceitar no painel real de privacidade da página sintética. Confirmar, no Preview, consent default denied antes de granted, inicialização única e uma page_view. Acionar uma vez cada canal válido (whatsapp, telefone, email, localizacao), com dados de teste, sem navegar ao destino. Comparar cada interação com evento único no Preview, request/batch GA4 e DebugView. Não assumir correspondência 1 request = 1 evento, pois GA4 pode agrupar eventos.
6. Inspecionar URL, query, corpo e headers de todas as requisições da página: tid, en, dl, dt, dr, ep.ot_channel, identificadores e parâmetros adicionais automáticos. Não basta conferir a dataLayer. Esperado: localização canônica da rota autorizada, título Site institucional, referrer vazio/aprovado; nunca conteúdo jurídico, título DOM sintético sensível, href ou texto de contato. Metadados técnicos inevitáveis de conexão e identificadores sintéticos de teste também serão recebidos pelo Google e estão incluídos no pedido de autorização; não alegar anonimato total.
7. Confirmar criação/expiração dos cookies em aproximadamente 7884000 segundos na aceitação. Repetir navegação/reload sem renovar esse vencimento. Revogar, verificar ga-disable, consent denied, remoção de cookies acessíveis e reload, e ausência de nova coleta após concluir a revogação. Identificar separadamente requests em voo, que não podem ser desfeitos. Reautorizar e comprovar nova inicialização única. Conferir perda/bloqueio de armazenamento e ausência de prova de sessão.
8. Testar rotas não autorizadas, rota jurídica, query, hash e referrer não autorizado com valores sintéticos. Cada caso exige zero coleta. Não remover a allowlist. Se aparecer qualquer payload proibido, bloquear imediatamente o tráfego externo da sessão e interromper o caso; não insistir nem mudar regras administrativas.
9. Encerrar Preview, fechar a sessão temporária e descartar armazenamento/cookies locais de teste. Registrar somente evidências sanitizadas e IDs de versões/HEAD, sem credenciais/cookies de sessão. Não apagar dados GA4 ou alterar filtros administrativos sem autorização própria.

DebugView: primeiro verificar se a sessão Preview é reconhecida como dispositivo de depuração. Se não houver debug_mode efetivo, NÃO adicioná-lo à URL ou ao workspace aprovado. Parar essa correlação e propor autorização adicional para instrumentação estritamente transitória, mantendo o restante inalterado. Inspeção de rede sozinha não será declarada aprovação do DebugView.

## Autorização necessária — ainda não concedida

Autorizar uma única sessão isolada com dados exclusivamente sintéticos, usando o workspace GTM ainda não publicado e a propriedade GA4 G-RKGZ6JWTPB, permitindo tráfego real aos serviços Google necessários e armazenamento de cookies de teste. Isso NÃO autoriza merge, publicação GTM, ativação pública, publicidade, alteração administrativa ou confirmação da declaração de responsabilidade. Esta declaração permanece para validação pelo escritório.

## Parecer e sequência definitiva

GO de compatibilidade documental/código e preparação da sessão. NO-GO para declarar homologação real ou ativar produção até aprovação dos testes de rede/cookies/DebugView e validação de responsabilidade pelo escritório. Os testes anteriores são simulados; a sessão real está apenas preparada, não executada.

Sequência futura, com autorizações próprias: (1) sessão real isolada em Preview, sem publicar GTM; (2) revisão independente dos resultados; (3) merge/publicação do código com flag false, caso autorizado; (4) publicar somente a versão GTM exata homologada, preservando a versão ativa anterior; (5) ativação pública em release separado, após autorização explícita. Reconfirmar hashes/versão e ausência de deriva antes de cada gate.

Rollback: interromper tráfego do teste e sair do Preview; produção não precisa de rollback porque não foi alterada. Após eventual ativação futura, desativar a flag/reverter código para base conhecida e restaurar a versão GTM anterior; confirmar ausência de novos requests. Reversão não exclui dados já recebidos nem desfaz requests em voo. Nenhum desses passos de publicação ou ativação está autorizado agora.

# OT Validation Lab — executor local experimental

## Viabilidade

O harness privacy-browser.cjs foi reutilizado no padrão de origem virtual, interceptação antes do envio e cópia local de privacy.js. O novo executor adiciona perfil temporário persistente, etapas administrativas manuais, gate de rede, cookies e relatório sanitizado. Nenhuma alteração em privacy.js, GTM ou configurações administrativas.

Código funcional permitido: SHA-256 `a64969535ff5be71d15107767da058069892e3bc0e68f2389cf317bb68783208`, da PR #17. Fonte diferente impede início. A flag true existe apenas na cópia servida ao navegador; o arquivo versionado permanece false. Rotas, query/hash, consentimento e referrers continuam protegidos pelo código existente.

**Windows 10 não está homologado.** A documentação atual do Playwright lista Windows 11+. Este executor usa APIs portáveis de Node e permite tentativa experimental com Edge instalado; isso não garante suporte ao SO, login Google ou políticas empresariais. Não instalar versões antigas para contornar restrições. Preferir Windows 11 para ambiente suportado. O Node/Edge instalados precisam funcionar no sistema; não houve teste físico em Windows.

## Instalação e comando Windows

Requisitos: Node.js 22 LTS x64 com npm, Edge instalado, cópia desta branch extraída do ZIP do GitHub ou clone. Nenhuma chave API. Não precisa Python ou extensão ChatGPT. Não usar perfil pessoal do Edge.

No Prompt de Comando, a partir da raiz do repositório:

```bat
tools\validation-lab\Start-OTLab.cmd
```

Na primeira vez instala somente Playwright 1.58.2 no diretório da ferramenta, sem scripts npm. O navegador padrão é o Edge existente. O comando acima abre modo OFFLINE, bloqueia toda rede externa e NÃO executa homologação real. Use `sair` no terminal para encerrar. Para opção Chromium, instalação prévia: `cd tools\validation-lab` e `npx --no-install playwright install chromium`; depois `node run.cjs --chromium`. Download de browser ocorre apenas na instalação, não nesta entrega.

PowerShell alternativo: `powershell -NoProfile -File .\tools\validation-lab\Start-OTLab.ps1 -AllowUnsupportedWindows10`. Em SO suportado, omitir a última opção. Se política de scripts bloquear, não alterá-la: usar o launcher .cmd. O script PowerShell não foi executado neste Linux.

## Sessão real futura — não executada nesta etapa

Somente no escopo autorizado: `tools\validation-lab\Start-OTLab.cmd --real`. Esse argumento sozinho NÃO libera rede. Há duas confirmações no terminal:

1. `AUTH`: liberar somente a navegação administrativa para autenticação MANUAL e abertura de Preview/DebugView. Não salvar senhas. Se o login for recusado, interromper, sem contornar.
2. No GTM, abrir Preview SEM o sinal de depuração na URL. A conexão ainda pode estar pendente. Não publicar.
3. `conectar`: abre uma página sintética nova e entra em CONNECT. Aceitar analytics nessa página permite somente os carregadores GTM/GA4 revisados. Qualquer coleta é bloqueada; não é necessário confirmar Preview antes de carregar GTM. Requisições desconhecidas continuam travando o gate. Bootstrap/handshake real do Tag Assistant não foi testado e pode exigir revisão pontual de endpoints; não ampliar permissões automaticamente.
4. Confirmar visualmente a conexão do workspace no Tag Assistant. `armar` exige digitar `PREVIEW CONFIRMADO`; fecha TODAS as páginas sintéticas da conexão, abre outra página e entra em ARMED. Aceitar novamente nessa nova aba para iniciar coleta consentida. Não reaproveitar eventos da conexão, não recarregar páginas antigas nem reproduzir fila bloqueada. Os cookies administrativos de Preview permanecem no perfil temporário.
5. `cookies`: snapshot de atributos e vencimento, sem valores. `limpar`: apaga cookies do site e não substitui revogação. Usar o painel real de privacidade para revogar antes de limpar. Os quatro canais são BOTÕES SEM HREF; invocam o mesmo measurement.click por uma ponte exclusivamente local. Não são links navegáveis e não abrem aplicativos. Somente a cópia em memória é instrumentada; privacy.js versionado permanece intacto e false.
6. `debugview`: registra confirmação MANUAL, sem alegar prova automática. Ausência de eventos não autoriza alterar debug_mode, flags ou administração.
7. `parar` bloqueia sem retentativa; `sair` encerra, limpa cookies e remove o perfil. Ctrl+C tenta a mesma limpeza. Nenhuma execução --real está autorizada pela revisão pontual.

As páginas administrativas Google compartilham o perfil temporário para o Preview, mas sua rede é separada da página de teste por identidade da página. A fixture não contém hrefs de contato nem protocolos externos; clique principal/teclado usa somente botões, e clique auxiliar não dispara contato. Não usar navegação administrativa para abrir sites/páginas de clientes. O filtro Internal Traffic Teste e as flags preventAnalytics/preventAllConsent são preservados: se impedirem coleta, esse é o resultado a registrar.

## Bloqueio de payloads e limitações

Service Workers e WebSockets bloqueados. Todos os requests de páginas são interceptados antes de continue. Coleta somente HTTPS /g/collect nos dois hosts GA4 listados, tid exato, eventos page_view/ot_contact_intent, dl canônico, dt fixo, dr permitido e canal enumerado. POSTs em lote são validados integralmente antes do envio. Duplicação de chaves, eventos/atributos desconhecidos ou dados livres bloqueiam o lote e travam o gate. Parâmetros técnicos têm formato/tamanho limitados. Um formato legítimo ainda não revisado também será bloqueado: preferir NO-GO a liberar silenciosamente.

Identificadores técnicos sintéticos e metadados inevitáveis de rede continuam existindo. A lista de parâmetros não é uma prova universal de ausência de dados pessoais sob qualquer chave técnica. A inspeção deve ser complementada por revisão humana dos resultados sanitizados, Preview e DebugView. O executor não lê bodies de resposta do Google nem faz export de credenciais, HAR, trace, console bruto, headers ou URLs com tokens. Relatório guarda somente evento/canal/contexto validado, decisão, status HTTP e atributos de cookie sem valores.

Registro collection-released significa request liberado, NÃO evento recebido pelo GA4. Status HTTP não prova processamento. Contagens não identificam automaticamente duplicidades legítimas por nova inicialização; comparar com interações e Preview/DebugView. O executor não aprova a homologação automaticamente.

Interception do Playwright não é firewall do processo/SO: tráfego interno do navegador, componentes externos e requests já em voo não podem ser garantidos/cancelados retroativamente por esse mecanismo. Não usar esta ferramenta como barreira absoluta de exfiltração. Perfis são removidos do filesystem, não apagados forensicamente; SSD, swap, antivírus e queda de energia podem deixar resíduos. Se cleanup=false ou terminal for encerrado à força, remover manualmente somente a pasta temporária indicada, após fechar o Edge. Nenhum perfil pessoal é reutilizado ou apagado. Login administrativo necessariamente transmite credenciais ao Google, mas não ao relatório.

## Evidências desta entrega e próximos passos

18 testes NOVOS da política de payload + smoke Chromium Linux offline: gate BLOCKED, zero requests externos liberados, perfil removido. Os 118 testes anteriores NÃO foram repetidos. Windows 10/Edge, autenticação manual, Preview, expiração real de cookies, comportamento do GTM e DebugView permanecem NÃO TESTADOS.

Saída: validation-results/session-*.json. Não versionar relatórios de sessões reais sem revisão. O relatório não contém senhas, valores de cookies ou tokens; ainda assim deve ser revisado antes de compartilhar.

GO para avaliação local OFFLINE; compatibilidade Windows 10 experimental. NO-GO para afirmar homologação real, publicar GTM/ativar medição. Para OT Validation Lab reutilizável, extrair futuramente políticas por cliente depois desta prova local; não há framework, servidor ou banco novo nesta entrega.

Fontes técnicas: https://playwright.dev/docs/network ; https://playwright.dev/docs/api/class-browsertype ; https://playwright.dev/docs/browsers ; https://playwright.dev/docs/intro .

## Revisão pontual do HEAD 181c942 — três pontos

Fluxo separado: BLOCKED → AUTH → CONNECT (carregadores consentidos; coleta bloqueada) → ARMED (Preview manual confirmado, páginas sintéticas anteriores encerradas, nova aceitação). O passo de conexão não garante ausência de telemetria inerente ao carregador; por isso só existe em --real, nunca foi executado nesta revisão.

Na página sintética não há mais route.continue para rede: o destino original já validado usa route.fetch(maxRedirects:0,maxRetries:0). Qualquer status 3xx, Location ou Refresh é descartado antes de fulfill e trava a sessão; não se segue sequer um redirecionamento a outro host aprovado. Respostas normais só são entregues se o gate continuar aberto. O request original permitido já foi transmitido quando a resposta chega; não há cancelamento retroativo. Service Workers/WebSockets continuam bloqueados.

route.continue continua reservado às páginas administrativas Google, fora da barreira da página sintética; não se declara controle de redirecionamentos dessas páginas nem firewall global. Uma página marcada como sintética não perde sua classificação ao navegar. Navegações externas HTTP(S) nessa página também são rejeitadas. O bloqueio de protocolos externos NÃO depende de route (tel/mailto podem nem gerar request HTTP): os quatro contatos são botões sem destino navegável. A ponte chama diretamente o motor de medição com valores sintéticos já conhecidos, de modo que este teste não valida o listener de links real de produção (coberto separadamente antes). Não executar destinos digitados manualmente no navegador.

31 verificações NOVAS: estados de carregamento/coleta, respostas 301/302/303/307/308 contra servidor loopback com zero hits no destino, resposta normal, quatro botões por clique principal/auxiliar/Enter, zero navegação/popup/requisição de contato. Testes Google e SO Windows não executados. Os 136 resultados anteriores são preservados sem reexecução. Evidência: review-evidence.json. A primeira execução desta suíte nova revelou corrida entre navegação abortada e página de erro do Chromium no harness; cada cenário de redirect agora usa página descartável própria. Nenhuma falha de bloqueio/contato foi encontrada.

Instrução definitiva Windows 10: instalar Node 22 x64 + Edge, baixar/extrair a branch da PR #17, abrir Prompt de Comando na raiz e executar tools\validation-lab\Start-OTLab.cmd. Esse comando instala Playwright se necessário e abre OFFLINE. Não digitar AUTH/conectar/armar nem usar --real nesta avaliação. Usar somente a fixture, depois sair. Windows 10 continua experimental, não homologado nem garantido pelo suporte atual do Playwright. Se instalação/Edge falhar, registrar a mensagem e interromper, sem ciclos de tentativa.

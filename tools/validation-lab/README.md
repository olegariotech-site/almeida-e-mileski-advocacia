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

1. `AUTH`: abre somente hosts Google administrativos explicitamente listados, para login MANUAL e Preview/DebugView. Não salvar senhas no navegador. Não há leitura de credenciais pelo executor. Google pode recusar login de navegador automatizado; parar nessa situação, sem contornar a proteção. Recursos de login/Preview não permitidos pela lista também podem falhar; não ampliar a lista durante a sessão.
2. Dentro do GTM, abrir Preview do workspace correto, sem publicar, e desmarcar o sinal na URL. O próprio navegador deve permanecer sem query/hash no site sintético. A conexão ao workspace é uma comprovação MANUAL; o executor não consegue atestá-la automaticamente. Se não conectar, não armar.
3. `armar`: exige digitar `PREVIEW CONFIRMADO`. A partir daí só a página sintética consentida pode liberar os dois carregadores fixos e requisições GA4 que passam na política. Não alterar tags, instalar snippets públicos ou inventar tokens de preview.
4. `abrir`: nova página sintética. Aceitar/rejeitar/revogar pelo painel de privacy.js. Os quatro links são sintéticos e sua navegação é cancelada após o observador de medição. Não clicar em contatos fora dessa página nem usar dados de clientes.
5. `cookies`: registra nomes técnicos, expiração e atributos, NUNCA valores. Tire snapshots após aceitar, recarregar, revogar e reautorizar para comparar 7.884.000 segundos sem renovação. `limpar` limpa cookies do domínio de teste (não equivale à revogação; revogue antes pelo painel).
6. `debugview`: registra somente uma confirmação MANUAL da correspondência observada pela direção. Não captura ou inventa evidência do DebugView. Se o dispositivo/eventos não aparecerem, registrar pendência; não alterar debug_mode ou configurações administrativas.
7. `parar` fecha o gate sem retentativa; `sair` fecha o contexto, apaga cookies e remove o perfil. Ctrl+C também tenta encerrar. Após HALT é necessária revisão do motivo e nova sessão; não repetir automaticamente.

As páginas administrativas Google compartilham o perfil temporário para o Preview, mas sua rede é separada da página de teste por identidade da página. A navegação de contatos é bloqueada na fixture. Não usar navegação administrativa para abrir sites/páginas de clientes. O filtro Internal Traffic Teste e as flags preventAnalytics/preventAllConsent são preservados: se impedirem coleta, esse é o resultado a registrar.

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

# OT Legal — integração institucional das redes sociais

Data: 04/12/2026. Parecer: **GO técnico para revisão independente**. Publicação depende de autorização expressa da direção OT. Nenhum merge ou deploy executado.

## Base e isolamento

- Base main: `7402c435199ab99bfde59661e2e3343b295e5ea2`.
- Branch independente: `feat/institutional-social-integration`.
- Inventário inicial: 19 branches; duas PRs abertas.
- PR #17: Analytics & Privacy, draft, branch `feat/v010-analytics-privacy-homologation`, HEAD `b4d568919dc692e83945934cdacceace57b5b577`.
- PR #10: capa de compartilhamento, branch `fix/v075-social-sharing-cover`, HEAD `cf265aa3040e19c7d06ad6b6e4f442a5d91bc5a3`.
- Nenhuma alteração nessas branches/PRs. OT Validation Lab não integra esta atualização.

## Alterações

Facebook e Instagram no rodapé das 13 páginas institucionais, com arquivos SVG locais, textos visíveis, ícones decorativos com alt vazio, aviso de nova aba, alvo de pelo menos 44 px de altura e foco visível. Links usam `target="_blank" rel="noopener noreferrer"`. Nenhum SDK, widget ou script social.

Contato inclui os mesmos canais e o horário: segunda a sexta-feira, das 09h às 19h; sábados e domingos fechado. Horário também aparece nos 13 rodapés. A 404 mantém seu rodapé legal simplificado e conteúdo integralmente preservado.

Na home, a entidade `LegalService` existente (`https://www.almeidaemileski.adv.br/#office`) recebeu `sameAs`, `hasMap` e `openingHoursSpecification`. As demais páginas mantêm suas referências à mesma entidade; nenhuma definição duplicada. Sábado/domingo usam 00:00–00:00 para indicar fechamento.

Todos os 23 links de localização (13 rodapés e os demais CTAs existentes) usam o link oficial confirmado. O redirecionamento HTTP foi conferido e aponta a CK Almeida & Mileski Advocacia, place ID `0x94c8cdf4eb4334b5:0x1f4cb4f82acb2f60`, coordenadas -22.9664887,-47.0042826. Endereço textual existente preservado. Facebook e Instagram responderam HTTP 200 nos URLs oficiais, o que confirma disponibilidade HTTP, sem constituir auditoria administrativa das contas.

O parâmetro de versão do CSS foi atualizado para `social-1`, evitando cache antigo. JS, consentimento, fotografias, textos jurídicos, áreas, metadados de SEO, canônicas, robots, sitemap, domínio e hospedagem preservados.

## Verificação proporcional

`results.json` registra a execução de `verify.cjs`:

- 39 cenários: 13 páginas × larguras 320, 390 e 1440 px (altura 900 px).
- Nenhum overflow horizontal; links, ícones carregados, nomes acessíveis, foco por teclado, horários e navegação interna conferidos.
- JSON-LD válido, entidade única e diferenças restritas às propriedades previstas.
- Comparação estática byte a byte dos arquivos protegidos; comparação do HTML revertendo somente as inserções autorizadas.
- Primeira tela desktop da home idêntica à base na comparação por pixels.
- Zero requisições externas observadas na página, inclusive tentativas bloqueadas; zero erros JavaScript e respostas de recursos locais com erro. Interceptação de rede usada apenas no teste para impedir tráfego acidental.
- GA4/GTM permanecem inativos (`MEASUREMENT_ENABLED = false`); nenhum Meta Pixel adicionado. Nenhum iframe, mapa incorporado, preconnect externo ou carregador social adicionado.
- `git diff --check` aprovado.

Execução na raiz: `node docs/social-integration/verify.cjs`. Requer Node, Playwright, sharp e Chromium. `CHROMIUM_PATH` pode indicar outro executável. Neste ambiente o Chromium padrão estava incompleto e o download Playwright retornou 403; foi usado Chromium 158 headless, obtido pelo pacote `@sparticuz/chromium@158.0.0` fora do repositório. Sem dependência nova no site. Falhas preliminares de infraestrutura e de espera por ícone lazy foram corrigidas no executor de testes, sem mudanças adicionais na implementação.

## Evidências visuais

Capturas do rodapé e dos dados de contato em desktop/mobile. Cabeçalho fixo, link de salto e botão flutuante ficam invisíveis somente durante a captura de detalhes, para evitar sobreposições artificiais. Nenhum CSS de produção foi modificado para esse fim.

| Evidência | Desktop | Mobile |
| --- | --- | --- |
| Rodapé | [1440 px](home-footer-1440.png) | [390 px](home-footer-390.png) |
| Dados de contato | [1440 px](contact-1440.png) | [390 px](contact-390.png) |

## Arquivos de produção modificados

- `index.html`
- `contato/index.html`
- `o-escritorio/index.html`
- `as-advogadas/index.html`
- `conteudos/index.html`
- `areas/direito-bancario/index.html`
- `areas/direito-de-familia-e-sucessoes/index.html`
- `areas/direito-do-consumidor/index.html`
- `areas/direito-imobiliario-e-condominial/index.html`
- `areas/direito-previdenciario-e-assistencial/index.html`
- `politica-de-cookies/index.html` (somente rodapé e versão CSS)
- `politica-de-privacidade/index.html` (somente rodapé e versão CSS)
- `termos-de-uso/index.html` (somente rodapé e versão CSS)
- `assets/css/site.css`
- `assets/icons/facebook.svg` (novo)
- `assets/icons/instagram.svg` (novo)

Evidências adicionadas em `docs/social-integration/`: este recibo, `verify.cjs`, `results.json` e quatro PNGs. Não são dependências do site.

## Pendências e rollback

Revisão independente da Hipásia e autorização expressa para merge/publicação pendentes. A aprovação dos dados no Perfil da Empresa no Google não foi verificada; esta atualização afeta apenas o site. Validação no Safari/iOS e em aparelho físico não executada; mobile avaliado em Chromium nos tamanhos registrados. Nenhuma regressão detectada no escopo testado.

Como a PR #17 modifica alguns dos mesmos arquivos, sua integração futura deve preservar estes novos dados institucionais e resolver eventuais conflitos sem antecipar a ativação de Analytics. A PR #10 permanece intocada.

Rollback preservado pela base imutável e pelo histórico completo. Antes de merge, basta manter a PR em draft. Após eventual publicação autorizada, uma reversão por novo commit pode retirar esta atualização sem reescrever o histórico; a execução dependerá de autorização própria.

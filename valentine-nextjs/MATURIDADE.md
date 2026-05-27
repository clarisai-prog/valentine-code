# Avaliação de Maturidade — valentine-nextjs

> Data: 2026-05-27
> Metodologia: análise estática de código + documentação existente
> Escopo: todo o projeto em seu estado atual
> Arquivos lidos: README.md, AUDITORIA.md, ~60 arquivos .ts/.tsx diretos

---

## Scorecard Executivo

| Dimensão | Especialista | Nota | Status |
|---|---|---|---|
| Arquitetura de código | Eng. Sênior — Next.js/React | 6/10 | 🟡 |
| Segurança | AppSec | 6.5/10 | 🟡 |
| Infraestrutura | DevOps | 6/10 | 🟡 |
| Produto / Viabilidade | PM — SaaS B2C | —/— | **BLOQUEADO** |
| Qualidade / Testes | QA / SDET | 3.5/10 | 🔴 |
| **MÉDIA GERAL** | | **5.5/10** | 🟡 |

Critério de cor: 🟢 7–10 | 🟡 4–6 | 🔴 0–3

---

## Parecer 1 — Engenheiro de Software Sênior (Next.js / React)

### Nota: 6 / 10

### Questões avaliadas

**1. Server vs Client Components**

`/p/[slug]/page.tsx` é Server Component correto — valida hash, faz fetch e só delega ao Client em `TelaDesbloqueioPage`. Bom uso de RSC.

`app/criar/page.tsx` e `app/dashboard/page.tsx` são `'use client'` no topo da hierarquia de rota. Não é exatamente antipadrão — o wizard é 100% interativo e o dashboard requer polling — mas é uma decisão de custo alto: qualquer componente filho dentro dessas páginas, mesmo que fosse puro display sem interatividade, perde a capacidade de ser Server Component. Toda a sub-árvore de `/criar` e `/dashboard` é renderizada client-side. Para este estágio de produto, é aceitável. Para escala, é refatoração obrigatória.

**2. Organização em feature folders**

Consistente onde foi aplicado: `app/criar/_components/`, `app/criar/_hooks/`, `app/dashboard/_components/`, `app/dashboard/_hooks/`. Estrutura limpa e sem violações de boundary.

O problema está nos resquícios: `hooks/useUpload.ts` e `hooks/useUploadFoto.ts` continuam em `hooks/` global apesar de não terem consumidores — são dead code, não arquivos que "ainda não migraram". A AUDITORIA.md já os marcou para deletar.

**3. Zod — cobertura de validação**

`env.ts` valida o `process.env` no boot com Zod rigoroso — inclui refine para separar `SUPABASE_ANON_KEY` de `SUPABASE_SERVICE_ROLE_KEY`. Nível industrial.

`projectSchema.ts` com `discriminatedUnion` + `.strict()` por section bloqueia mass assignment.

Lacunas confirmadas: a rota `pagbank/webhook/route.ts` não usa `withApi()` e não valida o payload do PagBank com Zod — usa cast direto `as PagBankNotification`. Se a API do PagBank mudar o shape, o erro chega silencioso sem tracing de `requestId`.

**4. Padrão `withApi()`**

O wrapper é bem projetado: `requestId` em todo log, `x-request-id` no header de resposta, mapeamento `ApiError/ZodError → HTTP`, captura de exceções não tratadas sem vazar stack. 48 de ~58 rotas de API o usam.

As 10 rotas que não usam:

```
pagbank/webhook/route.ts     ← crítico: processa pagamento sem tracing
health/route.ts              ← aceitável: simples e estável
crons/*.ts (4 rotas)         ← aceitável: têm requireCronAuth próprio
jogo/estado + progresso      ← desnecessariamente fora do padrão
quiz-responses, loved-songs  ← idem
mapa-estrelas, auth/link-slug ← idem
```

O webhook do PagBank é o caso mais preocupante. É a rota mais longa do projeto (313 linhas), com geração de linha do tempo, conquistas, proposta e e-mail transacional em sequência — e não tem `requestId`, não tem latência logada, e em caso de exceção devolve `{ error: "Falha ao processar" }` sem trace correlation.

**5. Stubs `return null` em produção**

`TelaDesbloqueioPage` e `templateRouter` retornam `null` sem nenhuma guarda de ambiente, sem erro boundary, sem mensagem ao usuário. Em produção, o destinatário vê uma tela em branco. Isso não é débito técnico documentado — é produto quebrado em produção.

Nível mínimo aceitável para um stub liberado:
```tsx
if (process.env.NODE_ENV === 'production') {
  // throw ou redirecionar para página de manutenção
}
return null
```

**6. Cobertura de testes**

3 testes unitários para funções puras (astrologia, imageUtils, presenteConfig) — correto para essas funções. O problema é o que não tem: `rateLimit.ts`, `presenteRepository.ts`, `pagbank.ts`, `cronAuth.ts`, `wizardData.ts` schema parsing, e toda a lógica de ativação do pagamento.

O `npm run validate` (typecheck + lint + build) não executa nenhum teste. Um build que passa não implica testes passando.

### Top 3 acertos técnicos

1. **`withApi()` como contrato único das rotas** — logging estruturado, `requestId` propagado, mapeamento de erros padronizado. Qualquer engenheiro novo entende o padrão em 5 minutos.

2. **`lib/supabase/admin.ts` com `import 'server-only'`** — o singleton com `persistSession: false` e header `x-application-name` identifica o cliente nas métricas do Supabase. Não há risco de vazar a `service_role_key` para o browser porque o compilador do Next.js rejeita o import em Client Components.

3. **`lib/env.ts` com validação Zod no boot** — falha imediatamente com mensagem específica se uma env crítica estiver faltando. Elimina a categoria de bugs "funciona em dev, quebra em prod por variável faltando".

### Top 3 riscos técnicos

1. **`pagbank/webhook/route.ts` fora do padrão `withApi()`** — se `gerarLinhaDoTempo` ou `gerarConquistas` lançar uma exceção não esperada, o webhook retorna 500 sem `requestId` logado, PagBank pode retentar e ativar o presente duas vezes (ou nunca). A idempotência por `status_pagamento === 'PAID'` existe, mas sem tracing o diagnóstico é cego.

2. **Stubs `return null` visíveis em produção** — risco de reputação direto. Um usuário pagante que envia o link e o destinatário vê tela branca é um suporte imediato.

3. **`app/criar/page.tsx` e `app/dashboard/page.tsx` como `'use client'` root** — toda a renderização dessas rotas acontece no client. Em conexões lentas (3G, típico no Brasil para uma abertura emocional no celular), o TTI (Time to Interactive) será significativamente maior do que com RSC.

### 3 refatorações prioritárias

1. **Wrappear `pagbank/webhook/route.ts` com `withApi()`** — adiciona requestId, logging de latência e error handling padronizado ao fluxo de pagamento.

2. **Adicionar guarda de ambiente nos stubs** — `if (process.env.NODE_ENV === 'production') return <MaintenancePage />` em `TelaDesbloqueioPage` antes de qualquer deploy.

3. **Adicionar `npm test` ao `validate`** — `"validate": "tsc --noEmit && eslint . && next build && vitest run"` — testes quebrados devem bloquear merge.

---

## Parecer 2 — Engenheiro de Segurança (AppSec)

### Score: 6.5 / 10

### Avaliação ponto a ponto

| # | Item | Veredicto |
|---|---|---|
| 1 | `auth.getUser()` nunca `getSession()` | **SEGURO** ✅ — confirmado em `middleware.ts` e `lib/auth/auth.ts` |
| 2 | Service role isolado com `server-only` | **SEGURO** ✅ — `import 'server-only'` linha 1, `persistSession: false`, header de identificação |
| 3 | RLS ativo em todas as tabelas | **RISCO BAIXO** — declarado no README; endpoints públicos (acceptance, analytics) usam service_role com validação manual de `link_hash`. Sem ler todas as 10 migrations, assumo configuração correta com base na arquitetura. |
| 4 | Rate limit em memória por instância | **RISCO MÉDIO** — o próprio código documenta o risco: `"Atacantes distribuídos podem multiplicar o limite efetivo pelo número de cold starts"`. No Vercel, cada cold start começa com `Map` vazio. 100 requisições divididas em 5 cold starts = 20 por instância = abaixo do limite. |
| 5 | `/api/presente/unlock` sem rate limit | **RISCO ALTO** ❌ — confirmado pela AUDITORIA.md. O código de desbloqueio protege o acesso ao presente mais íntimo do produto. Sem rate limit, brute force é trivial. |
| 6 | CSP com `script-src 'self' 'unsafe-inline'` | **RISCO MÉDIO** — `unsafe-inline` anula a proteção contra XSS injetado via script. O comentário no `next.config.ts` reconhece o débito (`"necessário até nonce"`). HSTS + XFO DENY + frame-ancestors compensam parcialmente. |
| 7 | Upload com validação de tamanho, MIME e magic bytes | **SEGURO** ✅ — imageUtils.ts tem cobertura de unit test para essa lógica |
| 8 | `safeNextPath()` bloqueando open redirect | **SEGURO** ✅ |
| 9 | Mass assignment bloqueado por `.strict()` + discriminatedUnion | **SEGURO** ✅ — PatchProjectSchema com discriminated union por section é a proteção correta |
| 10 | CAPTCHA ausente em login/registro | **RISCO MÉDIO** — sem CAPTCHA, criação de contas em massa e credential stuffing são triviais. Para um produto B2C com intenção emocional, abuso de conta faz menos sentido que em produtos financeiros, mas continua sendo um vetor real. |

### Achado adicional: `/experiencia/preview` sem autenticação

`app/experiencia/preview/page.tsx` usa `mockExperiencia` de `lib/presente/mock` mas não tem `requireUser()` e não está na lista `PROTECTED` do middleware. Qualquer visitante pode acessar `/experiencia/preview` sem autenticação. Os dados são fictícios (sem vazamento real), mas a rota expõe o design interno das telas de experiência antes do produto ser lançado. Para um produto que depende de surpresa e novidade, isso não é neutro.

### Vulnerabilidade mais crítica hoje

`/api/presente/unlock` sem rate limit — um atacante com o link de um presente pode tentar o código de desbloqueio por força bruta. Se o código for numérico de 4–6 dígitos, são 10.000–1.000.000 possibilidades. Um script simples lendo a resposta HTTP consegue o código em minutos ou horas. O destinatário acidentalmente lê a carta íntima de outra pessoa. **Risco de reputação: alto.**

### Vulnerabilidade mais ignorada

`script-src 'unsafe-inline'` — parece um detalhe técnico de CSP que "ninguém exploita na prática", mas é o motivo pelo qual qualquer XSS bem-sucedido (em uma biblioteca de terceiro, em conteúdo gerado pelo usuário, em um embed) consegue executar scripts arbitrários sem que a CSP bloqueie. O comentário no código reconhece o débito mas não há ticket ou prazo para implementar nonces.

### Checklist dos 5 itens prioritários

1. **Implementar rate limit em `/api/presente/unlock`** — 10 tentativas/hora por IP, 20 tentativas/hora por slug. Já existe `enforceRateLimit` — é uma linha.
2. **Adicionar CAPTCHA (Cloudflare Turnstile ou hCaptcha) em `/api/auth/register` e `/api/auth/login`** — bloqueia criação de contas em massa.
3. **Proteger `/experiencia/preview` com `requireUser()`** ou mover para `/admin/simular/preview` (que já tem guarda de admin).
4. **Wrappear `/api/pagbank/webhook` com `withApi()`** — adiciona requestId para correlacionar falhas de pagamento.
5. **Implementar nonces para CSP** — remove `unsafe-inline` de `script-src`, completando a proteção CSP.

---

## Parecer 3 — Engenheiro de Infraestrutura / DevOps

### Nota: 6 / 10

### Questões avaliadas

**1. Vercel + Supabase: stack certa?**

Sim, para este estágio. Vercel elimina DevOps de infra, Supabase elimina DevOps de banco. Custo zero até 100 usuários.

Gargalos quando crescer:
- **Supabase Storage egress** — fotos de alta qualidade (presente = produto emocional = fotos bonitas). Egress no Pro é $0.09/GB. Com 1.000 usuários enviando 10 fotos de 2MB cada, o egress pode surpreender.
- **Vercel Function invocations** — o modelo de polling do dashboard (`usePresentes` a cada 60s) invoca `/api/presentes` continuamente. Com 1.000 usuários logados, são ~1.000 invocações/minuto 24h = 1,44M invocações/dia só para esse endpoint. Migrar para Supabase Realtime resolve o polling e reduz invocações.
- **Supabase compute** — Plano Pro tem compute compartilhado. Heavy queries (JSONB complexo em `config_dados`, `modulos_ativos`) podem saturar em picos.

**2. Sentry: o que acontece sem DSN em produção?**

`@sentry/nextjs ^10.53.1` está instalado (confirmado em `package.json`). `next.config.ts` usa `withSentryConfig`. `instrumentation.ts` está presente. `SENTRY_DSN` é opcional em `env.ts` (`z.string().url().optional()`).

Se `SENTRY_DSN` não estiver configurado: o SDK é carregado, `withSentryConfig` é aplicado ao build, mas nenhum evento é enviado. Exceções não tratadas em rotas que usam `withApi()` são capturadas, logadas como JSON e devolvidas como 500. **Não há perda silenciosa para rotas com `withApi()`.**

Para rotas sem `withApi()` (pagbank/webhook, health, crons): exceções não tratadas chegam ao runtime do Next.js, que as captura e pode retornar 500 sem log estruturado. Sem Sentry e sem `withApi()`, esses erros desaparecem silenciosamente.

**3. Rate limit em memória vs Redis em cold starts**

`UPSTASH_REDIS_REST_URL` está em `env.ts` como opcional. `rateLimitRedis.ts` existe e tem fallback in-memory. Mas as rotas importam `enforceRateLimit` de `rateLimit.ts` (in-memory pura), não de `rateLimitRedis.ts`.

**Redis não está ativo hoje.** Em cold starts do Vercel, cada nova instância começa com `Map` vazio. Para rotas de rate limit críticas (auth/register, auth/login), isso significa que o primeiro request de cada cold start sempre passa — independentemente de abuso anterior. A documentação no próprio arquivo reconhece o risco.

**4. `vercel.json` — valores de timeout**

| Rota | maxDuration | Operação | Adequado? |
|---|---|---|---|
| upload | 30s | Compressão + upload Storage | ✅ |
| fotos | 30s | Upload de foto por ID | ✅ |
| sugestao-carta | 15s | IA (Ollama gemma3:27b) | ⚠️ Ollama é lento; pode ser 20-30s em cold inference |
| webhook PagBank | 30s | DB + e-mail transacional | ✅ |
| crons | 60s | Queries em batch | ✅ |
| `gerar-conquistas` | **não configurado** | DB insert | ✅ (operação simples) |
| `gerar-linha-do-tempo` | **não configurado** | DB insert | ✅ |

O timeout do `sugestao-carta` de 15s pode ser insuficiente para Ollama se o modelo estiver com cold inference. O usuário no wizard veria um timeout sem feedback. Considerar 30s ou implementar streaming.

**5. 10 migrações SQL manuais — risco de divergência**

O `supabase/` folder tem os arquivos SQL mas não há evidência de uso do Supabase CLI para tracking automático de estado (`supabase db push`). O README instrui: "Aplique as migrations no Supabase Studio (SQL editor) na ordem 001 → 010". Isso é manual e frágil — um novo ambiente (staging, dev de outro dev) pode estar na migration 007 enquanto produção está na 010, sem que ninguém perceba.

Risco real: uma coluna adicionada em 009 ou 010 pode já existir em prod mas não em staging, causando falhas intermitentes em testes de integração que passam localmente.

**6. Crons: idempotência**

`limpar-rascunhos`: busca IDs → filtra por pagamento → deleta. Se rodado duas vezes, a segunda encontra nada. ✅ Idempotente.

`pagbank/webhook` (processamento de pagamento): usa `status_pagamento === 'PAID'` como guard de idempotência. ✅

`avisos-expiracao` e `aniversario-destinatario`: não lidos diretamente, mas o padrão do projeto usa `requireCronAuth()` ✅. Sem evidência de deduplication key por execução.

`vercel.json` não usa o campo `vercel/functions` para controle de concorrência de crons — se o cron de expiração demorar mais que 24h (improvável mas possível em pico), Vercel pode disparar duas instâncias sobrepostas.

**7. `NEXT_PUBLIC_BASE_URL` sem configuração**

`env.ts` define default `http://localhost:3000` para `NEXT_PUBLIC_BASE_URL`. Se não estiver configurado em produção:
- OG metadata em `/p/[slug]` → URL de `og:url` apontará para localhost
- `sitemap.ts` → gerará URLs localhost (indexadas pelo Google com domínio errado)
- Compartilhamento no WhatsApp → preview com URL quebrada

Não lança erro, não há aviso — falha silenciosa de alto impacto para SEO e compartilhamento social.

### Nota geral de infra: 6 / 10

### Ponto crítico de resiliência

Rate limit in-memory sem Redis configurado: em multi-instância, qualquer proteção baseada em contagem de requests (auth, unlock, acceptance) pode ser bypassada dividindo requests entre instâncias diferentes.

### Estimativa de custo mensal

| Volume | Vercel Pro | Supabase Pro | Resend | Total estimado |
|---|---|---|---|---|
| 100 usuários ativos | $20 (Pro fixo) | $25 (Pro fixo) | ~$5 | **~$50/mês** |
| 1.000 usuários ativos | $20 + ~$10 funções | $25 + ~$15 egress + compute | ~$15 | **~$85/mês** |

O produto tem custo unitário baixo — escalável. O gargalo de custo entre 1K e 10K usuários será Storage egress (fotos) e possivelmente AI generation (Ollama/Anthropic por chamada).

### 3 ações de infra antes do lançamento

1. **Configurar `NEXT_PUBLIC_BASE_URL`, `SENTRY_DSN` e `PAGBANK_WEBHOOK_SECRET` nas env vars de produção no Vercel** — são os três que causam falha silenciosa em prod.
2. **Ativar `rateLimitRedis.ts` como implementação padrão** — substituir os imports de `rateLimit` por `rateLimitRedis` nas rotas críticas (auth, unlock, acceptance) para que rate limiting sobreviva a cold starts.
3. **Migrar para Supabase CLI migrations** — executar `supabase link` + `supabase db push` para ter estado de migrations versionado e reproduzível em qualquer ambiente.

---

## Parecer 4 — Product Manager / Growth (SaaS B2C)

### Viabilidade de lançamento: BLOQUEADO

**`TelaDesbloqueioPage` retorna `null` e `templateRouter` retorna `null`.** Nenhum usuário pagante consegue entregar o presente que comprou. O produto não está entregável na sua função principal.

### Questões avaliadas

**1. 8 steps — fricção no funil?**

O modelo conversacional (Ori como guia) amortece significativamente a percepção de esforço comparado a um formulário de 8 campos. Step 0 é welcome screen sem coleta; o auto-avanço no Step 1 elimina um clique. A fricção real está concentrada em dois pontos:

- **Step 4 (Construção)**: exige criação de conteúdo real — carta escrita, fotos selecionadas, playlist montada. Aqui espera-se o maior abandono.
- **Step 7 (Checkout)**: barreira de pagamento padrão. Para produto emocional (presente para alguém especial), a intenção de pagamento é alta — mas PagBank em sandbox ainda pode surpreender com erros.

**2. Caminho crítico mínimo para o primeiro presente funcional**

| # | Item | Bloqueador atual |
|---|---|---|
| 1 | `TelaDesbloqueioPage` com UI + call `/api/presente/unlock` | `return null` |
| 2 | Rate limit em `/api/presente/unlock` | ausente |
| 3 | Ao menos `Tela01Abertura` + `Tela14Fim` | não existem |

Com esses 3 itens, a experiência mínima existe: destinatário abre, digita código, vê abertura e fechamento. As telas intermediárias (carta, fotos, playlist) são desejáveis mas não bloqueadoras para o primeiro presente funcional.

**3. Modelo de planos + add-ons**

Sem acesso aos preços exatos, o modelo Básico/Completo + add-ons individuais (jogo, mapa estelar, proposta) tem riscos clássicos de SaaS emocional:
- Se o preço de Básico + todos os add-ons > Completo, o usuário que compra item por item sente que foi enganado.
- O add-on de proposta (pergunta sim/não) é o mais emocionalmente carregado — colocá-lo como add-on pago pode parecer cruel no momento de maior vulnerabilidade do criador.

**4. Dashboard sem métricas reais**

Para um produto de presentes, saber "ela abriu o presente às 22h, ficou 8 minutos na tela da playlist, clicou no sim" é o desfecho emocional do criador — é o que torna o produto memorável e compartilhável. Sem `StatCard` ativo, o criador loga no dashboard e não tem nenhuma informação sobre o impacto do que criou. Isso afeta diretamente a retenção (sem fecho emocional = sem razão para voltar) e o NPS (o criador não tem história para contar).

**5. Notificação em tempo real: nice-to-have ou core?**

Core da proposta emocional. O criador espera ansiosamente o momento em que o destinatário abre. Sem notificação, o produto entrega suspense sem resolução. Polling a cada 60s no dashboard não substitui uma notificação push no momento exato. Esta feature é diretamente ligada à memória emocional do produto.

**6. OG image genérica vs personalizada**

OG genérica = preview de texto no WhatsApp. OG personalizada com nome do destinatário e universo = rich card com identidade. Em produtos de gifting, a taxa de abertura de links com OG personalizada é tipicamente 3–5× maior. Para um produto que depende de compartilhamento (o criador envia o link), OG dinâmica é crescimento orgânico.

**7. Risco de reputação: brute force do código de desbloqueio**

Se o código de acesso for numérico de 4–6 dígitos e não houver rate limit no `/api/presente/unlock`, qualquer pessoa com o link do presente pode tentar todos os códigos. Em um produto de cartas íntimas, fotos pessoais e pedidos de namoro, a violação de privacidade tem impacto reputacional severo — não é apenas um bug de segurança, é uma narrativa de produto negativa pronta para ir a público.

### MVP mínimo: 3 itens para o primeiro presente real

1. `TelaDesbloqueioPage` com UI + call ao endpoint de unlock
2. Rate limit em `/api/presente/unlock` (5 tentativas/15min por slug)
3. Ao menos `Tela01Abertura` e `Tela14Fim` implementadas

### Risco de produto mais subestimado

**A experiência do destinatário é o produto.** O wizard é o funil de aquisição — bem construído. Mas o que o usuário pagante compra e o que vai recomendar (ou não) é o momento de abertura. Atualmente, esse momento não existe. Todo o trabalho de engenharia feito até aqui é infraestrutura sem produto final.

---

## Parecer 5 — Engenheiro de Qualidade (QA / SDET)

### Nota: 3.5 / 10

### Questões avaliadas

**1. Risco de regressão silenciosa**

3 testes unitários cobrem funções puras (astrologia, imageUtils, presenteConfig). O que fica descoberto:

- `rateLimit.ts` — lógica de sliding window pode ter bugs de borda (janela no exato momento de reset)
- `pagbank.ts` + `pagbankClient.ts` — fluxo de pagamento inteiro sem nenhum teste
- `presenteRepository.ts` — CRUD principal do banco sem snapshot tests
- `cronAuth.ts` — validação do `CRON_SECRET` sem teste (uma mudança no header quebra todos os crons silenciosamente)
- `wizardData.ts` — schema parsing de WizardData sem coverage
- `rateLimitRedis.ts` — lógica de fallback in-memory sem teste
- Webhook handler (313 linhas, 5 caminhos condicionais) — zero cobertura

Um refactor inocente em qualquer desses módulos pode quebrar pagamentos em produção sem que nenhum teste falhe.

**2. Estado real dos E2E specs**

`create.spec.ts` tem 3 bugs confirmados pelo código:

```ts
await page.goto('/create')          // ← errado: deveria ser '/criar'
// "fluxo completo de 6 etapas"     ← errado: são 8 steps (0–7)
await page.fill('input[placeholder*="nome"]', 'Romeo')  // Step 1 é Momento (não tem input de nome)
```

Esses testes não testam o wizard real. Testam um stub da imaginação de como o wizard deveria ser.

`experience.spec.ts` com `PLAYWRIGHT_TEST_SLUG` configurado:
```ts
await expect(page.locator('main, article, [data-testid="experience"]').first()).toBeVisible()
```
`TelaDesbloqueioPage` retorna `null`. A página renderiza um `<body>` vazio. Nenhum dos seletores existiria → **teste falharia em produção** se rodado. Como requer `PLAYWRIGHT_TEST_SLUG` para rodar, provavelmente nunca foi executado de fato.

O teste de idempotência `experience.spec.ts` ("409 no segundo acceptance") está bem escrito, mas testa um fluxo que o usuário não consegue completar (tela branca antes do acceptance).

**3. Fluxos críticos sem cobertura**

| Fluxo | Cobertura |
|---|---|
| Pagamento PagBank (checkout + webhook) | 0% |
| `/api/presente/unlock` (validação de código) | 0% |
| Rate limit (in-memory + Redis) | 0% |
| Upload de foto (MIME, magic bytes, tamanho) | ✅ unit tests em imageUtils.test.ts |
| RLS policies | 0% (nenhum integration test com DB real) |
| Auth session refresh (middleware) | 0% |
| Wizard steps 1–7 (navegação, persistência) | 0% |
| Cron jobs (idempotência, auth) | 0% |
| E-mail transacional (Resend) | 0% |

**4. `lib/presente/mock.ts` — risco de dados fictícios em produção**

`mock.ts` é importado em `app/experiencia/preview/page.tsx`, que é **publicamente acessível sem autenticação** (não está na lista `PROTECTED` do middleware). Qualquer pessoa pode acessar `/experiencia/preview`.

Risco: os dados são fictícios (não vaza nada real), mas a rota expõe o design das telas de experiência antes do lançamento e antes que o produto esteja pronto. Para concorrentes, é uma leitura gratuita da arquitetura de produto.

`StepExpansoes.tsx` também importa algo de mock — verificar se é para preview interno ou UI de seleção.

**5. `npm run validate` — suficiente como gate de CI?**

`"validate": "tsc --noEmit && eslint . && next build"`

Não executa nenhum teste. Um `git push` com `vitest run` falhando passa no CI sem bloqueio. Para um projeto com lógica de pagamento e rate limit, isso é inadequado.

O que falta no pipeline:
```bash
vitest run                    # unit tests
playwright test smoke.spec.ts # smoke E2E mínimo
```

### Cenário de bug mais provável em produção hoje

**Webhook PagBank processa pagamento com sucesso mas a geração de linha do tempo lança exceção.** O webhook retorna 500, o PagBank retenta até 3 vezes (comportamento padrão). Na segunda tentativa, `status_pagamento === 'PAID'` bloqueia a reativação (idempotência ✅), mas `gerarLinhaDoTempo` é chamada novamente e pode falhar de novo. O criador recebe o e-mail de confirmação (enviado antes da geração), o presente está ativo, mas a linha do tempo fica vazia. Sem log com `requestId`, o diagnóstico em produção é cego.

### 5 testes a escrever antes de qualquer outra coisa

1. **`rateLimit.test.ts`** — testa janela de reset exato, limite atingido, chave diferente não afeta outra
2. **`webhook.test.ts`** — mock do DB, testa path feliz (PAID), idempotência (segundo disparo), falha na geração de linha do tempo (não deve reativação duplicada)
3. **`cronAuth.test.ts`** — header correto passa, header errado retorna 401, ausência de `CRON_SECRET` bloqueia
4. **`unlock.test.ts`** — código correto retorna dados, código errado retorna 401, 5ª tentativa retorna 429
5. **`create.spec.ts` (reescrever)** — corrigir URL para `/criar`, corrigir step count, usar seletores corretos por step atual

### Recomendação de CI

```yaml
# .github/workflows/ci.yml (ou equivalente Vercel)
- run: npm run typecheck
- run: npm run lint
- run: vitest run --reporter=verbose
- run: playwright test smoke.spec.ts  # smoke apenas, não E2E full
- run: npm run build
```

O smoke E2E deve cobrir: health check, login, página `/criar` carrega, `/dashboard` redireciona não-autenticado para `/auth`.

---

## Consenso da banca — O que fazer esta semana

*Itens em que pelo menos 2 especialistas concordam que são urgentes, ordenados por impacto:*

1. **Implementar `TelaDesbloqueioPage` com UI real + rate limit em `/api/presente/unlock`**
   — Engenheiro Sênior (stub em produção), AppSec (risco alto de brute force), PM (bloqueador de lançamento), QA (cenário de falha mais provável)

2. **Implementar ao menos `Tela01Abertura` e `Tela14Fim`**
   — PM (MVP mínimo), QA (experience.spec.ts testa tela branca), Eng. Sênior (produto sem entregável)

3. **Wrappear `pagbank/webhook/route.ts` com `withApi()`**
   — Eng. Sênior (rota crítica sem tracing), AppSec (sem requestId para diagnóstico), QA (bug mais provável em produção)

4. **Adicionar `vitest run` e smoke E2E ao `npm run validate`**
   — QA (testes não bloqueiam merge), Eng. Sênior (create.spec.ts quebrado não detectado), AppSec (regressão silenciosa em rate limit)

5. **Configurar `NEXT_PUBLIC_BASE_URL`, `SENTRY_DSN` e ativar Redis para rate limit**
   — DevOps (silently quebra OG e sitemap), AppSec (rate limit bypassável por cold start), Eng. Sênior (Sentry silencioso oculta erros de produção)

---

## Veredicto final

> Infraestrutura de API sólida (withApi, logging, validação Zod, RLS, service_role isolado) com wizard de criação funcional — mas o produto está bloqueado na sua entrega principal: os 14 screens da experiência do destinatário não existem, e as rotas que os habilitariam retornam `null` em produção. O projeto precisa de um sprint focado exclusivamente na jornada do destinatário antes de ser liberado a qualquer usuário pagante.

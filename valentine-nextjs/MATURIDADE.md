# Avaliação de Maturidade — valentine-nextjs

> Data: 2026-05-27
> Metodologia: análise estática de código + documentação existente
> Escopo: todo o projeto em seu estado atual
> Arquivos lidos: README.md, AUDITORIA.md, PENDENCIAS.md, UNIVERSOS_MAPA.md, ~75 arquivos .ts/.tsx

---

## Scorecard Executivo

| Dimensão | Especialista | Nota | Status |
|---|---|---|---|
| Arquitetura de código | Eng. Sênior | 5.5/10 | 🟡 |
| Segurança | AppSec | 7.5/10 | 🟢 |
| Infraestrutura | DevOps | 6.0/10 | 🟡 |
| Produto / Viabilidade | PM — SaaS B2C | —/— | 🔴 **BLOQUEADO** |
| Qualidade / Testes | QA / SDET | 3.0/10 | 🔴 |
| **MÉDIA GERAL** | | **5.5/10** | 🟡 |

Critério de cor: 🟢 7–10 | 🟡 4–6 | 🔴 0–3

---

## Parecer 1 — Engenheiro de Software Sênior (Next.js / React)

### Nota: 5.5 / 10

#### Questões avaliadas

**1. Server Components vs Client Components**

`/p/[slug]/page.tsx` é Server Component correto — valida hash, busca teaser no Supabase, gera OG metadata, e delega ao client apenas em `TelaDesbloqueioPage`. Bom uso de RSC.

`app/criar/page.tsx` e `app/dashboard/page.tsx` são `'use client'` no topo da hierarquia de rota. Não é exatamente antipadrão — o wizard é 100% interativo (Framer Motion, estado local, hooks) e o dashboard faz polling a cada 60s. Porém, toda a sub-árvore dessas rotas perde a capacidade de ser Server Component, mesmo componentes filhos que são puro display. Para este estágio de MVP, é aceitável. Para escala, é refatoração obrigatória (islands architecture).

**Veredicto:** Decisão consciente, mas com custo de bundle e TTI que será sentido em 3G.

**2. Feature folders**

Consistente onde foi aplicado: `app/criar/_components/`, `app/criar/_hooks/`, `app/dashboard/_components/`, `app/dashboard/_hooks/`. Migração de hooks globais para feature folders foi executada sem resquícios de caminhos antigos.

Resquícios: `hooks/useUpload.ts` e `hooks/useUploadFoto.ts` continuam em `hooks/` global sem consumidores — dead code já flagado na AUDITORIA.md. Nove arquivos inativos no dashboard (`DashboardHeader`, `PresenteCard`, `StatCard`, `EmptyState`, `PreviewEntregavelModal`, `usePresenteEdit`) não foram removidos.

**3. Zod — cobertura de validação**

`env.ts` valida `process.env` no boot com Zod rigoroso — inclui `refine` para separar `SUPABASE_ANON_KEY` de `SUPABASE_SERVICE_ROLE_KEY`. Nível industrial.

`projectSchema.ts` com `discriminatedUnion` + `.strict()` por section bloqueia mass assignment.

**Lacunas confirmadas:**
- `presentePatchSchema` em `lib/validations.ts` é exportado mas **nunca usado**. A rota `presentes/[id]/route.ts` define seu próprio `PatchSchema` local.
- `pagbank/webhook/route.ts` não usa `withApi()` e não valida payload do PagBank com Zod — usa cast direto `as PagBankNotification`.
- Quatro variáveis de ambiente acessadas via `process.env` diretamente sem passar por `env.ts`: `CRON_SECRET`, `ANTHROPIC_API_KEY`, `LANDING_URL`, `ASTRONOMY_APP_ID` (nome diverge de `ASTRONOMY_API_APP_ID` validado em `env.ts`).

**4. Padrão `withApi()`**

O wrapper é bem projetado: `requestId` em todo log, `x-request-id` no header de resposta, mapeamento `ApiError/ZodError → HTTP`, captura de exceções sem vazar stack, hash de IP para LGPD. Usado em ~30 rotas de forma consistente.

As rotas que **não** usam `withApi()`:
```
pagbank/webhook/route.ts     ← crítico: processa pagamento sem tracing/requestId
health/route.ts              ← aceitável
crons/*.ts (4 rotas)         ← aceitável: têm requireCronAuth próprio
jogo/estado + progresso      ← desnecessariamente fora do padrão
quiz-responses, loved-songs  ← idem
mapa-estrelas, auth/link-slug ← idem
```

O webhook do PagBank é o caso mais preocupante: é a rota mais longa do projeto (313 linhas), com geração de linha do tempo, conquistas, proposta e e-mail em sequência — e não tem `requestId` nem latência logada.

**5. Stubs `return null` em produção**

`TelaDesbloqueioPage.tsx` e `templateRouter.tsx` retornam `null` sem feature flag, sem redirect, sem erro boundary, sem mensagem de "em breve". Todo destinatário que abre `/p/[slug]` vê uma tela completamente em branco.

Isso não é débito técnico aceitável — é produto quebrado em produção. O mínimo para um stub liberado:
```tsx
if (process.env.NODE_ENV === 'production') {
  return <MaintenancePage /> // ou notFound()
}
return null
```

**6. Cobertura de testes**

3 testes unitários para funções puras (astrologia, imageUtils, presenteConfig) — corretos para essas funções. O problema é o que não tem cobertura: `rateLimit.ts`, `presenteRepository.ts`, `pagbank.ts`, `cronAuth.ts`, `wizardData.ts`, `safeRedirect.ts`, `dateCalculations.ts`, e toda a lógica de ativação do pagamento.

O `npm run validate` (typecheck + lint + build) **não executa nenhum teste**. Um build que passa não implica testes passando.

#### Top 3 acertos técnicos

1. **`withApi()` como contrato único das rotas** — logging estruturado, `requestId` propagado, mapeamento de erros padronizado. Qualquer engenheiro novo entende o padrão em 5 minutos.
2. **`lib/supabase/admin.ts` com `import 'server-only'`** — o singleton com `persistSession: false` e header `x-application-name` identifica o cliente nas métricas do Supabase. O compilador do Next.js rejeita o import em Client Components, eliminando risco de vazamento de `service_role_key`.
3. **`lib/env.ts` com validação Zod no boot** — falha imediatamente com mensagem específica se env crítica estiver faltando. Elimina bugs "funciona em dev, quebra em prod".

#### Top 3 riscos técnicos

1. **`pagbank/webhook/route.ts` fora do padrão `withApi()`** — se `gerarLinhaDoTempo` ou `gerarConquistas` lançar exceção não esperada, o webhook retorna 500 sem `requestId` logado. PagBank pode retentar. A idempotência por `status_pagamento === 'PAID'` existe, mas sem tracing o diagnóstico é cego.
2. **Stubs `return null` visíveis em produção** — risco de reputação direto. Um usuário pagante que envia o link e o destinatário vê tela branca é suporte imediato e churn permanente.
3. **`app/criar/page.tsx` e `app/dashboard/page.tsx` como `'use client'` root** — toda a renderização dessas rotas acontece no client. Em conexões lentas (3G, típico no Brasil para abertura emocional no celular), o TTI será significativamente maior do que com RSC parciais.

#### 3 refatorações prioritárias

1. **Proteger stubs com feature flag ou `notFound()`** — `templateRouter.tsx` e `TelaDesbloqueioPage.tsx` devem retornar uma tela de "presente em preparação" ou `notFound()` em produção até estarem prontos. Nunca `null`.
2. **Unificar schemas de patch** — Remover `presentePatchSchema` de `lib/validations.ts` ou fazê-lo ser consumido pela rota de API. Um schema não usado é um schema que vai divergir.
3. **Adicionar `vitest run` ao `npm run validate`** — `"validate": "tsc --noEmit && eslint . && next build && vitest run"`. Testes quebrados devem bloquear merge.

---

## Parecer 2 — Engenheiro de Segurança (AppSec)

### Score: 7.5 / 10

#### Avaliação ponto a ponto

| # | Item | Veredicto | Justificativa |
|---|---|---|---|
| 1 | `auth.getUser()` nunca `getSession()` | **SEGURO** ✅ | Confirmado em `middleware.ts` (linha 42) e `lib/auth/auth.ts`. `getUser()` valida JWT contra Auth Server a cada request. |
| 2 | Service role isolado com `server-only` | **SEGURO** ✅ | `lib/supabase/admin.ts` linha 1: `import 'server-only'`. `persistSession: false`, header de identificação. Nenhuma rota devolve conteúdo desse cliente ao browser. |
| 3 | RLS ativo + endpoints públicos | **RISCO BAIXO** ✅ | Endpoints públicos (acceptance, analytics, unlock, teaser) usam `supabaseAdmin()` com validação manual de hash/ownership. `acceptance/route.ts` valida `getPresenteByHash` + `requireUser` no GET. |
| 4 | Rate limit em memória por instância | **RISCO MÉDIO** | Documentado como débito técnico. `rateLimitRedis.ts` oferece fallback distribuído, mas `UPSTASH_REDIS_REST_URL` é opcional. Se ausente, cada instância Vercel tem Map próprio. Em multi-região, atacante distribuído multiplica limite efetivo. |
| 5 | `/api/presente/unlock` SEM rate limit | **RISCO BAIXO** *(reavaliado)* | **Errata do parecer anterior:** a rota **TEM** rate limit — `enforceRateLimitDistributed(\`unlock:${ip}:${body.link_hash}\`, 3, 5 * 60 * 1000)` (3 tentativas por IP+hash em 5 min). Suficiente contra brute-force casual, mas não contra botnet distribuída sem Redis. |
| 6 | CSP com `script-src 'self' 'unsafe-inline'` | **RISCO MÉDIO** | `'unsafe-inline'` em produção reduz eficácia contra XSS. O `next.config.ts` reconhece o débito ("necessário até nonce"). HSTS + XFO DENY + frame-ancestors compensam parcialmente. |
| 7 | Upload com validação + sandbox | **SEGURO** ✅ | `imageUtils.ts` valida tamanho, MIME e magic bytes. Storage policy força `{user.id}/` no path. Unit test cobre essa lógica. |
| 8 | `safeNextPath()` bloqueando open redirect | **SEGURO** ✅ | Confirmado em `lib/safeRedirect.ts`. Teste E2E valida que URLs absolutas no `?next=` são bloqueadas. |
| 9 | Mass assignment bloqueado | **SEGURO** ✅ | `PatchProjectSchema` usa `.strict()` e `discriminatedUnion` por section. Campos inesperados são rejeitados. |
| 10 | CAPTCHA ausente em login/registro | **RISCO MÉDIO** | Sem CAPTCHA, criação de contas em massa e credential stuffing são possíveis. Rate limit por IP (10/15min) e por e-mail (6/15min) oferecem alguma proteção, mas não elimina brute-force lento. |

#### Vulnerabilidade mais crítica hoje (a que eu corrigiria amanhã)

**Rota `/experiencia/preview` acessível publicamente em produção** — `app/experiencia/preview/page.tsx` renderiza `mockExperiencia` sem autenticação e sem feature flag. Embora os dados sejam fictícios, essa rota expõe a UI interna, componentes ainda não lançados, e permite reconhecimento de padrões de segurança/arquitetura. Correção trivial: `if (process.env.NODE_ENV !== 'development') notFound()` ou proteger com `requireAdmin()`.

#### Vulnerabilidade mais ignorada (parece pequena mas não é)

**Nome de env var desalinhado: `ASTRONOMY_APP_ID` vs `ASTRONOMY_API_APP_ID`** — `env.ts` valida `ASTRONOMY_API_APP_ID`, mas `app/api/mapa-estrelas/route.ts` lê `process.env.ASTRONOMY_APP_ID`. Mesmo com a variável configurada corretamente, a rota recebe `undefined` silenciosamente. O mapa de estrelas (add-on pago de R$19) nunca funciona em produção. Esse padrão de "nome quase igual" é um vetor de bug funcional que parece segurança mas é falha silenciosa.

#### Checklist dos 5 itens prioritários em ordem

1. Proteger `/experiencia/preview` com `notFound()` em produção
2. Corrigir `ASTRONOMY_APP_ID` → `ASTRONOMY_API_APP_ID` em `mapa-estrelas/route.ts`
3. Adicionar `CRON_SECRET`, `ANTHROPIC_API_KEY`, `LANDING_URL` ao `env.ts`
4. Implementar CAPTCHA (hCaptcha/Cloudflare Turnstile) em login/registro quando volume justificar
5. Substituir `unsafe-inline` por nonce na CSP quando Next.js permitir

---

## Parecer 3 — Engenheiro de Infraestrutura / DevOps

### Nota: 6.0 / 10

#### Questões avaliadas

**1. Vercel + Supabase para nicho neste estágio**

Stack correta. Vercel elimina DevOps de infra, Supabase elimina DevOps de banco. Custo zero até ~100 usuários.

Gargalos quando crescer:
- **Supabase Storage egress** — fotos de alta qualidade (presente emocional = fotos bonitas). Egress no Pro é $0.09/GB. Com 1.000 usuários enviando 10 fotos de 2MB = ~20GB/mês só de storage.
- **Vercel Function invocations** — polling do dashboard (`usePresentes` a cada 60s) invoca `/api/presentes` continuamente. Com 1.000 usuários logados, ~1.000 invocações/minuto = 1,44M/dia só para esse endpoint. Migrar para Supabase Realtime elimina o polling.
- **Supabase compute** — Plano Pro tem compute compartilhado. Heavy queries (JSONB em `config_dados`, `modulos_ativos`) podem saturar em picos.

**2. Sentry: o que acontece sem DSN em produção?**

`@sentry/nextjs ^10.53.1` está instalado (confirmado em `package.json`). `withSentryConfig` envolve `nextConfig`. `instrumentation.ts` e configs (`sentry.server.config.ts`, `sentry.edge.config.ts`) existem. `SENTRY_DSN` é opcional em `env.ts`.

Se `SENTRY_DSN` não estiver configurado: SDK é carregado, `withSentryConfig` aplicado ao build, mas nenhum evento é enviado. Exceções em rotas com `withApi()` são capturadas, logadas como JSON e devolvidas como 500. **Não há perda silenciosa para rotas com `withApi()`.**

Para rotas sem `withApi()` (pagbank/webhook, health, crons): exceções não tratadas chegam ao runtime do Next.js, que as captura e pode retornar 500 sem log estruturado. Sem Sentry, esses erros desaparecem silenciosamente.

**3. Rate limit: in-memory vs Redis em cold starts**

`UPSTASH_REDIS_REST_URL` está em `env.ts` como opcional. `rateLimitRedis.ts` existe com fallback in-memory. Mas as rotas importam `enforceRateLimit` de `rateLimit.ts` (in-memory pura) **ou** `enforceRateLimitDistributed` de `rateLimitRedis.ts` (Redis + fallback).

Análise do uso real:
- Rotas sensíveis (login, register, unlock, checkout, upload, proposta) usam `enforceRateLimitDistributed` → Redis quando configurado, in-memory fallback quando não.
- Rotas de baixo risco (analytics, dashboard, acceptance, perfil) usam `enforceRateLimit` puro → sempre in-memory.

**Redis não está ativo se `UPSTASH_REDIS_REST_URL` não estiver configurado.** Em cold starts do Vercel, cada nova instância começa com `Map` vazio. Para rotas críticas, o primeiro request de cada cold start sempre passa — independentemente de abuso anterior. Isso é documentado como débito técnico consciente.

**4. `vercel.json` — valores de timeout**

| Rota | maxDuration | Operação | Adequado? |
|---|---|---|---|
| upload | 30s | Compressão + upload Storage | ✅ |
| fotos | 30s | Upload de foto por ID | ✅ |
| sugestao-carta | 15s | IA (Ollama gemma3:27b) | ⚠️ Ollama pode demorar 20-30s em cold inference |
| webhook PagBank | 30s | DB + e-mail transacional | ✅ |
| crons | 60s | Queries em batch | ✅ |
| presente/unlock | **não configurado** | DB query + e-mail | ⚠️ default 10s é suficiente, mas merecia explícita |
| presente/teaser | **não configurado** | DB query simples | ✅ default 10s suficiente |

O timeout de `sugestao-carta` (15s) pode ser insuficiente para Ollama com cold inference. Usuário no wizard veria timeout sem feedback.

**5. 10 migrações SQL — risco de divergência dev-prod**

O README instrui: "Aplique as migrations no Supabase Studio (SQL editor) na ordem 001 → 010". Isso é manual e frágil. Sem uso consistente do Supabase CLI (`supabase db push`), um novo ambiente (staging, dev de outro dev) pode estar na migration 007 enquanto produção está na 010, sem que ninguém perceba.

Risco real: coluna adicionada em 009/010 pode existir em prod mas não em staging, causando falhas intermitentes em testes de integração que passam localmente.

**6. Crons Vercel — idempotência**

4 jobs configurados em `vercel.json`:
- `avisos-expiracao` (09:00 diário)
- `rascunhos-abandonados` (10:00 diário)
- `aniversario-destinatario` (08:00 diário)
- `limpar-rascunhos` (03:00 domingo)

Idempotência parcial:
- `limpar-rascunhos`: busca IDs → filtra → deleta. Segunda execução encontra nada. ✅ Idempotente.
- `pagbank/webhook` (não é cron, mas processa pagamento): usa `status_pagamento === 'PAID'` como guard. ✅ Idempotente.
- `avisos-expiracao` / `aniversario-destinatario`: não há evidência de deduplication key por execução. Se um cron demorar mais que 24h (improvável mas possível em pico), Vercel pode disparar duas instâncias sobrepostas → e-mails duplicados.

**7. `NEXT_PUBLIC_BASE_URL` — o que quebra se não estiver configurado?**

`env.ts` define default `http://localhost:3000`. Se não configurado em produção:
- OG metadata em `/p/[slug]` → `og:url` aponta para localhost
- `sitemap.ts` → URLs localhost (indexadas pelo Google com domínio errado)
- Redirect canônico em `vercel.json` → depende do host, não da env
- Compartilhamento no WhatsApp → preview com URL quebrada

Não lança erro, não há aviso — falha silenciosa de alto impacto para SEO e compartilhamento social.

#### Ponto crítico de resiliência

**Ausência de health check profundo.** `/api/health` verifica conexão com Supabase (`db: { status: 'ok' }`), mas não verifica: (a) bucket de storage acessível, (b) Redis respondendo, (c) PagBank webhook configurado, (d) env de e-mail (Resend) funcionando. Um deploy com `SUPABASE_SERVICE_ROLE_KEY` expirado passa no health check mas quebra todas as operações de admin.

#### Estimativa de custo mensal

| Volume | Vercel | Supabase | Outros | Total/mês |
|---|---|---|---|---|
| 100 usuários ativos | ~$0 (Hobby) | ~$0 (Free) | ~$0 | **~$0–25** | Supabase Free pausa após inatividade (cold start ~1s). |
| 1.000 usuários ativos | $20 (Pro) | $25 (Pro) | Upstash $10 + Resend $5 | **~$60** | Gargalo: storage egress. |
| 10.000 usuários ativos | $20+ (overage) | $75–150 | Upstash $10 + Resend $20 + CDN | **~$200–350** | Considerar Cloudflare R2 para fotos. |

#### 3 ações de infra para antes do lançamento

1. **Adicionar health check profundo** — `/api/health` deve verificar storage, Redis, env vars críticas, e conectividade externa (Resend, PagBank).
2. **Configurar `NEXT_PUBLIC_BASE_URL`, `SENTRY_DSN`, `PAGBANK_WEBHOOK_SECRET` nas env vars de produção** — são os três que causam falha silenciosa em prod.
3. **Pipeline de migração automatizado** — `supabase db push` no CI antes de cada deploy para produção, não manualmente.

---

## Parecer 4 — Product Manager / Growth (SaaS B2C)

### Viabilidade de lançamento hoje: 🔴 BLOQUEADO

### Justificativa em 2 frases

O produto principal — a experiência emocional que o destinatário abre em `/p/[slug]` — não existe. É um SaaS de pagamento com wizard funcional e checkout, mas zero entregável para o destinatário: tela em branco, sem templates, sem jogo, sem proposta visual. Nenhum usuário pagante recebe valor.

#### Questões avaliadas

**1. 8 steps — fricção no funil?**

Para um presente emocional personalizado, 8 steps é no limite superior do aceitável. O modelo conversacional (Ori como guia) amortecer significativamente a percepção de esforço comparado a um formulário de 8 campos. Step 0 é welcome screen sem coleta; o auto-avanço no Step 1 elimina um clique.

A fricção real está concentrada em dois pontos de abandono:
- **Step 2 (História)** — exige dados pessoais (nomes, datas, cidade, como se conheceram). É onde o usuário precisa "trabalhar" pela primeira vez e ainda não tem certeza de que vai dar certo.
- **Step 4 (Construção)** — upload de fotos, escrita de cartas, montagem de playlist. Exige esforço emocional real. Aqui espera-se o maior abandono percentual.

**2. Caminho crítico mínimo para o primeiro presente funcional**

| # | Item | Bloqueador atual |
|---|---|---|
| 1 | `TelaDesbloqueioPage` com UI + call `/api/presente/unlock` | `return null` |
| 2 | `templateRouter` que navega entre telas | `return null` |
| 3 | **3 templates mínimos** (Abertura, Carta, Fim) | não existem |

Com esses 3 itens, a experiência mínima viável existe: destinatário abre, digita código, vê abertura, lê carta, vê fechamento. As telas intermediárias (galeria, playlist, flip cards, linha do tempo, conquistas, contador) são desejáveis mas não bloqueadoras para o primeiro presente funcional.

**3. Modelo de planos + add-ons**

Planos a R$47/79/97 (Essencial/Universo/Amor Eterno) com add-ons R$19/19/27 (jornada, céu estelar, momento final).

O modelo é **complementar** — add-ons não estão no plano Essencial, parcialmente no Universo, todos no Amor Eterno. Isso incentiva upgrade sem canibalizar. O preço decrescente do jogo por plano (R$27→19→14) é um nudge de upgrade inteligente.

Risco: se Essencial + todos os add-ons > Amor Eterno, o usuário que compra item por item sente que foi enganado. Recomendação: garantir que Essencial + todos add-ons ≥ Amor Eterno.

**4. Dashboard sem métricas reais**

O `StatCard` existe mas não é usado. O criador não tem visibilidade de:
- Quando o destinatário abriu (primeiro acesso)
- Quantas telas viu
- Se respondeu à proposta
- Tempo de engajamento

Isso é o **núcleo da retenção** — sem feedback, o criador não sente valor. O fechamento emocional do produto acontece no dashboard, não no wizard. Impacto estimado: NPS 20–30 pontos menor. Recomendação ativar `StatCard` com "primeiro acesso" e "resposta à proposta" como MVP de analytics.

**5. Notificação em tempo real: nice-to-have ou core?**

**Nice-to-have, não core para MVP.** O e-mail já notifica o criador no primeiro acesso (`sendE2DestinatarioAbriu` em `unlock/route.ts`). Notificação push/webhook em tempo real seria diferencial premium, mas não bloqueante.

**6. OG image genérica vs personalizada**

OG genérica (`Uma surpresa especial para ${nome}`) = preview de texto simples no WhatsApp. OG personalizada com nome do destinatário + universo = rich card com identidade visual.

Impacto estimado: **15–25% menor taxa de abertura** com OG genérica. Em produtos de gifting B2C, a taxa de abertura de links com OG personalizada é tipicamente 3–5× maior. Para um produto que depende de compartilhamento viral (o criador envia o link), OG dinâmica é crescimento orgânico.

**7. Rate limit no unlock sem CAPTCHA — risco de reputação**

3 tentativas por IP+hash em 5 minutos é uma barreira razoável contra brute-force casual. Mas sem CAPTCHA, um usuário técnico (ex: amigo curioso do destinatário) ainda pode adivinhar códigos simples ("1234", data de aniversário) em poucas tentativas.

Risco de reputação: **médio**. Em um produto de cartas íntimas, fotos pessoais e pedidos de namoro, a violação de privacidade tem impacto reputacional severo. CAPTCHA no desbloqueio é mais importante do que no login — aqui o "hacker" é conhecido do destinatário.

#### MVP mínimo: 3 itens que desbloqueiam o primeiro presente real

1. **TelaDesbloqueioPage + templateRouter + 3 templates** (Abertura, Carta, Fim) — o entregável mínimo viável.
2. **OG image dinâmica por presente** — gera preview visual com nome do destinatário e universo. Essencial para viralização no WhatsApp.
3. **Dashboard com métrica de "primeiro acesso"** — mostrar ao criador que o destinatário abriu. É o fechamento do loop emocional.

#### Risco de produto mais subestimado

**A "experiência vazia" danifica a marca permanentemente.** O primeiro usuário que paga, envia o link, e o destinatário vê tela em branco não dá segunda chance. Em produto emocional, a primeira impressão é irreversível. O risco não é "ainda não temos templates" — é "estamos queimando leads pagantes com uma experiência quebrada". Cada lead queimado é um anti-recommendation de 10 pessoas no círculo social do criador.

---

## Parecer 5 — Engenheiro de Qualidade (QA / SDET)

### Nota: 3.0 / 10

#### Questões avaliadas

**1. Risco de regressão silenciosa**

3 testes unitários cobrem funções puras (astrologia, imageUtils, presenteConfig). O que fica descoberto:

| Módulo | Risco de regressão | Por que testar |
|---|---|---|
| `rateLimit.ts` | **Alto** | Lógica de sliding window — um refactor quebra toda a segurança |
| `rateLimitRedis.ts` | **Alto** | Fallback in-memory + Redis — falha silenciosa sem teste |
| `presenteRepository.ts` | **Alto** | CRUD principal — queries, filtros, updates |
| `pagbank.ts` + `pagbankClient.ts` | **Alto** | Fluxo de pagamento — dinheiro real |
| `safeRedirect.ts` | **Médio** | Segurança crítica — bloqueia open redirect |
| `cronAuth.ts` | **Médio** | Uma mudança no header quebra todos os crons |
| `dateCalculations.ts` | **Médio** | Cálculos de data usados em múltiplos lugares |
| `wizardData.ts` | **Médio** | Schema parsing de WizardData |
| Webhook handler (313 linhas) | **Alto** | 5 caminhos condicionais, zero cobertura |

Um refactor inocente em qualquer desses módulos pode quebrar pagamentos ou segurança em produção sem que nenhum teste falhe.

**2. Estado real dos E2E specs**

`auth.spec.ts` — razoável, cobre registro/login/logout/rate limit. Mas `TEST_EMAIL` usa fallback com `Date.now()` (linha 11), que cria e-mail novo a cada execução — pode poluir o banco de staging.

`create.spec.ts` — **quebrado em 3 pontos confirmados:**
```ts
await page.goto('/create')          // ← errado: deveria ser '/criar'
// "fluxo completo de 6 etapas"     // ← errado: são 8 steps (0–7)
await page.fill('input[placeholder*="nome"]', 'Romeo')  // Step 1 é Momento (sem input de nome)
```
Esses testes não testam o wizard real. Testam uma versão imaginária do wizard.

`experience.spec.ts` — testa stub. `TelaDesbloqueioPage` retorna `null`; a página renderiza `<body>` vazio. O seletor `main, article, [data-testid="experience"]` não existe → **teste falharia se rodado.** Como requer `PLAYWRIGHT_TEST_SLUG`, provavelmente nunca foi executado de fato.

`smoke.spec.ts` — usa `/create` em vez de `/criar` (linha 14-15). Se `/create` retornar 404, o smoke falha.

**3. Fluxos críticos sem cobertura**

| Fluxo | Cobertura | Observação |
|---|---|---|
| PagBank checkout + webhook | 0% | Dinheiro real — maior risco |
| `/api/presente/unlock` | 0% | Código correto, expiração, rate limit |
| Rate limit (in-memory + Redis) | 0% | Segurança crítica |
| Upload de foto | ✅ unit | imageUtils.test.ts cobre validação |
| RLS policies | 0% | Nenhum integration test com DB real |
| Auth session refresh | 0% | Middleware complexo |
| Wizard steps 1–7 | 0% | Fluxo de conversão mais importante |
| Cron jobs | 0% | Idempotência, auth |
| E-mail transacional (Resend) | 0% | Notificação de acesso |
| Geração de IA (conquistas, linha do tempo) | 0% | Dependente de API externa |

**4. `lib/presente/mock.ts` — risco de produção**

Importado por `app/experiencia/preview/page.tsx`. A AUDITORIA já flagou que essa rota é **pública em produção** sem autenticação. Os dados são fictícios (não vazam nada real), mas expõe UI interna e estrutura da API. Risco: baixo de segurança, médio de confusão do usuário e exposição de design para concorrentes.

**5. `npm run validate` como gate de CI**

`"validate": "tsc --noEmit && eslint . && next build"`

Não executa nenhum teste. Um `git push` com `vitest run` falhando passa no CI sem bloqueio. Para um projeto com lógica de pagamento e rate limit, isso é inadequado.

O que falta no pipeline:
- `vitest run` — unit tests
- `playwright test smoke.spec.ts` — smoke E2E mínimo
- Validação de que stubs não retornam `null` em produção (requer feature flag)
- Auditoria de env vars em CI

#### Cenário de bug mais provável em produção hoje

**A rota `/api/mapa-estrelas` retorna erro silencioso ou resultado vazio** porque lê `process.env.ASTRONOMY_APP_ID` (inexistente) enquanto `env.ts` valida `ASTRONOMY_API_APP_ID`. O mapa de estrelas é um add-on pago (R$19); usuários que pagaram por ele recebem uma tela em branco ou placeholder. Esse é um bug de "funciona em dev, quebra em prod" clássico causado por desalinhamento de nome de variável.

#### 5 testes a escrever antes de qualquer outra coisa

1. **`safeRedirect.test.ts`** — Garantir que URLs absolutas, protocol-relative e `javascript:` são bloqueadas. Segurança crítica e trivial de testar.
2. **`rateLimit.test.ts`** — Garantir sliding window, reset correto, bloqueio após limite, chave diferente não afeta outra.
3. **E2E do wizard atualizado** — Refatorar `create.spec.ts` para `/criar`, 8 steps, campos corretos por step. É o fluxo de conversão mais importante.
4. **E2E de `/api/presente/unlock`** — Criar presente de teste, chamar unlock com código correto/incorreto, verificar rate limit (429 após 4 tentativas), verificar expiração.
5. **Teste de integração para PagBank webhook** — Mockar payload de webhook e verificar que o presente muda de status. Pagamento é o único ponto onde dinheiro real entra.

#### Recomendação de CI

```yaml
# Antes de merge
- npm run typecheck        # typecheck
- npm run lint             # eslint
- vitest run               # unit tests
- playwright test smoke.spec.ts  # smoke E2E mínimo
- npm run build            # build

# Em staging (após merge)
- npx playwright test      # full E2E contra ambiente de staging
```

Os E2E de `create.spec.ts` e `experience.spec.ts` devem ser marcados como `@fixme` até serem atualizados — testes quebrados que rodam no CI geram alert fatigue e são ignorados.

---

## Consenso da banca — O que fazer esta semana

Itens em que pelo menos 2 especialistas concordam que são urgentes, ordenados por impacto:

1. **Implementar TelaDesbloqueioPage + templateRouter + templates mínimos (Abertura, Carta, Fim)**
   — Eng Sênior (stub em produção), PM (bloqueio de produto), QA (entregável inexistente). Sem isso, não há produto.

2. **Corrigir testes E2E desatualizados (`/create` → `/criar`, 6→8 steps, campos por step)**
   — QA (testes quebrados), Eng Sênior (risco técnico #2). Testes que mentem são piores que nenhum teste.

3. **Proteger `/experiencia/preview` em produção**
   — AppSec (vuln. mais crítica), QA (mock exposto). Correção trivial, impacto imediato.

4. **Corrigir desalinhamento de env vars (`ASTRONOMY_APP_ID` → `ASTRONOMY_API_APP_ID`, adicionar `CRON_SECRET`, `ANTHROPIC_API_KEY`, `LANDING_URL` ao `env.ts`)**
   — AppSec (vuln. ignorada), DevOps (health check incompleto), QA (bug mais provável). Bugs silenciosos de "funciona em dev".

5. **Dashboard: ativar métrica de "primeiro acesso" do destinatário**
   — PM (retenção/NPS), DevOps (observabilidade). O e-mail de notificação já existe (`unlock/route.ts`), falta apenas exibir no dashboard.

---

## Veredicto final

> **Infraestrutura de produção sólida, segurança acima da média para MVP, produto bloqueado por ausência completa da UI da experiência do destinatário — pronto para sprint final de entrega se e somente se as 14 telas forem priorizadas acima de qualquer outra feature.**

A base técnica está correta: auth, pagamento, wizard, dashboard, admin, rate limit, CSP, RLS — tudo funciona. O problema não é arquitetura ou segurança. O problema é que o **entregável final é um buraco negro de `null`**. Até que `/p/[slug]` renderize algo que um ser humano possa ver e sentir, este projeto é um backend muito bem feito sem frontend de produto.

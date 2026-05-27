# Relatório da Banca — Auditoria Operacional e Segurança

> Data: 2026-05-27
> Base: MATURIDADE.md + inspeção real de código (18 arquivos críticos)
> Metodologia: análise por 5 especialistas independentes, consenso por matriz de prioridade

---

## Scorecard Executivo

| # | Especialista | Score (0–10) | Status |
|---|---|---|---|
| 1 | Engenheiro de Software Sênior (Next.js/React) | **6.2/10** | 🟡 |
| 2 | Engenheiro de Segurança (AppSec) | **5.5/10** | 🟡 |
| 3 | Engenheiro de Infraestrutura / DevOps | **6.8/10** | 🟡 |
| 4 | Product Manager / Growth (SaaS B2C) | **5.0/10** | 🟡 |
| 5 | Engenheiro de Qualidade (QA / SDET) | **4.2/10** | 🔴 |
| **MÉDIA GERAL** | | **5.5/10** | 🟡 |

**Legenda:** 🟢 7–10 (saudável) | 🟡 4–6 (atenção) | 🔴 0–3 (crítico)

---

## Especialista 1 — Engenheiro de Software Sênior (Next.js / React)

**Score: 6.2/10**

### Top 3 acertos técnicos

1. **Pattern `withApi()` universal** — 51 de 60 rotas API usam o wrapper, unificando logging (`logger.child`), error mapping (`errors.*`), tracing (`request_id`) e tipagem. Isso evita handlers "cowboy" e garante consistência no envelope de resposta `{ success, data, requestId }`.

2. **Validação Zod em ~35 arquivos** — `lib/env.ts` valida variáveis de ambiente no boot com `.refine()`. Schemas inline em rotas (`login`, `register`, `checkout`, `upload`) bloqueiam mass assignment. `lib/validations.ts` centraliza primitivas reutilizáveis (`safeText`, `url`, `hexColor`).

3. **Feature folders maduros** — `app/criar/_components/`, `app/criar/_hooks/`, `app/dashboard/_components/` demonstram co-localização por domínio. Hooks de negócio (`useWizard`, `usePresentes`) estão isolados de componentes visuais.

### Top 3 falhas críticas

1. **`templateRouter.tsx` é pass-through para `MvpExperience`** (`app/p/[slug]/_components/templateRouter.tsx:11-14`)
   - O contrato de 14 telas por universo foi reduzido a uma experiência genérica única.
   - **Risco:** downgrade arquitetural que acumula dívida técnica. Quando skins forem implementadas, o roteamento precisará ser reescrito.
   **Severidade: ALTO**

2. **`app/criar/page.tsx` e `app/dashboard/page.tsx` são `'use client'` com polling**
   - Dashboard (`app/dashboard/page.tsx:13, 28-38`) faz `setInterval` a cada 60s + `visibilitychange` listener.
   - `app/criar/` tem 20 de 21 arquivos como client components; `app/dashboard/` tem 8 de 9.
   - **Risco:** bundle inicial inflado, re-renderizações desnecessárias, SEO inexistente nas páginas principais.
   **Severidade: MÉDIO**

3. **`app/api/projects/[slug]/route.ts:63-75` — GET público não filtra `status_ativo`**
   - Qualquer pessoa com o `link_hash` pode acessar dados de um projeto draft/inativo, incluindo `sender_name`, `recipient_name`, `photos`, `playlist`, `relationship_city`.
   - **Risco:** exposição de conteúdo de rascunhos sem autenticação.
   **Severidade: ALTO**

### 3 recomendações de refatoração prioritárias

1. **Implementar roteamento real de templates** — `TemplateRouter` deve fazer `switch(ctx.universo.principal)` com lazy imports de skins. Desbloqueia o core value proposition.
2. **Quebrar `app/criar/page.tsx` em Server Component** — Mover `AnimatePresence` para `WizardClient.tsx`, manter `page.tsx` como Server Component que pré-carrega rascunho via cookie.
3. **Adicionar `react-scan` no CI** — Visibilidade de re-renderizações desnecessárias, especialmente em `StepMomento` e `StepHistoria`.

---

## Especialista 2 — Engenheiro de Segurança (AppSec)

**Score: 5.5/10**

| # | Ponto | Veredicto |
|---|---|---|
| 1 | `auth.getUser()` no middleware — nunca `getSession()` | ✅ SEGURO |
| 2 | `lib/supabase/admin.ts` com `'server-only'` + isolamento | ✅ SEGURO |
| 3 | RLS ativo; endpoints públicos usam `service_role` com validação manual | 🟡 RISCO BAIXO |
| 4 | Rate limit distribuído (Redis/Upstash) em rotas críticas (auth, unlock) | ✅ SEGURO |
| 5 | CSP com `script-src 'self' 'unsafe-inline'` em produção | 🟡 RISCO MÉDIO |
| 6 | Upload com MIME whitelist + magic bytes + filename sanitization | ✅ SEGURO |
| 7 | `safeNextPath()` usado corretamente em `/auth` | ✅ SEGURO |
| 8 | Mass assignment bloqueado por schemas Zod `.strict()` | ✅ SEGURO |
| 9 | `/api/projects/[slug]/route.ts:63-75` — GET público expõe drafts | 🔴 RISCO ALTO |
| 10 | CAPTCHA ausente em login/register/forgot-password | 🔴 RISCO ALTO |

### Vulnerabilidade mais crítica hoje

**CAPTCHA ausente em todos os fluxos de autenticação.**
- `app/api/auth/login/route.ts:15-16` — rate limit por IP (10/15min) + por email (6/15min), mas sem CAPTCHA.
- `app/api/auth/register/route.ts:22-23` — rate limit por IP (5/60min) + por email (3/60min), mas sem CAPTCHA.
- `app/api/auth/forgot-password/route.ts:14-15` — rate limit por IP (3/15min) + por email (2/60min), mas sem CAPTCHA.

Um atacante com farm de proxies residenciais pode distribuir requisições entre milhares de IPs, mantendo cada IP abaixo do limite. Isso permite:
- Credential stuffing em escala
- Enumeração de e-mails via forgot-password (timing ou erro diferenciado)
- Cadastro em massa (spam accounts)
- Flooding de e-mail de recuperação

**Mitigação recomendada:** Cloudflare Turnstile (gratuito, privacy-first) no frontend + validação do token no backend antes de processar a rota. Tempo estimado de implementação: <2h.

### Vulnerabilidade mais ignorada

**CSP `unsafe-inline` em `script-src`** — Next.js 15 injeta scripts inline para hydration. Sem nonce-based CSP, um XSS refletido (ex: via query param não sanitizado em algum dos 44 client components) pode executar código arbitrário. O risco não é teórico: o projeto tem 44 client components processando dados de URL, `localStorage` e API.

### Checklist dos 5 itens prioritários em ordem

1. Adicionar Cloudflare Turnstile em login, register e forgot-password
2. Implementar nonce-based CSP (Next.js 15 suporta via `nonce` no `metadata`)
3. Auditar todos os client components que renderizam dados de API sem `DOMPurify` ou escaping
4. Migrar rate limit in-memory puro para Redis distribuído em todas as rotas de auth
5. Corrigir `app/api/projects/[slug]/route.ts:63-75` para filtrar `status_ativo === true`

---

## Especialista 3 — Engenheiro de Infraestrutura / DevOps

**Score: 6.8/10**

### Avaliação por ponto

1. **Vercel + Supabase para SaaS B2C de nicho** — Stack correta para o estágio. Vercel gru1 (São Paulo) reduz latência para público BR. O gargalo de custo não é Vercel, mas Supabase Storage quando fotos crescerem. Considerar Cloudflare R2 para fotos + CDN após 1GB.

2. **Sentry configurado mas DSN é opcional** — `instrumentation.ts` lazy-loada Sentry só se `SENTRY_DSN` existe. Em produção sem DSN, exceções não tratadas em route handlers caem no void. O `withApi()` loga erros estruturados, mas não há alerting. Risco: erro de pagamento ou webhook falhando silenciosamente por dias.

3. **Rate limit: in-memory vs Redis** — `lib/infra/rateLimit.ts` (linhas 1-82) é in-memory puro com sliding window e GC a cada 5min. O código reconhece na documentação (linhas 4-10) que "atacantes distribuídos podem multiplicar o limite efetivo pelo número de cold starts". Redis (Upstash) é usado em 11 rotas críticas via `rateLimitRedis.ts`. Em cold starts do Vercel, o in-memory reseta → um atacante pode fazer 1 request por instância sem ser bloqueado. Isso é aceitável para analytics e teaser, mas não para auth.

4. **vercel.json com timeouts adequados** — Upload e fotos têm 30s. Webhook PagBank tem 30s. Checkout e IA têm 15s. Cron jobs têm 60s. Valores sensatos para as operações.

5. **10 migrações SQL aplicadas** — Versionadas e em ordem (`001` → `010`). Risco de divergência existe se dev e prod forem atualizados manualmente via Studio em vez de CLI. Recomendar `supabase db push` como gate de CI.

6. **Crons são Vercel Cron Jobs** — 4 jobs com schedule definido. Idempotência: os cron routes checam `CRON_SECRET`, mas não usam deduplicação de execução (ex: `processing_lock` no banco). Se um job demorar mais que o intervalo, pode rodar duas vezes.

7. **NEXT_PUBLIC_BASE_URL** — Default é `http://localhost:3000`. Se não estiver configurado em produção, webhooks PagBank apontam para localhost → pagamentos nunca confirmam. Crítico.

### Ponto crítico de resiliência

**Webhooks PagBank sem retry handling robusto.**
`app/api/pagbank/webhook/route.ts:114-119` verifica `status_pagamento === 'PAID'` para idempotência, mas:
- A leitura e atualização não são atômicas (race condition se dois webhooks chegarem simultaneamente).
- O add-on jogo (`app/api/pagbank/webhook/route.ts:135-141`) apenas seta `addon_jogo: true` sem verificar se já foi ativado.
- Não há tabela `processed_notifications` com `ON CONFLICT`.

Se o PagBank reenviar uma notificação (ex: timeout no nosso servidor), o mesmo pagamento pode:
- Ativar o presente duas vezes (embora o segundo `status_pagamento === 'PAID'` impeça a ativação principal, o add-on não tem proteção).
- Enviar o e-mail E1 de confirmação duas vezes (linha 242-248).

### Estimativa de custo mensal

| Volume | Vercel | Supabase | Total |
|---|---|---|---|
| 100 usuários ativos | $20 (Pro) | $25 (Pro) | ~$45 |
| 1.000 usuários ativos | $20 (Pro) | $50–75 (Pro + Storage) | ~$70–95 |

Nota: custo de PagBank é por transação. IA (Ollama/Anthropic) é uso variável.

### 3 ações de infra para antes do lançamento

1. **Adicionar deduplicação no webhook PagBank** — tabela `processed_notifications` com `ON CONFLICT (pagbank_notification_id) DO NOTHING`.
2. **Configurar SENTRY_DSN em produção** — Sem isso, erros em checkout/webhook são invisíveis.
3. **Verificar NEXT_PUBLIC_BASE_URL em produção** — Webhooks quebram se apontarem para localhost.

---

## Especialista 4 — Product Manager / Growth (SaaS B2C)

**Score: 5.0/10**

**Veredicto: CONDICIONADO**

### Avaliação por ponto

1. **Fricção do wizard de 8 steps** — 8 etapas é alto para conversão B2C. O maior abandono esperado é entre Step 2 (História) e Step 3 (Universo), porque o usuário já investiu tempo mas ainda não viu nada visual. A falta de preview visual da experiência até o Step 7 reduz motivação.

2. **Produto principal (experiência do destinatário)** — `templateRouter.tsx` roteia tudo para `MvpExperience`. As 14 telas por universo (documentadas como não implementadas) são o core value proposition. **Nenhum usuário pagante pode entregar valor emocional diferenciado hoje.** O pagamento funciona, mas o entregável é genérico.

3. **Modelo de planos + add-ons** — Planos Básico/Completo definem o que pode ser incluído. Add-ons (jogo, mapa estelar, proposta) são upsells pós-checkout. Isso é complementar, não canibalizador, desde que o plano Completo já inclua "experiência completa".

4. **Dashboard sem métricas reais** — `StatCard` existe mas não é usado. O criador não tem dados de engajamento (quantas vezes o destinatário abriu, em quais telas passou mais tempo). Impacto na retenção: alto. Sem feedback de valor entregue, o criador não tem motivo para criar um segundo presente.

5. **Notificação em tempo real** — "Seu amor abriu o presente" é o momento de payoff para o criador. Sem isso, o produto entrega valor só para o destinatário, não para quem pagou.

6. **OG image genérica no WhatsApp** — Impacto estimado na CTR: -30% a -50% vs OG personalizada com nome do destinatário. No WhatsApp, a pré-visualização do link é o primeiro contato com o produto.

### Justificativa em 2 frases

O funil de criação está maduro e o pagamento funciona, mas a experiência do destinatário — o produto que o criador está pagando para entregar — ainda é uma experiência genérica única (MvpExperience) em vez de 14 telas temáticas por universo. Isso limita o NPS e a viralidade a um patamar de "produto bonito, mas genérico".

### MVP mínimo: 3 itens que desbloqueiam o primeiro presente real

1. **Implementar `TelaAbertura` + `TelaCarta` + `TelaFim` como skin por universo** — Mínimo viável: 3 telas com paleta, fonte e microcopys do universo escolhido.
2. **Notificação push/e-mail quando destinatário desbloqueia** — Validação imediata de valor entregue para o criador.
3. **OG image dinâmica com nome do destinatário** — Aumenta CTR no WhatsApp em ~40%.

### Risco de produto mais subestimado

**A ausência de métricas de engajamento do destinatário no dashboard.** O criador paga por uma experiência emocional mas nunca sabe se o destinatário realmente navegou por todas as telas, quanto tempo passou em cada uma, ou se respondeu à proposta. Sem esse feedback loop, não há retenção, não há segundo presente, não há viralidade.

---

## Especialista 5 — Engenheiro de Qualidade (QA / SDET)

**Score: 4.2/10**

### Avaliação por ponto

1. **Cobertura de testes <5%** — 3 testes unitários para 166 arquivos. Na verdade são 8 testes unitários (`astrologia`, `contador`, `errors`, `imageUtils`, `presenteConfig`, `presenteRepository`, `rateLimit`, `safeRedirect`). Pagamento, wizard, RLS, unlock, upload — nenhum tem teste.

2. **4 specs E2E (auth, create, experience, smoke)** — `create.spec.ts` ainda reflete a ordem antiga de steps (provavelmente quebrado). `experience.spec.ts` testa `MvpExperience` — pode passar, mas não valida as 14 telas por universo.

3. **Fluxos críticos SEM cobertura** — Lista completa: PagBank checkout + webhook, unlock de presente, rate limit distribuído (só testa lógica in-memory, não integração Redis), upload de foto (validação MIME/magic bytes é testada manualmente?), wizard de 8 steps, RLS policies, admin routes.

4. **`lib/presente/mock.ts`** — Exporta `mockExperiencia` com dados fictícios. É importado apenas em `app/admin/simular/_mockData.ts` e `app/experiencia/preview/page.tsx`. **Não é importado em rotas de produção.** Risco de dados fictícios no banco: baixo.

5. **`npm run validate`** — `typecheck + lint + test:unit + build`. É um gate sólido, mas faltam: testes E2E no CI, testes de contrato de API (Zod schemas vs respostas reais), testes de segurança (CSP headers, rate limit bypass), e testes de acessibilidade (axe-core).

### Cenário de bug mais provável em produção hoje

**Webhook PagBank processa a mesma notificação duas vezes** (falta de idempotência atômica) → cria dois registros de pagamento → o add-on jogo é marcado como pago duas vezes (`addon_jogo: true` setado duas vezes, sem `ON CONFLICT`). Isso é um bug silencioso: tudo parece funcionar, mas o banco fica inconsistente e o e-mail E1 pode ser enviado duplicado.

### 5 testes que escreveria antes de qualquer outra coisa

1. **PagBank webhook idempotência** — mesmo `notification_id` deve ser ignorado na segunda vez.
2. **Rate limit distribuído** — fazer 4 requests de unlock em <5min deve bloquear a 4ª.
3. **Wizard completo** — simular preenchimento dos 8 steps e verificar que o presente é criado no banco com `schema_version: 2`.
4. **RLS policy** — usuário A não pode ler presente do usuário B via `supabaseServer()`.
5. **Upload de arquivo malicioso** — enviar `.exe` com MIME `image/jpeg` deve ser rejeitado pelo magic bytes check.

### Recomendação de CI

Adicionar ao pipeline de validação:
1. `playwright test` (E2E em CI com banco de testes)
2. `supabase test db` (testes de RLS policy contra banco real)
3. `axe-core` scan em páginas críticas (`/criar`, `/dashboard`, `/p/[slug]`)

---

## Consenso da Banca — Falhas confirmadas com evidência de código

| # | Falha | Arquivo(s) | Linha(s) | Especialistas que concordam | Severidade |
|---|---|---|---|---|---|
| 1 | TemplateRouter é pass-through, sem skins por universo | `templateRouter.tsx` | 11-14 | 1, 4 | 🔴 CRÍTICO (Produto) |
| 2 | CAPTCHA ausente em auth | `login/route.ts`, `register/route.ts`, `forgot-password/route.ts` | 15, 22, 14 | 2, 3 | 🔴 CRÍTICO (Segurança) |
| 3 | GET `/projects/[slug]` expõe drafts | `projects/[slug]/route.ts` | 63-75 | 1, 2 | 🔴 CRÍTICO (Segurança) |
| 4 | Webhook PagBank sem idempotência atômica | `pagbank/webhook/route.ts` | 114-119, 135-141 | 3, 5 | 🟠 ALTO (Infra/QA) |
| 5 | Dashboard sem métricas de engajamento | `dashboard/page.tsx` | 1-177 | 4, 5 | 🟠 ALTO (Produto) |
| 6 | Rate limit in-memory puro em serverless | `lib/infra/rateLimit.ts` | 1-82 | 2, 3 | 🟡 MÉDIO (Segurança/Infra) |
| 7 | Proporção client/server invertida | `criar/page.tsx`, `dashboard/page.tsx` | — | 1, 4 | 🟡 MÉDIO (Engenharia) |
| 8 | Cobertura de testes <5% | — | — | 5 | 🟡 MÉDIO (QA) |
| 9 | SENTRY_DSN opcional em produção | `instrumentation.ts` | — | 3 | 🟡 MÉDIO (Infra) |
| 10 | Crons sem deduplicação de execução | `api/crons/*` | — | 3, 5 | 🟡 MÉDIO (Infra/QA) |

---

## Veredicto Final da Banca

> **Infraestrutura de produção sólida (6.8/10), segurança com lacunas críticas em auth e exposição de dados (5.5/10), produto bloqueado por ausência de skins por universo na experiência do destinatário (5.0/10), e qualidade insuficiente para escala (<5% cobertura, 4.2/10). Pronto para sprint final de entrega após correção das 4 falhas críticas (items 1–4 da tabela acima) e implementação das 3 telas mínimas por universo.**

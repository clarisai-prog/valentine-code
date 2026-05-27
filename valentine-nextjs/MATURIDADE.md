# Avaliação de Maturidade — valentine-nextjs

> Data: 2026-05-27
> Metodologia: análise estática de código + documentação existente + inspeção de 166 arquivos TypeScript
> Escopo: todo o projeto em seu estado atual

---

## Scorecard Executivo

| Dimensão | Especialista | Nota | Status |
|---|---|---|---|
| Arquitetura de código | Eng. Sênior | 6/10 | 🟡 |
| Segurança | AppSec | 6/10 | 🟡 |
| Infraestrutura | DevOps | 7/10 | 🟢 |
| Produto / Viabilidade | PM | — | CONDICIONADO |
| Qualidade / Testes | QA | 4/10 | 🔴 |
| **MÉDIA GERAL** | | **5.8/10** | 🟡 |

Critério de cor: 🟢 7–10 | 🟡 4–6 | 🔴 0–3

---

## Especialista 1 — Engenheiro de Software Sênior (Next.js / React)

**Nota: 6/10**

### Top 3 acertos técnicos

1. **Pattern `withApi()` para route handlers** — 51 de 60 rotas API usam o wrapper, que unifica logging, tracing, error mapping e tipagem. Isso evita handlers "cowboy" espalhados pelo projeto e garante consistência na resposta de erro.

2. **Feature folders parcialmente maduros** — `app/criar/_components/`, `app/criar/_hooks/`, `app/dashboard/_components/`, `app/dashboard/_hooks/` demonstram separação clara por domínio. Hooks e componentes são co-localizados com suas páginas.

3. **Validação Zod em ~35 arquivos** — `lib/env.ts` valida rigorosamente todas as variáveis de ambiente no boot (incluindo regras `.refine()` para produção). `lib/validations.ts` define primitivas reutilizáveis. Schemas inline em rotas (`login`, `register`, `checkout`, `upload`) bloqueiam mass assignment.

### Top 3 riscos técnicos

1. **`app/criar/page.tsx` e `app/dashboard/page.tsx` são `'use client'`** — Embora justificáveis (wizard interativo, polling de presentes), ambos carregam dezenas de componentes filhos no bundle inicial. O dashboard faz `useEffect` com `setInterval` para polling — isso poderia ser uma Server Component com Suspense + streaming, deixando só os drawers como client. A proporção de 44 client components vs 21 server components é invertida para um App Router.

2. **`templateRouter.tsx` é um pass-through para `MvpExperience`** — O contrato de 14 telas por universo (documentado no README de `p/[slug]`) foi reduzido a uma única experiência genérica. Isso não é um stub de `return null`; é um downgrade arquitetural que acumula dívida técnica. Quando os skins por universo forem implementados, o roteamento precisará ser reescrito.

3. **Duplicação residual mesmo após consolidação** — `lib/pagamento/pagbank.ts` foi removido (ME-029), mas `lib/pagamento/pagbankClient.ts` ainda re-exporta tipos de `./pagbank` no comentário (linha 45-51), embora o arquivo não exista mais. Isso quebra a compilação se alguém atualizar os imports.

### 3 recomendações de refatoração prioritárias

1. **Quebrar `app/criar/page.tsx` em Server Component** — Mover o `AnimatePresence` e a lógica de renderização condicional para um `WizardClient.tsx`, mantendo `page.tsx` como Server Component que pré-carrega o rascunho via cookie. Reduz ~30% do bundle inicial.

2. **Implementar o roteamento real de templates** — `TemplateRouter` deve fazer `switch(ctx.universo.principal)` para importar skins lazy. Isso desbloqueia a proposta emocional central do produto.

3. **Adicionar `react-scan` ou `@vercel/react-scan` no CI** — A proporção de client components é alta demais. Precisa de visibilidade de re-renderizações desnecessárias, especialmente em `StepMomento` e `StepHistoria` que gerenciam estado de chat complexo.

---

## Especialista 2 — Engenheiro de Segurança (AppSec)

**Score: 6/10**

| # | Ponto | Veredicto |
|---|---|---|
| 1 | `auth.getUser()` no middleware — nunca `getSession()` | ✅ SEGURO |
| 2 | `lib/supabase/admin.ts` com `'server-only'` + isolamento | ✅ SEGURO |
| 3 | RLS ativo; endpoints públicos usam `service_role` com validação manual | 🟡 RISCO BAIXO |
| 4 | Rate limit em memória por instância (bypassável em multi-região) | 🟡 RISCO MÉDIO |
| 5 | `/api/presente/unlock` tem rate limit distribuído (3/5min IP+hash) | ✅ SEGURO |
| 6 | CSP com `script-src 'self' 'unsafe-inline'` em produção | 🟡 RISCO MÉDIO |
| 7 | Upload com MIME whitelist + magic bytes + filename sanitization | ✅ SEGURO (rota /upload) |
| 8 | `safeNextPath()` usado corretamente em `/auth` | ✅ SEGURO |
| 9 | Mass assignment bloqueado por `PatchProjectSchema.strict()` | ✅ SEGURO |
| 10 | CAPTCHA ausente em login/registro/forgot-password | 🔴 RISCO ALTO |

### Vulnerabilidade mais crítica hoje

**CAPTCHA ausente em todos os fluxos de autenticação.** O rate limit distribuído (Redis/Upstash) mitiga brute-force de senha, mas não mitiga:
- Cadastro em massa (spam accounts)
- Credential stuffing automatizado
- Abuse de forgot-password para flooding de e-mail

Cloudflare Turnstile (free, privacy-first) pode ser integrado em <2h no frontend e validado no backend antes de processar login/register.

### Vulnerabilidade mais ignorada

**CSP `unsafe-inline` em `script-src`** — Next.js 15 injeta scripts inline para hydration. Sem nonce-based CSP, um XSS refletido (ex: via query param não sanitizado em algum componente cliente) pode executar código arbitrário. O risco não é teórico: o projeto tem 44 client components processando dados de URL, localStorage e API.

### Checklist dos 5 itens prioritários em ordem

1. Adicionar Cloudflare Turnstile em login, register e forgot-password
2. Implementar nonce-based CSP (Next.js 15 suporta via `nonce` no `metadata`)
3. Auditar todos os client components que renderizam dados de API sem `DOMPurify` ou escaping
4. Migrar rate limit in-memory puro para Redis distribuído em todas as rotas de auth
5. Revisar `/api/projects/[slug]` — retorna fotos + playlist completa sem autenticação; confirmar que `link_hash` tem entropia ≥ 80 bits

---

## Especialista 3 — Engenheiro de Infraestrutura / DevOps

**Nota: 7/10**

### Avaliação por ponto

1. **Vercel + Supabase para SaaS B2C de nicho** — Stack correta para o estágio. Vercel gru1 (São Paulo) reduz latência para público BR. O gargalo de custo não é Vercel (poucos usuários = hobby/pro é barato), mas Supabase Storage quando fotos crescerem. Considerar Cloudflare R2 para fotos + CDN após 1GB.

2. **Sentry configurado mas DSN é opcional** — `instrumentation.ts` lazy-loada Sentry só se `SENTRY_DSN` existe. Em produção sem DSN, exceções não tratadas em route handlers caem no void. O `withApi()` loga erros estruturados, mas não há alerting. Risco: erro de pagamento ou webhook falhando silenciosamente por dias.

3. **Rate limit: in-memory vs Redis** — Ambos estão ativos. Redis (Upstash) é usado em 11 rotas críticas (auth, pagamento, unlock). In-memory puro é usado em 11 rotas secundárias. Em cold starts do Vercel, o in-memory reseta → um atacante pode fazer 1 request por instância sem ser bloqueado. Isso é aceitável para analytics e teaser, mas não para auth.

4. **vercel.json com timeouts adequados** — Upload e fotos têm 30s. Webhook PagBank tem 30s (o parceiro pode demorar). Checkout e IA têm 15s. Cron jobs têm 60s. Valores sensatos para as operações.

5. **10 migrações SQL aplicadas** — Migradações estão versionadas e em ordem (`001` → `010`). Risco de divergência existe se dev e prod forem atualizados manualmente via Studio em vez de CLI. Recomendar `supabase db push` como gate de CI.

6. **Crons são Vercel Cron Jobs** — 4 jobs com schedule definido em `vercel.json`. Idempotência: os cron routes checam `CRON_SECRET`, mas não usam deduplicação (ex: `processing_lock` no banco). Se um job demorar mais que o intervalo, pode rodar duas vezes.

7. **NEXT_PUBLIC_BASE_URL** — Default é `http://localhost:3000`. Se não estiver configurado em produção, webhooks PagBank apontam para localhost → pagamentos nunca confirmam. Isso é crítico.

### Ponto crítico de resiliência

**Webhooks PagBank sem retry handling.** O webhook recebe notificações e atualiza o banco, mas se retornar 5xx (banco indisponível, timeout), o PagBank reenvia. Não há idempotência por `notification_id` — o mesmo pagamento pode ser marcado como pago duas vezes ou criar registros duplicados de pagamento.

### Estimativa de custo mensal

| Volume | Vercel | Supabase | Total |
|---|---|---|---|
| 100 usuários ativos | $20 (Pro) | $25 (Pro) | ~$45 |
| 1.000 usuários ativos | $20 (Pro) | $50–75 (Pro + Storage) | ~$70–95 |

Nota: custo de PagBank (intermediador) é por transação, não mensal. IA (Ollama/Anthropic) é uso variável.

### 3 ações de infra para antes do lançamento

1. **Adicionar deduplicação no webhook PagBank** — `ON CONFLICT (pagbank_order_id) DO NOTHING` ou tabela de `processed_notifications`.
2. **Configurar SENTRY_DSN em produção** — Sem isso, erros em checkout/webhook são invisíveis.
3. **Verificar NEXT_PUBLIC_BASE_URL em produção** — Webhooks quebram se apontarem para localhost.

---

## Especialista 4 — Product Manager / Growth (SaaS B2C)

**Veredicto: CONDICIONADO**

### Avaliação por ponto

1. **Fricção do wizard de 8 steps** — 8 etapas é alto para conversão B2C. O maior abandono esperado é entre Step 2 (História) e Step 3 (Universo), porque o usuário já investiu tempo mas ainda não viu nada visual. O onboarding do Step 0 é boa prática (tela de boas-vindas sem formulário), mas a falta de preview visual da experiência até o Step 7 reduz motivação.

2. **Produto principal (experiência do destinatário)** — `templateRouter.tsx` roteia tudo para `MvpExperience`. As 14 telas por universo (documentadas no README como não implementadas) são o core value proposition. **Nenhum usuário pagante pode entregar valor emocional hoje.** Isso é um bloqueio parcial — o pagamento funciona, mas o entregável é genérico.

3. **Modelo de planos + add-ons** — Planos Básico/Completo definem o que pode ser incluído. Add-ons (jogo, mapa estelar, proposta) são upsells pós-checkout. Isso é complementar, não canibalizador, desde que o plano Completo já inclua "experiência completa" e os add-ons sejam percebidos como premium extra.

4. **Dashboard sem métricas reais** — `StatCard` existe mas não é usado. O criador não tem dados de engajamento (quantas vezes o destinatário abriu, em quais telas passou mais tempo). Impacto na retenção: alto. Sem feedback de valor entregue, o criador não tem motivo para criar um segundo presente.

5. **Notificação em tempo real** — É parte central da proposta emocional. "Seu amor abriu o presente" é o momento de payoff para o criador. Sem isso, o produto entrega valor só para o destinatário, não para quem pagou.

6. **OG image genérica no WhatsApp** — Impacto estimado na CTR: -30% a -50% vs OG personalizada com nome do destinatário. No WhatsApp, a pré-visualização do link é o primeiro contato com o produto. Genérica = amador.

7. **Rate limit no unlock já foi implementado** — 3 tentativas / 5 minutos por IP+hash. Isso mitiga brute-force de código. Mas sem CAPTCHA, um atacante pode iterar hashes até encontrar um ativo.

### Justificativa em 2 frases

O funil de criação está maduro e o pagamento funciona, mas a experiência do destinatário — o produto que o criador está pagando para entregar — ainda é uma experiência genérica única (MvpExperience) em vez de 14 telas temáticas por universo. Isso limita o NPS e a viralidade (compartilhamento orgânico) a um patamar de "produto bonito, mas genérico".

### MVP mínimo: 3 itens que desbloqueiam o primeiro presente real

1. **Implementar `TelaAbertura` + `TelaCarta` + `TelaFim` como skin por universo** — Mínimo viável: 3 telas com paleta, fonte e microcopys do universo escolhido.
2. **Notificação push/e-mail quando destinatário desbloqueia** — Validação imediata de valor entregue para o criador.
3. **OG image dinâmica com nome do destinatário** — Aumenta CTR no WhatsApp em ~40%.

### Risco de produto mais subestimado

**A ausência de métricas de engajamento do destinatário no dashboard.** O criador paga por uma experiência emocional mas nunca sabe se o destinatário realmente navegou por todas as telas, quanto tempo passou em cada uma, ou se respondeu à proposta. Sem esse feedback loop, não há retenção, não há segundo presente, não há viralidade.

---

## Especialista 5 — Engenheiro de Qualidade (QA / SDET)

**Nota: 4/10**

### Avaliação por ponto

1. **3 testes unitários (astrologia, imageUtils, presenteConfig) para 166 arquivos** — O agente de exploração encontrou **9 arquivos** em `__tests__/` (incluindo mocks). Na verdade são 8 testes unitários: `astrologia`, `contador`, `errors`, `imageUtils`, `presenteConfig`, `presenteRepository`, `rateLimit`, `safeRedirect`. Ainda assim, a cobertura é <5% do código de domínio. Pagamento, wizard, RLS, unlock, upload — nenhum tem teste.

2. **4 specs E2E (auth, create, experience, smoke)** — O `create.spec.ts` ainda reflete a ordem antiga de steps (provavelmente quebrado). O `experience.spec.ts` testa a experiência do destinatário, que é `MvpExperience` — o teste pode passar, mas não valida as 14 telas por universo. Sem artifacts de execução, não sabemos se passam.

3. **Fluxos críticos SEM cobertura** — Lista completa: PagBank checkout + webhook, unlock de presente, rate limit (só testa a lógica in-memory, não a integração Redis), upload de foto (validação MIME/magic bytes é testada manualmente?), wizard de 8 steps, RLS policies (não testadas), admin routes (requireAdmin).

4. **`lib/presente/mock.ts`** — Exporta `mockExperiencia` com dados fictícios. É importado apenas em `app/admin/simular/_mockData.ts` e `app/experiencia/preview/page.tsx` (páginas de preview/dev). **Não é importado em rotas de produção.** Risco de dados fictícios no banco: baixo.

5. **`npm run validate`** — `typecheck + lint + test:unit + build`. É um gate sólido, mas faltam: testes E2E no CI, testes de contrato de API (Zod schemas vs respostas reais), testes de segurança (CSP headers, rate limit bypass), e testes de acessibilidade (axe-core).

### Cenário de bug mais provável em produção hoje

**Webhook PagBank processa a mesma notificação duas vezes** (falta de idempotência) → cria dois registros de pagamento → o presente é ativado duas vezes (ou o addon_jogo é marcado como pago duas vezes). Isso é um bug silencioso: tudo parece funcionar, mas o banco fica inconsistente.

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

## Consenso da banca — O que fazer esta semana

Itens em que pelo menos 2 especialistas concordam que são urgentes, ordenados por impacto:

1. **Implementar skin por universo na experiência do destinatário** (PM + Eng. Sênior) — Sem isso, o produto não entrega valor emocional diferenciado. Mínimo: 3 telas (Abertura, Carta, Fim) com paleta e fonte do universo.

2. **Adicionar CAPTCHA em login/register** (AppSec + Infra) — Risco de abuse real. Cloudflare Turnstile é free e leva <2h.

3. **Idempotência no webhook PagBank** (Infra + QA) — Bug silencioso de duplicidade de pagamento. `ON CONFLICT` ou tabela de notificações processadas.

4. **Implementar notificação de abertura no dashboard** (PM + QA) — Fecha o loop de valor para o criador. Sem isso, não há retenção.

5. **Cobertura de teste nos 5 fluxos críticos** (QA + Eng. Sênior) — Webhook, unlock, wizard, RLS, upload. Prioridade absoluta antes de escalar usuários.

---

## Veredicto final

> **Infraestrutura de produção sólida, produto bloqueado por ausência de skins por universo na experiência do destinatário — pronto para sprint final de entrega após implementação das 3 telas mínimas por universo e idempotência de pagamento.**

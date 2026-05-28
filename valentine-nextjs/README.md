# Valentine SaaS

Plataforma para criar experiências românticas personalizadas e compartilháveis.

## Stack

- **Framework**: Next.js 15 (App Router, RSC, route handlers)
- **Runtime**: Node 20+
- **UI**: React 19, Tailwind CSS 3, Framer Motion 11
- **Auth/DB/Storage**: Supabase (Postgres 15 + Auth + Storage)
- **Validação**: Zod
- **Deploy**: Vercel (região `gru1`)

## Estrutura

```
valentine-nextjs/
│
├── app/                          # Next.js App Router
│   ├── api/                      # Route handlers — todas usam withApi()
│   │   ├── auth/                 # login, registro, logout, perfil, senha, export
│   │   ├── admin/                # dashboard, projetos, usuários, pagamentos
│   │   ├── presentes/            # CRUD de presentes e fotos
│   │   ├── presente/             # teaser público, unlock, e-mail destinatário
│   │   ├── wizard/etapa-1-5/     # persistência de cada etapa do wizard
│   │   ├── mercadopago/          # checkout Orders API v1, webhook, 3DS
│   │   ├── pagbank/              # legado (mantido para referência)
│   │   ├── cupom/                # validação e aplicação de cupons
│   │   ├── crons/                # jobs automáticos (aniversário, expiração, rascunhos)
│   │   ├── jogo/                 # estado e progresso do mini-game
│   │   └── [outros]              # upload, mapa-estrelas, analytics, saúde, mensagens
│   ├── admin/                    # páginas admin (protegidas por requireAdmin)
│   │   ├── configuracoes/        # configurações gerais
│   │   ├── pagamentos/           # listagem de pagamentos, webhooks, export CSV
│   │   ├── projetos/[id]/        # detalhe de projeto
│   │   └── usuarios/[id]/        # detalhe de usuário
│   ├── comprovante/[id]/         # comprovante de pagamento (print-friendly)
│   ├── auth/                     # login, callback OAuth, redefinir senha
│   ├── criar/                    # wizard de criação (8 steps: 0–7)
│   │   ├── _components/          # WizardShell, Header, Ori, steps 0–7, PreviewVivo
│   │   └── _hooks/               # useWizard
│   ├── dashboard/                # painel do criador
│   │   ├── _components/          # PresenteAtelierCard, Drawers, Sidebar, etc.
│   │   └── _hooks/               # usePresentes, usePresenteEdit
│   ├── experiencia/preview/      # simulador interno da experiência (dev only)
│   ├── p/[slug]/                 # experiência pública do destinatário
│   │   ├── _components/          # TelaDesbloqueioPage, templateRouter
│   │   │   └── templates/        # context.tsx + 7 telas (parcial — 14 planejadas)
│   │   └── _hooks/               # hooks específicos da experiência
│   ├── privacy/ + terms/         # páginas legais
│   ├── layout.tsx                # root layout (NavBar + CookieBanner)
│   ├── error.tsx + global-error.tsx
│   ├── robots.ts + sitemap.ts
│   └── loading.tsx + not-found.tsx
│
├── components/
│   ├── admin/                    # AdminNav, AdminProjectActions
│   ├── layout/                   # NavBar, CookieBanner, Toast (usados no root layout)
│   ├── shared/                   # TypewriterText, UniversoProvider (2+ features)
│   └── ui/                       # primitivos: Button, Card, Badge, TildaIcon, Polaroid…
│
├── hooks/                        # hooks globais (usados em 2+ features)
│   ├── useAuth.ts                # auth client-side
│   ├── useAstrologia.ts          # cálculo de signos
│   ├── useConversationFlow.ts    # fluxo de conversa com Ori
│   ├── useOriReacoes.ts          # reações contextuais do Ori
│   ├── useProfile.ts             # dados do perfil (global — usado em dashboard e wizard)
│   ├── useUpload.ts              # upload genérico
│   └── useUploadFoto.ts          # upload de foto com validação
│
│   # hooks migrados para features:
│   # useWizard     → app/criar/_hooks/useWizard.ts
│   # usePresentes  → app/dashboard/_hooks/usePresentes.ts
│   # usePresenteEdit → app/dashboard/_hooks/usePresenteEdit.ts
│
├── lib/
│   ├── supabase/
│   │   ├── admin.ts              # service_role — singleton cacheado, server-only
│   │   ├── server.ts             # anon key — per-request, cookies SSR
│   │   └── browser.ts            # anon key — singleton browser (NEXT_PUBLIC_*)
│   ├── auth/
│   │   ├── auth.ts               # getCurrentUser / requireUser / requireAdmin
│   │   └── authRepository.ts     # upsert e leitura de perfis
│   ├── presente/
│   │   ├── presenteRepository.ts # CRUD de presentes e pagamentos
│   │   ├── presenteConfig.ts     # preços, limites por plano, add-ons
│   │   ├── getPresente.ts        # leitura com cache por tag
│   │   ├── wizardData.ts         # tipos e schema WizardData
│   │   ├── types.ts              # ExperienciaData, PresenteRow, FotoRow, PlaylistItemRow
│   │   ├── mock.ts               # mockExperiencia para preview/dev
│   │   ├── contador.ts           # textos do contador regressivo
│   │   └── modoDestino.ts        # lógica do modo destino
│   ├── pagamento/
│   │   ├── pagbank.ts            # integração PagBank (ordens, pix)
│   │   ├── pagbankClient.ts      # client HTTP PagBank
│   │   ├── pagbankConfig.ts      # config sandbox/produção
│   │   ├── cupomService.ts       # aplicação e registro de cupons
│   │   └── subscriptionRepository.ts # planos e assinaturas
│   ├── infra/
│   │   ├── rateLimit.ts          # sliding window em memória
│   │   ├── rateLimitRedis.ts     # distribuído via Upstash (fallback in-memory)
│   │   ├── email.ts              # templates e envio via Resend
│   │   ├── imageUtils.ts         # validação e compressão de imagens
│   │   ├── fotoUrl.ts            # helper de URL pública do Storage
│   │   ├── dateCalculations.ts   # cálculos de datas e contadores
│   │   └── utils.ts              # cn() — utilitário de classes Tailwind
│   ├── universos/
│   │   ├── index.ts              # UNIVERSOS[], getUniverso(), ConfigUniverso
│   │   └── astrologia.ts         # calcularSigno(), InfoSigno
│   ├── ori/
│   │   └── oriReacoes.ts         # mapa de reações do mascote Ori por etapa
│   ├── prompts/
│   │   └── carta.ts              # prompt de IA para sugestão de carta
│   ├── apiHandler.ts             # withApi(): logger + tracing + error mapping
│   ├── apiClient.ts              # fetch browser: retry, timeout, envelope de erro
│   ├── env.ts                    # validação Zod do process.env no boot
│   ├── errors.ts                 # ApiError tipada + factory errors.*
│   ├── logger.ts                 # JSON estruturado em prod, pretty em dev
│   ├── db-types.ts               # tipos gerados do schema Supabase
│   ├── brand.ts                  # tokens de marca (cores, fontes, sombras)
│   ├── cacheTags.ts              # tags para revalidação por slug/user
│   ├── cronAuth.ts               # validação do CRON_SECRET
│   ├── projectSchema.ts          # schemas Zod para projetos (discriminated union)
│   ├── validations.ts            # schemas Zod compartilhados
│   ├── safeRedirect.ts           # bloqueia open redirect no ?next=
│   ├── slug.ts                   # geração de slugs
│   └── http.ts                   # getClientIp()
│
├── __tests__/
│   └── lib/                      # testes unitários (Vitest + jsdom)
│       ├── astrologia.test.ts
│       ├── imageUtils.test.ts
│       └── presenteConfig.test.ts
│
├── tests/
│   ├── e2e/                      # testes E2E (Playwright)
│   │   ├── auth.spec.ts
│   │   ├── create.spec.ts
│   │   ├── experience.spec.ts
│   │   └── smoke.spec.ts
│   └── fixtures/
│       └── auth.fixture.ts
│
├── scripts/                      # scripts CLI (setup PagBank, seed, migrate)
│
├── supabase/                     # Supabase CLI — NÃO confundir com lib/supabase/
│   └── migrations/               # 16 migrações SQL em ordem (001 → 016)
│       ├── 001_init.sql
│       ├── 002_hardening.sql
│       ├── 003_pagbank.sql
│       ├── 004_new_sections.sql
│       ├── 005_admin.sql
│       ├── 006_amori_schema.sql
│       ├── 007_amori_plans.sql
│       ├── 008_indexes.sql
│       ├── 009_wizard_v2.sql
│       ├── 010_wizard_v2_colunas.sql
│       ├── 011_processed_notifications.sql
│       ├── 012_cupons.sql
│       ├── 013_pagamentos_cupom.sql
│       ├── 014_atualiza_metodo_check.sql
│       ├── 015_cupom_atomic.sql
│       └── 016_rename_gateway_raw.sql
│
├── middleware.ts                 # refresh automático de sessão + proteção de rotas
├── instrumentation.ts            # hook Sentry/OTel (Node)
├── instrumentation-client.ts     # hook Sentry/OTel (browser)
├── sentry.server.config.ts       # config Sentry lado servidor
├── sentry.edge.config.ts         # config Sentry edge
├── next.config.ts                # CSP, security headers, image domains
├── tailwind.config.ts            # tokens de design sincronizados com brand.ts
├── vitest.config.ts              # unit tests em __tests__/
└── playwright.config.ts          # E2E em tests/e2e/
```

> **`supabase/` vs `lib/supabase/`**: a pasta `supabase/` na raiz pertence ao
> Supabase CLI e contém migrations e `config.toml`. A pasta `lib/supabase/`
> contém os clientes TypeScript (`admin`, `server`, `browser`) usados pela aplicação.

## Setup

```bash
npm install
# crie .env.local com as variáveis obrigatórias (ver tabela abaixo)
# ou use o .env.local existente (valores de build local apenas)
npm run dev
```

Aplique as migrações no Supabase Studio (SQL editor) na ordem `001 → 013`.

## Scripts

| Comando            | Descrição                                                                          |
| ------------------ | ---------------------------------------------------------------------------------- |
| `npm run dev`      | Servidor de desenvolvimento                                                        |
| `npm run build`    | Build de produção                                                                  |
| `npm run start`    | Sobe o build produção localmente                                                   |
| `npm run typecheck`| `tsc --noEmit`                                                                     |
| `npm run lint`     | ESLint (config flat)                                                               |
| `npm run lint:fix` | ESLint com `--fix`                                                                 |
| `npm run validate` | typecheck + lint + build — rode antes de cada PR                                   |

## Variáveis de ambiente

| Variável                    | Obrigatória | Onde usar              |
| --------------------------- | ----------- | ---------------------- |
| `SUPABASE_URL`              | ✅          | servidor               |
| `SUPABASE_ANON_KEY`         | ✅          | servidor (cookies)     |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅          | servidor (admin only)  |
| `SUPABASE_STORAGE_BUCKET`   | (default `media`) | upload route     |
| `NEXT_PUBLIC_SUPABASE_URL`  | ✅          | browser client         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅      | browser client         |
| `NEXT_PUBLIC_BASE_URL`      | ✅ em prod  | metadata, sitemap, OG, webhooks |
| `MERCADO_PAGO_ACCESS_TOKEN`  | ✅ em prod  | checkout Mercado Pago (Orders API v1) |
| `MERCADO_PAGO_WEBHOOK_SECRET`| ✅ em prod  | validação HMAC de webhooks |
| `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` | ✅ em prod | tokenização de cartão (Card Payment Brick) |
| `PAGBANK_TOKEN`             | legado      | checkout PagBank (mantido para referência) |
| `PAGBANK_WEBHOOK_SECRET`    | legado      | validação de webhooks PagBank |
| `TURNSTILE_SECRET_KEY`      | opcional    | validação Turnstile (server) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | opcional | Turnstile widget (browser) |
| `RESEND_API_KEY`            | opcional    | e-mails transacionais  |
| `CRON_SECRET`               | ✅ em prod  | proteção de endpoints cron |
| `TURNSTILE_SECRET_KEY`      | opcional    | validação Turnstile (server) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | opcional | Turnstile widget (browser) |
| `ASTRONOMY_APP_ID`          | opcional    | mapa de estrelas       |
| `ASTRONOMY_APP_SECRET`      | opcional    | mapa de estrelas       |
| `SENTRY_DSN`                | opcional    | observabilidade        |
| `LOG_LEVEL`                 | opcional    | `info` em prod         |
| `NEXT_PUBLIC_BASE_URL`      | ✅ em prod  | metadata, sitemap, OG, webhooks |

Validação Zod é executada no boot — chave faltando dispara erro fatal em todos os runtimes.

## Arquitetura de segurança

- **Autenticação**: `@supabase/ssr` com cookies httpOnly. O servidor sempre usa
  `auth.getUser()` (que valida o JWT contra o Auth Server). Nunca usa `getSession()`.
- **Service role**: isolado em `lib/supabase/admin.ts` com `import 'server-only'`.
  Não há nenhuma rota que devolva conteúdo desse cliente para o browser.
- **Browser client**: centralizado em `lib/supabase/browser.ts` — singleton com
  `NEXT_PUBLIC_*`; todos os hooks importam daqui.
- **RLS**: ligado em todas as tabelas. Endpoints públicos (analytics, acceptance,
  loved-songs, quiz-responses) usam service_role com validação manual de
  publicação — policies anônimas existem como defense in depth.
- **CSP**: estrita em produção (`script-src 'self' 'unsafe-inline'`,
  `connect-src 'self' <supabase>`, `frame-ancestors 'none'`). HSTS preload, XFO
  DENY, Referrer-Policy `strict-origin-when-cross-origin`.
- **Rate limit**: sliding window em memória por IP + por chave (slug/user.id).
  Reforçado pelas constraints de banco (1 acceptance/projeto, 1 loved_song/index,
  1 quiz_response/(projeto,questão)).
- **Open redirect**: `safeNextPath()` bloqueia URLs absolutas no `?next=`.
- **Mass assignment**: `PatchProjectSchema` usa `.strict()`. Sections são uma
  `discriminatedUnion` — cada tipo só aceita as chaves de config esperadas.
- **Upload**: valida tamanho, MIME e magic bytes; salva em `{user.id}/...` no
  bucket (storage policy força sandbox por owner).

## Observabilidade

- Toda rota loga um JSON com `route`, `requestId`, `method`, `path`, `ip`,
  `status`, `latencyMs`.
- O `requestId` é devolvido no header `x-request-id` e propagado em erros do
  cliente para facilitar suporte.
- `sentry.server.config.ts` e `sentry.edge.config.ts` prontos — basta
  `npm i @sentry/nextjs` e definir `SENTRY_DSN`.

## Deploy

```bash
vercel
vercel env add SUPABASE_URL production
vercel env add SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add NEXT_PUBLIC_BASE_URL production
vercel env add MERCADO_PAGO_ACCESS_TOKEN production
vercel env add MERCADO_PAGO_WEBHOOK_SECRET production
vercel env add NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY production
vercel env add PAGBANK_TOKEN production
vercel env add PAGBANK_WEBHOOK_SECRET production
vercel env add NEXT_PUBLIC_TURNSTILE_SITE_KEY production
vercel env add TURNSTILE_SECRET_KEY production
vercel env add RESEND_API_KEY production
vercel env add CRON_SECRET production
vercel --prod
```

Funções com configuração customizada de memória/timeout estão definidas em
`vercel.json` (`upload`, `projects`, `dashboard`).

## Checklist de produção

- [x] Headers de segurança (CSP, HSTS, XFO, Permissions-Policy)
- [x] Validação de env no boot
- [x] Auth com cookies httpOnly + middleware de refresh
- [x] Rate limiting por IP e por user/slug
- [x] RLS em todas as tabelas + policies dedicadas
- [x] Storage com sandbox por owner
- [x] Schemas Zod estritos com discriminated union
- [x] Logger JSON com request_id
- [x] Cache com tags por slug (invalidation real)
- [x] Error boundaries app-level + global-error
- [x] `prefers-reduced-motion` respeitado
- [x] Skip link + foco visível
- [x] `sendBeacon` para analytics no unload
- [x] CI-friendly: `npm run validate`
- [x] Turnstile (Cloudflare) em login/registro
- [x] Cupons de desconto no checkout
- [x] Comprovante de pagamento no dashboard
- [x] Admin financeiro completo (pagamentos, webhooks, export CSV)
- [x] Footer profissional no checkout (newsletter, redes sociais, suporte, legal)
- [x] Cupom de desconto com input no checkout
- [x] Cartas v1/v2 sincronizadas (abertura + final com assinatura)
- [x] Botão "Salvar rascunho" em todas as etapas do wizard
- [x] CSP com Cloudflare Turnstile (script-src + frame-src)
- [ ] Rate limit distribuído (Vercel KV / Upstash) — necessário em multi-região
- [ ] Sentry/OTel habilitados — placeholder pronto
- [ ] Templates da experiência — 14 telas em `app/p/[slug]/_components/templates/` (7 implementadas)
- [x] Checkout Mercado Pago (PIX + Cartão com 3DS) — Orders API v1
- [x] Card Payment Brick (@mercadopago/sdk-react) para tokenização
- [x] Webhook HMAC-SHA256 + deduplicação
- [x] Polling de status no checkout
- [x] Cupom atômico (PostgreSQL function)
- [ ] Tokenização PagBank.js para pagamento com cartão (legado)

## Migrações

```bash
# 001: schema inicial
# 002: hardening — triggers updated_at, constraints, índices, RLS, bucket de storage
# 003: tabelas de pagamento PagBank
# 004: novas sections de conteúdo
# 005: tabelas e roles de admin
# 006: schema principal AmOri (presentes, fotos, playlist, linha_tempo, conquistas)
# 007: planos e assinaturas
# 008: índices de performance
# 009: campos wizard v2
# 010: colunas adicionais wizard v2
# 011: tabela de notificações processadas (idempotência de webhooks)
# 012: tabelas de cupons de desconto
# 013: campos de cupom em pagamentos_presentes
```

Use o CLI do Supabase para aplicar todas de uma vez:

```bash
supabase db push
```

Ou cole cada arquivo em ordem no SQL Editor do Supabase Studio.

## Licença

Privado — uso interno.

---

## Status de desenvolvimento

| Feature | Status | O que falta |
|---|---|---|
| Wizard de criação (8 steps: 0–7) | 🟢 Funcional | — |
| Dashboard do criador | 🟢 Funcional | — |
| Autenticação (login/OAuth) | 🟢 Funcional | — |
| Checkout Mercado Pago (PIX + Cartão 3DS) | 🟢 Funcional | Orders API v1, Card Payment Brick, webhook HMAC |
| Pagamento PagBank + PIX | 🟡 Legado | Mantido para referência — unificado no dashboard |
| Mini-game (jogo do Ori) | 🟢 Funcional (API) | UI da tela de jogo |
| Admin (painel interno) | 🟢 Funcional | — |
| Tela de desbloqueio | 🟢 Funcional | `TelaDesbloqueioPage.tsx` + `templateRouter.tsx` |
| Templates da experiência (14 telas) | 🟡 Parcial | 7 telas implementadas (Abertura, Carta, Galeria, Contador, Fim, MVP, Context) |
| Modo Destino (astrologia) | 🟡 Lógica pronta | UI do componente |
| Mapa de estrelas | 🟡 Lógica pronta | UI do componente |
| Footer profissional checkout | 🟢 Funcional | Newsletter, redes sociais, suporte, legal |
| Cupons de desconto no checkout | 🟢 Funcional | Input + validação + aplicação no total |
| Cartas v1/v2 compatibilidade | 🟢 Corrigido | `carta_abertura_*` + `carta_final_*` sincronizados com experiência pública |
| Salvar rascunho em todas etapas | 🟢 Funcional | Steps 1–7 com botão "Salvar rascunho" |
| PagBank erro handling | 🟢 Melhorado | Diagnóstico claro de `PAGBANK_TOKEN` ausente e erros upstream |

---

## Fluxo do criador

1. Acessa `/criar` autenticado
2. **Step 0 — Boas-vindas**: tela de apresentação animada do Ori — `StepAbertura`
3. **Step 1 — O Momento**: escolhe o tipo de relação/momento especial (namoro, amizade, aniversário…) — `StepMomento`
4. **Step 2 — A História**: informa nomes, datas, cidade e como se conheceram — `StepHistória` *(primeiro save no banco)*
5. **Step 3 — O Universo**: escolhe o universo temático (12 opções) — `StepUniverso`
6. **Step 4 — Construção**: faz upload de fotos, adiciona músicas à playlist e escreve as cartas — `StepConstrucao`
7. **Step 5 — Expansões**: ativa módulos opcionais (jogo do Ori, mapa de estrelas, proposta) — `StepExpansoes`
8. **Step 6 — Plano**: escolhe o plano (Básico/Completo) — `StepPlano`
9. **Step 7 — Checkout**: revisa plano + addons, aplica cupom de desconto, paga via PIX ou Cartão (Mercado Pago) — `StepCheckout`
10. Tela de confirmação com QR Code, link público, código de acesso e polling automático de status
11. Recebe link único (`/p/[slug]`) para enviar ao destinatário

---

## Fluxo do destinatário

1. Recebe link `/p/[slug]` enviado pelo criador
2. Vê tela de desbloqueio — digita código de proteção (`TelaDesbloqueioPage`)
3. Experiência começa: telas em sequência, personalizadas pelo universo escolhido:
   - **Tela 1**: Abertura → **Tela 2**: Carta → **Tela 3**: Galeria →
     **Tela 4**: Playlist → **Tela 5**: Flip Cards → **Tela 6**: Linha do tempo →
     **Tela 7**: Conquistas → **Tela 8**: Contador → **Tela 9**: Modo Destino *(opcional)* →
     **Tela 10**: Mapa de Estrelas *(opcional)* → **Tela 11**: Jogo *(opcional)* →
     **Tela 12**: Carta Final → **Tela 13**: Proposta *(opcional)* → **Tela 14**: Tela Final
4. Na tela de proposta: responde sim/não ou pergunta personalizada
5. Resposta é registrada no banco e notifica o criador por e-mail

---

## Camada de dados — como o presente flui pelo sistema

O dado do presente passa por 4 transformações desde o banco até a tela:

```
PresenteRow  (lib/db-types.ts — tipos gerados do schema Supabase)
     │
     │  /api/presente/unlock → retorna objeto raw com:
     │  presente + fotos + playlist + linha_tempo + conquistas + proposta
     ▼
ExperienciaData  (lib/presente/types.ts — schema normalizado v2)
     │
     │  experienciaDataToContext()
     │  em app/p/[slug]/_components/templates/context.tsx
     ▼
PresenteContext  (app/p/[slug]/_components/templates/context.tsx)
     │
     │  injetado via props diretas no TemplateRouter
     ▼
Template do universo  (app/p/[slug]/_components/templates/*.tsx)
```

- **`PresenteRow`**: tipos gerados direto do schema Supabase (`lib/db-types.ts`)
- **`ExperienciaData`**: schema normalizado v2 — usado pelo wizard, preview e editor; definido em `lib/presente/types.ts`
- **`PresenteContext`**: contrato de props que todo template recebe — inclui `jaRespondeu`, `versao`, `criadoEm` e dados enriquecidos que não existem no `ExperienciaData` bruto
- **`Template`**: componente React que renderiza as 14 telas da experiência usando `PresenteContext` + `ConfigUniverso` (de `lib/universos/index.ts`)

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
│   │   ├── pagbank/              # checkout, webhook, assinatura, add-ons
│   │   ├── crons/                # jobs automáticos (aniversário, expiração, rascunhos)
│   │   ├── jogo/                 # estado e progresso do mini-game
│   │   └── [outros]              # upload, mapa-estrelas, analytics, saúde, mensagens
│   ├── admin/                    # páginas admin (protegidas por requireAdmin)
│   │   ├── configuracoes/        # configurações gerais
│   │   ├── pagamentos/           # listagem de pagamentos
│   │   ├── projetos/[id]/        # detalhe de projeto
│   │   ├── simular/              # simulador de universos com dados fictícios
│   │   │   └── preview/          # tela de preview do simulador
│   │   └── usuarios/[id]/        # detalhe de usuário
│   ├── auth/                     # login, callback OAuth, redefinir senha
│   ├── criar/                    # wizard de criação (7 etapas)
│   ├── dashboard/                # painel do criador
│   ├── experiencia/preview/      # simulador interno da experiência (dev only)
│   ├── p/[slug]/                 # experiência pública do destinatário
│   ├── privacy/ + terms/         # páginas legais
│   ├── layout.tsx                # root layout (NavBar + CookieBanner)
│   ├── error.tsx + global-error.tsx
│   ├── robots.ts + sitemap.ts
│   └── loading.tsx + not-found.tsx
│
├── components/
│   ├── admin/                    # AdminNav, AdminProjectActions
│   ├── dashboard/                # cards, drawers, sidebar, empty state, header
│   │   ├── AccountSettings.tsx
│   │   ├── DashboardHeader.tsx
│   │   ├── DashboardSidebarV2.tsx
│   │   ├── EmptyState.tsx
│   │   ├── JornadaCard.tsx
│   │   ├── PagamentoDrawer.tsx
│   │   ├── PersonalizarDrawer.tsx
│   │   ├── PresenteAtelierCard.tsx
│   │   ├── PresenteCard.tsx
│   │   ├── PreviewEntregavelModal.tsx
│   │   ├── ShareSheet.tsx
│   │   └── StatCard.tsx
│   ├── layout/                   # NavBar, CookieBanner, Toast
│   ├── presente/                 # templates da experiência do destinatário
│   │   ├── TelaDesbloqueioPage.tsx   # TODO: tela de desbloqueio
│   │   ├── templateRouter.tsx        # TODO: roteamento por universo
│   │   └── templates/
│   │       └── context.tsx           # PresenteContext, TemplateCallbacks, experienciaDataToContext
│   ├── shared/                   # TypewriterText, UniversoProvider
│   ├── ui/                       # primitivos: Button, Card, Badge, TildaIcon, Polaroid…
│   └── wizard/
│       ├── steps/                # StepAbertura → StepCheckout (11 steps + PreviewVivo)
│       └── [shell e Ori]         # WizardShell, OriChatBubble, OriPanel…
│
├── hooks/
│   ├── useAuth.ts
│   ├── useAstrologia.ts
│   ├── useConversationFlow.ts
│   ├── useOriReacoes.ts
│   ├── usePresentes.ts
│   ├── usePresenteEdit.ts
│   ├── useProfile.ts
│   ├── useUpload.ts
│   ├── useUploadFoto.ts
│   └── useWizard.ts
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
│   └── migrations/               # 10 migrações SQL em ordem (001 → 010)
│       ├── 001_init.sql
│       ├── 002_hardening.sql
│       ├── 003_pagbank.sql
│       ├── 004_new_sections.sql
│       ├── 005_admin.sql
│       ├── 006_amori_schema.sql
│       ├── 007_amori_plans.sql
│       ├── 008_indexes.sql
│       ├── 009_wizard_v2.sql
│       └── 010_wizard_v2_colunas.sql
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
cp .env.example .env.local
# preencha SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm run dev
```

Aplique as migrações no Supabase Studio (SQL editor) na ordem `001 → 010`.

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
| `NEXT_PUBLIC_BASE_URL`      | ✅ em prod  | metadata, sitemap, OG  |
| `SENTRY_DSN`                | opcional    | observabilidade        |
| `LOG_LEVEL`                 | opcional    | `info` em prod         |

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
- [ ] Rate limit distribuído (Vercel KV / Upstash) — necessário em multi-região
- [ ] Sentry/OTel habilitados — placeholder pronto
- [ ] CAPTCHA em login/registro — adicione hCaptcha quando o volume justificar
- [ ] Templates da experiência — `components/presente/` marcados como TODO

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
| Pagamento PagBank + PIX | 🟢 Funcional | — |
| Mini-game (jogo do Ori) | 🟢 Funcional (API) | UI da tela de jogo |
| Admin (painel interno) | 🟢 Funcional | — |
| Tela de desbloqueio | 🔴 Stub | Implementar `TelaDesbloqueioPage.tsx` |
| TemplateRouter (roteamento por universo) | 🔴 Stub | Implementar lógica de roteamento |
| Templates da experiência (12 telas) | 🔴 Não iniciado | Criar todos os 12 componentes de tela |
| Modo Destino (astrologia) | 🟡 Lógica pronta | UI do componente |
| Mapa de estrelas | 🟡 Lógica pronta | UI do componente |

---

## Fluxo do criador

> **⚠ Nota — ordem corrigida em relação ao planejamento original:**
> O fluxo implementado difere do planejado: `StepAbertura` é uma tela de
> boas-vindas sem coleta de dados (não coleta nomes/datas do casal).
> A ordem real dos steps é **Abertura → Momento → História → Universo**,
> e não Universo → Abertura → História → Momento como estava rascunhado.
> Nomes, datas e cidade são coletados em `StepHistória` (Step 2),
> que é o primeiro step a salvar dados no banco.

1. Acessa `/criar` autenticado
2. **Step 0 — Boas-vindas**: tela de apresentação animada do Ori — `StepAbertura`
3. **Step 1 — O Momento**: escolhe o tipo de relação/momento especial (namoro, amizade, aniversário…) — `StepMomento`
4. **Step 2 — A História**: informa nomes, datas, cidade e como se conheceram — `StepHistória` *(primeiro save no banco)*
5. **Step 3 — O Universo**: escolhe o universo temático (12 opções) — `StepUniverso`
6. **Step 4 — Construção**: faz upload de fotos, adiciona músicas à playlist e escreve as cartas — `StepConstrucao`
7. **Step 5 — Expansões**: ativa módulos opcionais (jogo do Ori, mapa de estrelas, proposta) — `StepExpansoes`
8. **Step 6 — Plano**: escolhe o plano (Básico/Completo) — `StepPlano`
9. **Step 7 — Checkout**: paga via PIX ou cartão (PagBank) — `StepCheckout`
10. IA gera conquistas, linha do tempo e sugestão de carta com base na história preenchida
11. Recebe link único (`/p/[slug]`) para enviar ao destinatário

---

## Fluxo do destinatário

> **⚠ Nota — experiência não conectada na rota pública:**
> `TelaDesbloqueioPage.tsx` e `templateRouter.tsx` são stubs (`return null`).
> O fluxo descrito abaixo é o fluxo **intencional** — a API de unlock já retorna
> os dados completos e o `PresenteContext` já está definido, mas os componentes
> visuais da experiência ainda precisam ser implementados e conectados.
> A rota `/p/[slug]` existe e faz a busca por hash, mas o destinatário
> vê tela em branco até os templates serem implementados.

1. Recebe link `/p/[slug]` enviado pelo criador
2. Vê tela de desbloqueio — digita código de proteção (`StepDesbloqueio`, a implementar)
3. Experiência começa: 12 telas em sequência, personalizadas pelo universo escolhido:
   - **Tela 1**: Abertura → **Tela 2**: Carta → **Tela 3**: Contador de tempo juntos →
     **Tela 4**: Playlist → **Tela 5**: Galeria de fotos → **Tela 6**: Flip cards →
     **Tela 7**: Linha do tempo → **Tela 8**: Modo Destino *(opcional)* →
     **Tela 9**: Mapa de estrelas *(opcional)* → **Tela 10**: Mini-game *(opcional)* →
     **Tela 11**: Proposta/Pergunta personalizada *(opcional)* → **Tela 12**: Tela final
4. Na tela de proposta: responde sim/não ou pergunta personalizada
5. Resposta é registrada no banco e notifica o criador por e-mail

---

## Camada de dados — como o presente flui pelo sistema

> **⚠ Nota — paths atualizados após refactoring (feature folders):**
> O arquivo `context.tsx` foi movido de `components/presente/templates/context.tsx`
> para `app/p/[slug]/_components/templates/context.tsx`.
> `UniversoProvider` (`components/shared/`) não faz parte do pipeline de dados
> dos templates — é usado em outros contextos da aplicação.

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
- **`Template`**: componente React que renderiza as 12 telas da experiência usando `PresenteContext` + `ConfigUniverso` (de `lib/universos/index.ts`)

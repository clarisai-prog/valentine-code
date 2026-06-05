# CLAUDE.md — AmOri (`valentine-nextjs`)

Instruções para o Claude Code e para devs neste repositório. Leia antes de qualquer alteração.

---

## Língua

**Português sempre.** Código, comentários, nomes, commits, planos, docs e respostas em PT-BR. Tom direto e técnico, sem floreio.

## O que é

SaaS de presentes digitais interativos e emocionais ("Espaço AmOri"). Três papéis de usuário:
- **admin** (Carolina) — painel `app/admin/**`, protegido.
- **criador** — faz login e monta o presente no wizard `app/criar/**`; gerencia em `app/dashboard/**`.
- **destinatário** — recebe e abre a experiência pública em `app/p/[slug]`.

## Stack

- **Next.js 15** (App Router, RSC, route handlers) · **React 19** · **Tailwind 3** · **Framer Motion 11**
- **Supabase** — Postgres 15 + Auth + Storage
- **Zod** — validação de toda entrada
- **Mercado Pago** — gateway de pagamento **ativo** (Orders API v1, webhook, 3DS). PagBank é **legado** — não use, não expanda.
- **Sentry** · **Upstash** (rate-limit/Redis) · **Cloudflare Turnstile** (anti-bot)
- **Deploy:** Vercel, região `gru1`. Node ≥ 20.

---

## Convenções não-negociáveis

### API
- **Toda** `app/api/**/route.ts` é exportada via `withApi(nome, handler)` de `lib/apiHandler.ts`. Nunca escreva um handler cru — o wrapper entrega request-id, mapeamento `ApiError`/`ZodError` → status HTTP estável, captura de erro sem vazar stack e log estruturado de latência. IP em log é sempre hash SHA-256 (LGPD).
- Erros sempre via `ApiError`/`errors` de `lib/errors.ts`. Não lance string nem retorne `NextResponse.json({error})` à mão.
- Entrada sempre validada com Zod. Reaproveite os helpers de `lib/validations.ts` (`safeText`, primitivos) — não recrie sanitização.
- Auth: rotas/páginas protegidas usam os guards de `lib/auth/auth.ts` (ex.: `requireAdmin`). Não cheque sessão manualmente.

### Estrutura de `app/api` — route groups por domínio
Os parênteses **não mudam a URL**; agrupam por domínio. Coloque a rota nova no grupo certo:

| Grupo | Domínio |
|---|---|
| `(conta)` | auth, perfil, senha, export |
| `(criador)` | wizard, presentes, dashboard |
| `(pagamento)` | Mercado Pago, checkout, webhook, cupom |
| `(presente)` | teaser público, unlock, e-mail ao destinatário |
| `(sistema)` | crons, health, analytics, upload, mapa-estrelas |
| `admin` | rotas administrativas |

### `lib/` é fonte única por domínio
Antes de criar helper/validação/cálculo, **procure em `lib/`**: `astro`, `auth`, `email`, `pagamento`, `presente`, `prompts`, `repositories`, `security`, `supabase`, `universos`, `youtube`, `infra`, `helpers`. Duplicar lógica que já existe lá é a regressão mais comum aqui. Cada campo/regra tem **uma** fonte de verdade.

### Supabase
- `lib/supabase/server.ts` — client com sessão do usuário (RLS aplica).
- `lib/supabase/admin.ts` — service role; use só onde RLS precisa ser contornado de propósito e nunca exponha ao cliente.

### Env
- Variáveis de ambiente passam por `lib/env.ts` (validado). Não leia `process.env` direto em features — importe de `lib/env.ts`.

---

## Workflow

- **Antes de qualquer push:** `npm run validate` — roda `typecheck + lint + test:unit + build`, exatamente o que o CI (`.github/workflows/ci.yml`) executa. Verde local = verde no GitHub.
- **Mudança grande:** escreva um plano em `notas/PLANOS/`, faça auto-auditoria e salve o relatório em `notas/**/AUDITORIA/` **antes** de codar. É o ritmo do time.
- **Sessão longa:** use `/compact` antes do contexto estourar.
- **Commits/PRs:** mensagens em português, escopo claro (`feat(...)`, `fix(...)`, `refactor(...)`). PR só com `validate` verde.

### Skills do time (quando usar)
- `/frontend` — UI Next.js/React/Tailwind (skill mais usada)
- `/design-engineer` — UX/design-engineering de superfícies SaaS (dashboard, wizard, landing)
- `/fullstack-dev` — feature ponta-a-ponta (Server Actions, API, auth, Supabase, deploy)
- `/backend` — API Routes, Server Actions, segurança
- `/visual-identity-architect` — sistema visual por universo (gera preview antes de implementar)
- `/game-dev` — Phaser 3 para o `love-game`

---

## Banco de dados — cuidado

- A numeração de `supabase/migrations/` **tem lacunas** (ex.: 003→005, 016→021, 028→033) porque há migrations presas em branches não mergeadas. Não assuma sequência contínua.
- `lib/db-types.ts` é regenerado **à mão** — é fácil divergir do banco. Antes de confiar no schema, rode:
  ```bash
  node scripts/auditoria-coerencia.js   # compara banco × db-types × código
  node scripts/auditoria-banco.js       # estado do banco
  ```
- Ao criar migration nova, use o próximo número livre e documente o efeito.

---

## Segurança

- Leia `AUDITORIA_SEGURANCA_COMPLETA.md` antes de mexer em auth, API ou pagamento.
- Rotas admin: sempre via `requireAdmin`. Nunca exponha service-role ao cliente.
- Auth de criação de conta/login passa por Turnstile (`lib/security/turnstile.ts`) e rate-limit (`lib/helpers/rateLimitRedis.ts`). Não remova essas barreiras.
- Nunca retorne `select('*')` de tabelas sensíveis para o cliente — projete só os campos necessários.

---

## Mapa rápido

```
app/
  api/            # route handlers — todos via withApi(); agrupados por (domínio)
  admin/          # painel admin (requireAdmin)
  auth/           # login, callback OAuth, redefinir senha
  criar/          # wizard do criador (_components/steps, _hooks, _config, _data)
  dashboard/      # painel do criador (_components, revisar/[id])
  p/[slug]/        # experiência pública do destinatário (templates por universo)
  experiencia/    # simulador interno (dev)
lib/              # fonte única por domínio (ver acima)
hooks/            # hooks de cliente compartilhados (useAuth, useProfile, ...)
components/       # admin · layout · shared · ui (primitivos)
supabase/migrations/   # SQL versionado (numeração com lacunas — ver acima)
scripts/          # utilitários Node (migrações, auditoria, seed) — fora do lint
notas/            # PLANOS/ e **/AUDITORIA/ — planejamento e relatórios
__tests__/        # unit (vitest) · tests/e2e/ (playwright)
```

## Comandos

```bash
npm run dev            # desenvolvimento
npm run validate       # typecheck + lint + test:unit + build (rode antes de push)
npm run test:unit      # vitest
npm run test:e2e       # playwright
npm run lint:fix       # autofix eslint
```

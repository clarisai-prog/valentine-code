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
├── app/                 # rotas (App Router)
│   ├── api/             # route handlers — todas usam withApi()
│   ├── auth/            # login/registro
│   ├── create/          # wizard 6 etapas
│   ├── dashboard/       # painel do criador
│   ├── p/[slug]/        # experiência pública
│   ├── robots.ts
│   └── sitemap.ts
├── components/          # client components
├── hooks/               # hooks reutilizáveis
├── lib/
│   ├── supabase/        # admin (service_role) + server (cookies-aware)
│   ├── auth.ts          # getCurrentUser / requireUser (getUser validado)
│   ├── apiHandler.ts    # wrapper withApi: logger + tracing + error mapping
│   ├── apiClient.ts     # fetch do browser: retry, timeout, envelope de erro
│   ├── env.ts           # validação Zod do process.env
│   ├── errors.ts        # ApiError tipada
│   ├── logger.ts        # JSON estruturado em prod
│   ├── rateLimit.ts     # sliding window em memória
│   ├── projectSchema.ts # schemas Zod estritos (discriminated union por tipo)
│   └── ...
├── middleware.ts        # refresh automático de sessão Supabase
├── instrumentation.ts   # hook Sentry/OTel (placeholder)
└── supabase/migrations/
    ├── 001_init.sql
    └── 002_hardening.sql
```

## Setup

```bash
npm install
cp .env.example .env.local
# preencha SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm run dev
```

Aplique as migrações no Supabase Studio (SQL editor) na ordem `001 → 002`.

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
| `NEXT_PUBLIC_BASE_URL`      | ✅ em prod  | metadata, sitemap, OG  |
| `SENTRY_DSN`                | opcional    | observabilidade        |
| `LOG_LEVEL`                 | opcional    | `info` em prod         |

Validação Zod é executada no boot — chave faltando dispara erro fatal em todos os runtimes.

## Arquitetura de segurança

- **Autenticação**: `@supabase/ssr` com cookies httpOnly. O servidor sempre usa
  `auth.getUser()` (que valida o JWT contra o Auth Server). Nunca usa `getSession()`.
- **Service role**: isolado em `lib/supabase/admin.ts` com `import 'server-only'`.
  Não há nenhuma rota que devolva conteúdo desse cliente para o browser.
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
- `instrumentation.ts` está pronto para Sentry — basta `npm i @sentry/nextjs` e
  descomentar o bloco quando o DSN for definido.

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

## Migrações

```bash
# 001: schema inicial (idempotente)
# 002: hardening — triggers updated_at, constraints, índices, RLS de eventos,
#       bucket de storage + policies
```

Cole o conteúdo de cada arquivo no SQL editor do Supabase ou use o CLI
oficial (`supabase migration up` se você mantém o link do projeto local).

## Licença

Privado — uso interno.

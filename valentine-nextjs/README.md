# Valentine SaaS 💌

Plataforma para criar experiências românticas personalizadas e compartilháveis.

## Stack

- **Frontend:** Next.js 15 + TypeScript + Tailwind CSS + Framer Motion
- **Backend:** Next.js API Routes
- **Banco de dados:** MongoDB Atlas + Mongoose
- **Auth:** JWT via `jose` + httpOnly cookies
- **Validação de env:** Zod
- **Upload de mídia:** Cloudinary
- **E-mail:** EmailJS REST API
- **Deploy:** Vercel (região `gru1` — São Paulo)

## Início Rápido

```bash
cd valentine-nextjs
npm install
cp .env.example .env.local
# Preencher MONGODB_URI e JWT_SECRET (obrigatórios)
npm run dev
```

## Comandos

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run typecheck` | Verifica tipos TypeScript |
| `npm run lint` | ESLint |
| `npm run validate` | typecheck + lint |

## Variáveis de Ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `MONGODB_URI` | ✅ | URI do MongoDB Atlas |
| `JWT_SECRET` | ✅ | Segredo JWT (mín. 32 chars) |
| `NEXT_PUBLIC_BASE_URL` | — | URL do deploy (default: localhost:3000) |
| `CLOUDINARY_CLOUD_NAME` | Sprint 2 | Upload de fotos/áudio |
| `CLOUDINARY_API_KEY` | Sprint 2 | — |
| `CLOUDINARY_API_SECRET` | Sprint 2 | — |
| `EMAILJS_SERVICE_ID` | Sprint 4 | Envio de carta por e-mail |
| `EMAILJS_TEMPLATE_ID` | Sprint 4 | — |
| `EMAILJS_PUBLIC_KEY` | Sprint 4 | — |
| `EMAILJS_PRIVATE_KEY` | Sprint 4 | — |

## Estrutura

```
valentine-nextjs/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Layout global + NavBar
│   ├── auth/page.tsx               # Login / Registro
│   ├── create/page.tsx             # Wizard 6 etapas
│   ├── dashboard/page.tsx          # Painel do criador
│   ├── p/[slug]/page.tsx           # Experiência pública
│   └── api/
│       ├── auth/                   # register, login, logout, me, link-slug
│       ├── projects/               # CRUD + PATCH + DELETE
│       ├── analytics/              # Eventos de visualização
│       ├── acceptance/             # Resposta sim/não
│       ├── loved-songs/            # Músicas amadas
│       ├── quiz-responses/         # Respostas do quiz
│       ├── upload/                 # Upload Cloudinary
│       ├── email/                  # Envio EmailJS
│       └── dashboard/              # Agregação multi-slug
├── components/
│   ├── NavBar.tsx                  # Navbar com auth state
│   ├── AnalyticsTracker.tsx        # Rastreamento invisível
│   ├── SendByEmail.tsx             # Widget de envio por e-mail
│   ├── wizard/                     # Steps 1-6
│   ├── dashboard/                  # ProjectCard, StatCard, ShareSheet
│   └── [8 componentes de experiência]
├── hooks/
│   ├── useAuth.ts                  # Login, registro, logout, linkSlug
│   ├── useWizard.ts                # State machine do wizard
│   ├── useUpload.ts                # Upload com progresso
│   ├── useProjects.ts              # Dashboard data
│   └── useAnalytics.ts             # Rastreamento de eventos
└── lib/
    ├── auth.ts                     # JWT sign/verify/session
    ├── env.ts                      # Zod env validation
    ├── mongodb.ts                  # Conexão com cache
    ├── schema.ts                   # Modelos + User model
    ├── slug.ts                     # Gerador de slugs únicos
    ├── getProject.ts               # Fetch com unstable_cache
    ├── sanitize.ts                 # XSS sanitization
    ├── logger.ts                   # Logger condicional
    └── utils.ts                    # Helpers
```

## Deploy na Vercel

```bash
# 1. Instalar Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy (primeira vez — configura projeto)
vercel

# 4. Adicionar variáveis de ambiente
vercel env add MONGODB_URI production
vercel env add JWT_SECRET production
# (repetir para as demais vars)

# 5. Re-deploy com as vars configuradas
vercel --prod
```

## Roadmap

- [x] **Sprint 0** — Base: schema, MongoDB, API CRUD, wizard básico, landing
- [x] **Sprint 1** — Componentes: 8 seções de experiência + infra
- [x] **Sprint 2** — Creator: wizard completo + upload Cloudinary
- [x] **Sprint 3** — Analytics: dashboard + QR Code + ShareSheet
- [x] **Sprint 4** — Auth JWT + EmailJS + deploy Vercel → **v1.0.0-rc** 🎉

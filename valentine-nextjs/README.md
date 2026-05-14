# Valentine SaaS 💌

Plataforma para criar experiências românticas personalizadas e compartilháveis.

## Stack

- **Frontend:** Next.js 15 + TypeScript + Tailwind CSS + Framer Motion
- **Backend:** Next.js API Routes
- **Banco de dados:** MongoDB Atlas + Mongoose
- **Validação de env:** Zod
- **Deploy:** Vercel
- **Upload de mídia:** Cloudinary (Sprint 2)

## Início Rápido

```bash
cd valentine-nextjs
npm install
cp .env.example .env.local
# Preencher MONGODB_URI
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

## Estrutura

```
valentine-nextjs/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Layout global
│   ├── globals.css                 # Tailwind + CSS vars por tema
│   ├── not-found.tsx               # Página 404
│   ├── error.tsx                   # Error boundary
│   ├── loading.tsx                 # Loading state
│   ├── create/page.tsx             # Wizard de criação
│   ├── p/[slug]/page.tsx           # Página da experiência
│   └── api/
│       ├── projects/route.ts       # POST + GET /api/projects
│       ├── projects/[slug]/route.ts # PATCH + DELETE /api/projects/:slug
│       ├── analytics/route.ts      # POST + GET /api/analytics
│       ├── acceptance/route.ts     # POST + GET /api/acceptance
│       ├── loved-songs/route.ts    # POST + GET /api/loved-songs
│       └── quiz-responses/route.ts # POST + GET /api/quiz-responses
├── components/
│   ├── TypewriterText.tsx          # Carta com efeito máquina de escrever
│   ├── SealedLetter.tsx            # Carta lacrada com animação de abertura
│   ├── FlipCards.tsx               # Cards viráveis com foto + mensagem
│   ├── Playlist.tsx                # Player com botão de love por música
│   ├── PhotoGallery.tsx            # Galeria com lightbox
│   ├── HarmonyMeter.tsx            # Medidor de compatibilidade animado
│   ├── YesNoProposal.tsx           # Proposta com botão "Não" que foge
│   └── LoveQuiz.tsx                # Quiz com progresso e registro de respostas
└── lib/
    ├── env.ts                      # Validação de variáveis de ambiente (Zod)
    ├── mongodb.ts                  # Conexão MongoDB com cache
    ├── schema.ts                   # Modelos Mongoose + tipos TypeScript
    ├── slug.ts                     # Gerador de slugs únicos
    ├── getProject.ts               # Fetch com cache Next.js (1h)
    ├── sanitize.ts                 # Sanitização de inputs
    ├── logger.ts                   # Logger condicional por NODE_ENV
    └── utils.ts                    # Helpers (cn, formatTime, projectUrl)
```

## Roadmap

- [x] **Sprint 0** — Base: schema, MongoDB, API CRUD, wizard básico, landing
- [x] **Sprint 1** — Componentes: TypewriterText, SealedLetter, FlipCards, Playlist, PhotoGallery, HarmonyMeter, YesNoProposal, LoveQuiz
- [ ] **Sprint 2** — Creator: wizard completo com upload de fotos e músicas (Cloudinary)
- [ ] **Sprint 3** — Analytics: dashboard do criador
- [ ] **Sprint 4** — Auth + Polish: JWT, temas, EmailJS, deploy Vercel

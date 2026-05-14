# Valentine SaaS 💌

Plataforma para criar experiências românticas personalizadas e compartilháveis.

## Stack

- **Frontend:** Next.js 16 + TypeScript + Tailwind CSS + Framer Motion
- **Backend:** Next.js API Routes
- **Banco de dados:** MongoDB Atlas + Mongoose
- **Deploy:** Vercel
- **Upload de mídia:** Cloudinary (Sprint 2)

## Início Rápido

### 1. Instalar dependências

```bash
cd valentine-nextjs
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
# Preencha MONGODB_URI com sua string do MongoDB Atlas
```

### 3. Rodar em desenvolvimento

```bash
npm run dev
# Acesse http://localhost:3000
```

### 4. Testar API

```bash
# Criar projeto
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"senderName":"Carol","recipientName":"João","theme":"rose","sections":[],"media":{"photos":[],"songs":[]}}'

# Buscar projeto por slug
curl http://localhost:3000/api/projects?slug=SEU_SLUG
```

## Estrutura do Projeto

```
valentine-nextjs/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── layout.tsx               # Layout global
│   ├── globals.css              # Tailwind + CSS variables por tema
│   ├── create/page.tsx          # Wizard de criação (3 passos)
│   ├── p/[slug]/page.tsx        # Página da experiência
│   └── api/
│       ├── projects/route.ts    # POST + GET /api/projects
│       ├── analytics/route.ts   # POST + GET /api/analytics
│       └── acceptance/route.ts  # POST /api/acceptance
├── lib/
│   ├── mongodb.ts               # Conexão MongoDB com cache
│   ├── schema.ts                # Modelos Mongoose + tipos TypeScript
│   ├── slug.ts                  # Gerador de slugs únicos
│   └── utils.ts                 # Helpers (cn, formatTime, projectUrl)
└── components/                  # Sprint 1 — componentes de experiência
```

## Roadmap

- [x] **Sprint 0** — Base: schema, MongoDB, API CRUD, wizard básico, landing
- [ ] **Sprint 1** — Componentes: TypewriterText, SealedLetter, FlipCards, Playlist
- [ ] **Sprint 2** — Creator: wizard completo com upload de fotos e músicas
- [ ] **Sprint 3** — Analytics: dashboard do criador
- [ ] **Sprint 4** — Gamificação: HarmonyMeter, mini-games
- [ ] **Sprint 5** — Polish: temas, EmailJS, deploy Vercel

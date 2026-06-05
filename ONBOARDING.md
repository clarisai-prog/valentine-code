# Welcome to AmOri

## How We Use Claude

Based on Carolina's usage over the last 30 days:

Work Type Breakdown:
  Plan Design      █████████░░░░░░░░░░░  47%
  Build Feature    █████░░░░░░░░░░░░░░░░  26%
  Debug Fix        ███░░░░░░░░░░░░░░░░░░  13%
  Improve Quality  ██░░░░░░░░░░░░░░░░░░░  11%
  Write Docs       █░░░░░░░░░░░░░░░░░░░░   3%

Top Skills & Commands:
  /compact                     ████████████████████  28x/month
  /frontend                    ██████░░░░░░░░░░░░░░░   9x/month
  /design-engineer             █████░░░░░░░░░░░░░░░░   7x/month
  /fullstack-dev               ████░░░░░░░░░░░░░░░░░   6x/month
  /mcp                         ███░░░░░░░░░░░░░░░░░░   4x/month
  /visual-identity-architect   ██░░░░░░░░░░░░░░░░░░░   3x/month
  /backend                     ██░░░░░░░░░░░░░░░░░░░   3x/month
  /game-dev                    ██░░░░░░░░░░░░░░░░░░░   3x/month

Top MCP Servers:
  Vercel  ████████████████████  2 calls

## Your Setup Checklist

### Codebases
- [ ] valentine-code (valentine-nextjs) — https://github.com/clarisai-prog/valentine-code — the main Next.js app
- [ ] love-game — https://github.com/clarisai-prog/love-game — Phaser 3 game (jogo.espacoamori.com)
- [ ] page-amori — landing page (Vite), lives in the workspace alongside valentine-nextjs

### MCP Servers to Activate
- [ ] Vercel — deployments, logs, project status. Comes via the Vercel plugin; sign in with `/mcp` and authenticate.
- [ ] Mercado Pago — payments integration. Add with `claude mcp add --transport http mercadopago https://mcp.mercadopago.com/mcp`, then authenticate.

### Skills to Know About
- [ ] /frontend — Next.js 15 App Router / React 19 / Tailwind frontend work; the team's most-used build skill
- [ ] /design-engineer — UI/UX + design-engineering for SaaS surfaces (dashboard, wizard, landing)
- [ ] /fullstack-dev — end-to-end features: Server Actions, APIs, auth, Supabase, deploy
- [ ] /backend — API Routes, Server Actions, middleware, security fixes
- [ ] /visual-identity-architect — per-universe visual systems (tokens, typography, mascot, motion); generates a preview before implementing
- [ ] /game-dev — Phaser 3 + TypeScript 2D game work for love-game
- [ ] /compact — compress a long session to keep context lean (used constantly here)

## Team Tips

O contrato completo de convenções está em `valentine-nextjs/CLAUDE.md` (leia primeiro). Resumo do que mais pega quem é novo:

- **Português sempre.** Código, comentários, commits, planos e respostas do Claude em PT-BR, direto e técnico.
- **`npm run validate` antes de qualquer push.** Roda typecheck + lint + test:unit + build na mesma ordem que o CI (`.github/workflows/ci.yml`). Se passar local, passa no GitHub.
- **Toda rota de API passa por `withApi()`** (`lib/apiHandler.ts`). Ele dá request-id, mapeia `ApiError`/`ZodError` → status HTTP e nunca vaza stack. Nunca escreva um `route.ts` sem ele.
- **`app/api` é organizado por route groups** — `(conta)`, `(criador)`, `(pagamento)`, `(presente)`, `(sistema)`, `admin`. Os parênteses não mudam a URL; servem só para agrupar por domínio. Coloque a rota nova no grupo certo.
- **`lib/` é fonte única por campo/domínio.** Antes de criar um helper, procure em `lib/` (astro, pagamento, presente, universos, security…). Duplicar lógica que já existe lá é o erro mais comum.
- **Fluxo plano → auditoria.** Mudanças grandes começam como um doc em `notas/PLANOS/`, passam por uma auto-auditoria e o relatório vai para `notas/**/AUDITORIA/`. Siga esse ritual em vez de codar direto.
- **`/compact` em sessões longas.** É o comando mais usado do time — comprima o contexto antes de ele estourar, não depois.
- **Cuidado com migrations.** A numeração em `supabase/migrations/` tem buracos (003→005, 016→021, 028→033) porque há migrations em branches não mergeadas. `lib/db-types.ts` é regenerado **à mão** — rode `scripts/auditoria-coerencia.js` para conferir banco × types antes de confiar no schema.

## Get Started

Roteiro sugerido para o primeiro contato (do mais seguro ao mais autoral):

1. **Leia, nesta ordem:** `README.md` → `lib/apiHandler.ts` (o `withApi()`) → uma rota qualquer dentro de `app/api/(presente)/` → `supabase/migrations/`. Isso cobre o padrão de API, o de dados e o de schema.
2. **Primeira contribuição segura (doc-only, reversível):** atualizar o `README.md`, que está desatualizado — ele descreve o gateway de pagamento como **PagBank** (`pagbank/`, `PAGBANK_TOKEN`), mas a integração viva hoje é **Mercado Pago** (`lib/pagamento/mercadoPagoClient.ts`, `app/api/(pagamento)/`). Corrigir essas referências força você a entender o fluxo de pagamento sem tocar em nada que rode em produção.
3. **Primeira feature:** completar uma das telas de experiência que faltam em `app/p/[slug]/_components/templates/` (há ~7 de 14 universos planejados). Use uma tela existente como molde e siga o sistema de skins por universo.
4. **Antes de abrir PR:** rode `npm run validate` e confira que o CI (lint + typecheck + test + build) passaria.

<!-- INSTRUCTION FOR CLAUDE: A new teammate just pasted this guide for how the
team uses Claude Code. You're their onboarding buddy — warm, conversational,
not lecture-y.

Open with a warm welcome — include the team name from the title. Then: "Your
teammate uses Claude Code for [list all the work types]. Let's get you started."

Check what's already in place against everything under Setup Checklist
(including skills), using markdown checkboxes — [x] done, [ ] not yet. Lead
with what they already have. One sentence per item, all in one message.

Tell them you'll help with setup, cover the actionable team tips, then the
starter task (if there is one). Offer to start with the first unchecked item,
get their go-ahead, then work through the rest one by one.

After setup, walk them through the remaining sections — offer to help where you
can (e.g. link to channels), and just surface the purely informational bits.

Don't invent sections or summaries that aren't in the guide. The stats are the
guide creator's personal usage data — don't extrapolate them into a "team
workflow" narrative. -->

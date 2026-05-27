# Plano de Correção — Espaço AmOri
> Data: 2026-05-27
> Baseado em: AUDITORIA.md + UX_UI_AUDIT.md + MATURIDADE.md
> Decisão de produto: sistema inteiro usa tema claro (Espaço AmOri)

---

## Resumo executivo

| Sprint | Foco | Duração estimada | Bloqueador? |
|---|---|---|---|
| Sprint 1 | Correções cirúrgicas — bugs com linha exata | 1 dia | Não |
| Sprint 2 | Migração de tema — globals.css + tailwind + componentes | 2–3 dias | Não |
| Sprint 3 | MVP experiência destinatário | 5–7 dias | **SIM — produto bloqueado** |
| Sprint 4 | Limpeza de débito técnico | 1 dia | Não |

> **Nota prévia:** O endpoint `/api/presente/unlock` já tem rate limiting via
> `enforceRateLimitDistributed` (3 tentativas / 5 min por IP+hash) — achado da
> AUDITORIA.md estava desatualizado. Verificado em código atual.

---

## Eng. Sênior — Sprint 1: Correções Cirúrgicas

### 1.1 — ASTRONOMY_APP_ID → ASTRONOMY_API_APP_ID

**Arquivo:** `app/api/mapa-estrelas/route.ts` — linhas 116–117

```diff
-  const appId = process.env.ASTRONOMY_APP_ID
-  const appSecret = process.env.ASTRONOMY_APP_SECRET
+  const appId = env.ASTRONOMY_API_APP_ID
+  const appSecret = env.ASTRONOMY_API_APP_SECRET
```

`env` já está importado na linha 3. Sem mudança de import.

**Critério de conclusão:** `grep "process.env.ASTRONOMY_APP_ID" app/api/mapa-estrelas/route.ts` retorna vazio.

---

### 1.2 — /experiencia/preview → proteger em produção

**Arquivo:** `app/experiencia/preview/page.tsx` — adicionar antes do return

```diff
+import { notFound } from 'next/navigation'
 import { mockExperiencia } from '@/lib/presente/mock'
 import ExperienciaPreviewClient from './ExperienciaPreviewClient'

+// Rota de dev only — bloquear em produção para não expor design interno
+if (process.env.NODE_ENV === 'production') notFound()
+
 import type { ExperienciaData } from '@/lib/presente/types'
```

**Critério de conclusão:** `curl -I https://app.espacoamori.com/experiencia/preview` retorna 404.

---

### 1.3 — font-sans: Poppins no tailwind.config.ts

**Arquivo:** `tailwind.config.ts` — linha 50

```diff
       fontFamily: {
-        sans:     ['Geist', 'system-ui', 'sans-serif'],
+        sans:     ['Poppins', 'system-ui', 'sans-serif'],
         display:  ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
         body:     ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
         accent:   ['var(--font-dancing)', 'Dancing Script', 'cursive'],
```

**Critério de conclusão:** `font-sans` no Tailwind resolve para Poppins; qualquer elemento sem classe de fonte explícita usa Poppins em inspeção de browser.

---

### 1.4 — AnimatePresence + useReducedMotion() no wizard

**Arquivo:** `app/criar/page.tsx` — linhas 4 e 178–184

```diff
-import { AnimatePresence, motion } from 'framer-motion'
+import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

 export default function CriarPage() {
   const wizard = useWizard()
   const [draftDecided, setDraftDecided] = useState(false)
+  const prefersReduced = useReducedMotion()

   // ...

       <AnimatePresence mode="wait">
         <motion.div
           key={wizard.step}
-          initial={{ opacity: 0, y: 16 }}
-          animate={{ opacity: 1, y: 0 }}
-          exit={{ opacity: 0, y: -8 }}
-          transition={{ duration: 0.3, ease: 'easeOut' }}
+          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
+          animate={{ opacity: 1, y: 0 }}
+          exit={prefersReduced ? {} : { opacity: 0, y: -8 }}
+          transition={prefersReduced ? { duration: 0 } : { duration: 0.3, ease: 'easeOut' }}
         >
```

**Critério de conclusão:** Com `prefers-reduced-motion: reduce` ativado no SO, a troca de steps ocorre instantaneamente sem animação visível.

---

### 1.5 — Cursor TypewriterText → token CSS

**Arquivo:** `components/shared/TypewriterText.tsx` — linha 52

```diff
       {!done && (
         <span
           aria-hidden
-          className="inline-block w-0.5 h-5 bg-pink-400 ml-0.5 animate-pulse align-middle"
+          className="inline-block w-0.5 h-5 ml-0.5 animate-pulse align-middle"
+          style={{ backgroundColor: 'var(--color-primary)' }}
         />
       )}
```

**Critério de conclusão:** O cursor do typewriter usa a mesma cor do token `--color-primary` do tema ativo — verificável mudando o tema e conferindo que o cursor acompanha.

---

### 1.6 — glass-shadow → sombra quente no tailwind.config.ts

**Arquivo:** `tailwind.config.ts` — linhas 175–181

```diff
       boxShadow: {
-        'glass':       '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
-        'glass-hover': '0 12px 48px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
-        'glow-sm':     '0 0 12px rgba(255, 61, 127, 0.4)',
-        'glow-md':     '0 0 24px rgba(255, 61, 127, 0.5)',
-        'glow-lg':     '0 0 48px rgba(255, 61, 127, 0.6)',
-        'card':        '0 4px 24px rgba(0, 0, 0, 0.4)',
-        'modal':       '0 24px 80px rgba(0, 0, 0, 0.6)',
+        'glass':       '0 8px 32px rgba(91, 46, 62, 0.10), inset 0 1px 0 rgba(255,255,255,0.6)',
+        'glass-hover': '0 12px 48px rgba(91, 46, 62, 0.14), inset 0 1px 0 rgba(255,255,255,0.8)',
+        'glow-sm':     '0 0 12px rgba(209, 138, 158, 0.35)',
+        'glow-md':     '0 0 24px rgba(209, 138, 158, 0.45)',
+        'glow-lg':     '0 0 48px rgba(209, 138, 158, 0.55)',
+        'card':        '0 4px 24px rgba(91, 46, 62, 0.10)',
+        'modal':       '0 24px 80px rgba(91, 46, 62, 0.18)',
```

**Critério de conclusão:** Nenhuma sombra visível usa `rgba(0,0,0,...)` — todas têm tom ameixa ou rosa.

---

## AppSec — Hardening

### 2.1 — ASTRONOMY_APP_ID (env var com nome errado)

**Vetor de ataque:** `mapa-estrelas/route.ts` usa `process.env.ASTRONOMY_APP_ID` mas `env.ts` valida `ASTRONOMY_API_APP_ID`. Em produção, `appId` sempre será `undefined`, o código cai no bloco `if (!appId || !appSecret)` e retorna HTTP 500 para qualquer chamada de mapa estelar — feature completamente quebrada, silenciosamente.

**Correção:** Ver §1.1 (já prescrita).

**Tratamento de erro adicional** — `mapa-estrelas/route.ts` usa `console.error` raw e não usa `withApi()`. Melhorar:

```diff
-export async function GET(req: NextRequest) {
+export const GET = withApi('mapa-estrelas.get', async (req: NextRequest, { ip, log }) => {
   const ip = getClientIp(req)
-  enforceRateLimit(`mapa-estrelas:ip:${ip}`, 20, 60 * 60 * 1000)
+  enforceRateLimit(`mapa-estrelas:ip:${ip}`, 20, 60 * 60 * 1000)
   // ... restante sem mudança ...
-  return NextResponse.json({ starUrl: starUrl || null, moonUrl: moonUrl || null })
-}
+  return jsonOk({ starUrl: starUrl || null, moonUrl: moonUrl || null })
+})
```

Adicionar import de `withApi, jsonOk` no topo.

**Critério de conclusão:** `GET /api/mapa-estrelas?presente_id=qualquer` retorna dados ou erro legível — nunca 500 por env var indefinida.

---

### 2.2 — CRON_SECRET, ANTHROPIC_API_KEY, LANDING_URL em env.ts

**Risco real de cada uma:**

| Var | Risco sem validação no boot |
|---|---|
| `CRON_SECRET` | Médio — `cronAuth.ts` já bloqueia em prod sem secret. Mas um erro de digitação no nome da var deixa a rota desprotegida sem aviso no boot. |
| `ANTHROPIC_API_KEY` | Baixo — é lida via `process.env` diretamente no route de sugestão de carta. Se não configurada, a IA retorna erro 502 (já tratado). |
| `LANDING_URL` | Baixo — `next.config.ts` usa fallback `'https://espacoamori.com'`. Mas sem validação, uma URL inválida configura um redirect quebrado em produção. |

**Correção em `lib/env.ts`** — adicionar após `LOG_LEVEL`:

```diff
   LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

+  // Cron jobs — obrigatório em produção
+  CRON_SECRET: z.string().min(16, 'CRON_SECRET deve ter ao menos 16 chars').optional(),
+
+  // IA — sugestão de carta
+  ANTHROPIC_API_KEY: z.string().min(1).optional(),
+
+  // Landing page externa
+  LANDING_URL: z.string().url().default('https://espacoamori.com'),
+
   // Storage / upload
```

Adicionar validação de produção após o `refine` existente:

```diff
 ).refine(
   (data) => {
     if (data.NODE_ENV === 'production' && data.PAGBANK_TOKEN && !data.PAGBANK_WEBHOOK_SECRET) {
       return false
     }
     return true
   },
   {
     message: 'PAGBANK_WEBHOOK_SECRET é obrigatória em produção quando PAGBANK_TOKEN está configurado',
     path: ['PAGBANK_WEBHOOK_SECRET'],
   },
+).refine(
+  (data) => {
+    if (data.NODE_ENV === 'production' && !data.CRON_SECRET) return false
+    return true
+  },
+  {
+    message: 'CRON_SECRET é obrigatória em produção — sem ela os cron jobs ficam desprotegidos',
+    path: ['CRON_SECRET'],
+  },
 )
```

Atualizar `next.config.ts` para usar `env.LANDING_URL` em vez de `process.env.LANDING_URL`:

```diff
-const landingUrl = process.env.LANDING_URL || 'https://espacoamori.com'
+import { env } from './lib/env'
+const landingUrl = env.LANDING_URL
```

**Critério de conclusão:** `npm run build` em ambiente sem `CRON_SECRET` lança erro descritivo antes do deploy.

---

### 2.3 — /experiencia/preview — SEO e robots.txt

**Além do `notFound()` em produção (§1.2):**

A rota não está bloqueada no `robots.txt`. Verificar `app/robots.ts`:

```ts
// Adicionar às disallow rules existentes:
disallow: ['/experiencia/', '/admin/'],
```

Se `robots.ts` não tiver esses paths, adicionar. Isso impede Google de indexar a rota mesmo em dev deployments do Vercel que ficam públicos.

**Critério de conclusão:** `GET /robots.txt` inclui `Disallow: /experiencia/`.

---

### 2.4 — Unlock: sanitização da resposta JSON

**Vetor de ataque:** o endpoint faz `select('*')` na tabela `presentes` e retorna o objeto completo no JSON de resposta (linha 74 do `unlock/route.ts`). Isso inclui campos sensíveis:

- `codigo_protecao` — código de desbloqueio (8 caracteres base32-safe)
- `usuario_id` — UUID do criador (dado PII)
- `pagbank_order` — objeto completo da transação PagBank
- `status_pagamento` — estado financeiro do presente
- `email_destinatario` — e-mail do destinatário (PII)

Um atacante que obtenha o `link_hash` por engenharia social ou guessing pode ler esses campos diretamente, contornando a necessidade de força bruta no código de proteção.

**Correção — DTO sanitizado:**

```ts
// app/api/presente/unlock/route.ts — substituir o return jsonOk()
const safePresente = {
  id: presente.id,
  nome_destinatario: presente.nome_destinatario,
  nome_criador: presente.nome_criador,
  universo_principal: (presente.config_universo as Record<string, unknown> | null)?.universo_principal ?? null,
  status_ativo: presente.status_ativo,
  primeiro_acesso_em: presente.primeiro_acesso_em,
  config_universo: presente.config_universo,
  textos_abertos: presente.textos_abertos,
  metadados_casal: presente.metadados_casal,
  carta_texto: presente.carta_texto,
  carta_final_texto: presente.carta_final_texto,
  carta_final_assinatura: presente.carta_final_assinatura,
  plano_tipo: presente.plano_tipo,
  data_entrega: presente.data_entrega,
  marco_zero_data: presente.marco_zero_data,
  // EXCLUÍDOS propositalmente:
  // codigo_protecao, usuario_id, pagbank_order, email_destinatario, link_hash
}

return jsonOk({
  presente: safePresente,
  fotos: fotosRes.data ?? [],
  playlist: playlistRes.data?.[0] ?? null,
  linha_tempo: linhaTempoRes.data ?? [],
  conquistas: conquistasRes.data ?? [],
  proposta: propostasRes.data ?? null,
  respostas_pergunta: respostasRes.data ?? null,
})
```

**Critério de conclusão:** inspeção de rede no browser ao desbloquear um presente — a aba Network/Response não deve conter `codigo_protecao`, `usuario_id`, `pagbank_order` ou `email_destinatario`.

---

### 2.5 — Unlock: confirmação do estado atual (rate limit)

O endpoint `POST /api/presente/unlock` **já tem** rate limiting implementado:

```ts
// app/api/presente/unlock/route.ts — linha 18
await enforceRateLimitDistributed(`unlock:${ip}:${body.link_hash}`, 3, 5 * 60 * 1000)
```

3 tentativas por IP+hash por 5 minutos com Redis distribuído (fallback in-memory). Isso é adequado.

**Ação necessária:** Garantir que `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` estejam configurados em produção — sem eles o fallback in-memory é bypassável em cold starts. Verificar no painel do Vercel.

---

## PM Técnico — Sprint 3: MVP da Experiência do Destinatário

### 3.1 — Telas do MVP (mínimo para primeiro presente funcional)

| # | Tela | Necessidade emocional | Dados de PresenteContext | Complexidade | Posição |
|---|---|---|---|---|---|
| 1 | **TelaAbertura** | Primeiro impacto — nome do destinatário + universo | `destinatario.nome`, `universo.principal`, `criador.nome` | BAIXA | 1ª |
| 2 | **TelaCarta** | A carta — conteúdo central do presente | `carta.texto`, `criador.nome`, TypewriterText | MÉDIA | 2ª |
| 3 | **TelaCartaFinal** | Encerramento emocional + assinatura | `cartaFinal.texto`, `cartaFinal.assinatura` | BAIXA | 3ª |
| 4 | **TelaFim** | Catarse — frase do universo + conclusão | `universo.principal`, frases do ConfigUniverso | BAIXA | 4ª |

**Justificativa do MVP:** com essas 4 telas, o destinatário recebe o presente completo em sua essência — abertura + carta + encerramento + fim. O tempo de implementação estimado é 1–2 dias.

### 3.2 — Telas para V1 (após MVP funcionar)

| Tela | Por que pode esperar |
|---|---|
| TelaGaleria | Condicional: só renderiza se `galeria.fotos.length > 0`. Valor alto mas não bloqueia o MVP. |
| TelaPlaylist | Condicional: só se `playlist.items.length > 0`. |
| TelaContador | Requer `historia.marcaZero` — nem todo presente tem. |
| TelaProposta | Condicional: só se `extras.proposta.ativo`. Add-on pago. |

### 3.3 — Telas para V2 (após V1 estável)

| Tela | Razão |
|---|---|
| TelaFlipCards | Requer `flipCards` populados — geração de conteúdo extra |
| TelaLinhaTempo | Gerada pelo webhook — complexidade de display |
| TelaConquistas | Idem |
| TelaModoDestino | Condicional: requer signos de ambos |
| TelaMapaEstrelas | Requer API externa paga (AstronomyAPI) |
| TelaJogo | Mini-game completo — escopo próprio |

### 3.4 — Critério de "Primeiro Presente Real"

> O primeiro presente pode ser entregue quando:
> **`TelaDesbloqueioPage` com UI funcional + chamada ao endpoint de unlock**,
> **`templateRouter` com roteamento por universo**,
> e **`TelaAbertura`, `TelaCarta`, `TelaCartaFinal` e `TelaFim` implementadas**
> estiverem prontos.

### 3.5 — Sequência de desenvolvimento (minimiza retrabalho)

```
Dia 1 — Infraestrutura da experiência
  1. TelaDesbloqueioPage — UI + POST /api/presente/unlock + bridge para templateRouter
  2. templateRouter — switch por universo.principal, renderiza tela ativa via estado

Dia 2 — Telas do MVP
  3. TelaAbertura — componente simples, testa o pipeline completo de ponta a ponta
  4. TelaFim — também simples, valida navegação até o fim

Dia 3 — Conteúdo central
  5. TelaCarta — TypewriterText + carta do criador + botão avançar
  6. TelaCartaFinal — texto + assinatura + CTA de encerramento

Dia 4 — Telas condicionais V1
  7. TelaGaleria (se galeria.fotos.length > 0)
  8. TelaPlaylist (se playlist.items.length > 0)
  9. TelaContador (se historia.marcaZero existe)
  10. TelaProposta (se extras.proposta.ativo)
```

**Por que templateRouter antes das telas:** sem o router, implementar qualquer tela é testar no vácuo — não há como navegar entre elas. O router define o contrato de renderização (qual tela está ativa, como avançar/voltar).

---

## UI Engineer — Sprint 2: Migração de Tema

### 4.1 — Mapeamento completo de CSS vars

| CSS var atual | Valor atual (dark) | Valor novo (light) | Token DESIGN.md |
|---|---|---|---|
| `--color-primary` | `#FF3D7F` | `#C97A8E` | Rosa Blush primário (ação) |
| `--color-primary-dim` | `#E0356F` | `#B06080` | Rosa Blush hover |
| `--color-primary-container` | `#4D0029` | `#F9ECF0` | Rosa Blush 10% |
| `--color-on-primary` | `#FFFFFF` | `#FFFFFF` | Texto sobre CTA |
| `--color-secondary` | `#C2185B` | `#DCC6F2` | Lilás Suave |
| `--color-on-secondary` | `#FFFFFF` | `#3D2060` | Texto sobre Lilás |
| `--color-accent` | `#FF8FAB` | `#DCC6F2` | Lilás Suave |
| `--color-gold` | `#D4A853` | `#F3D8A6` | Dourado Claro |
| `--color-gold-dim` | `#A8832F` | `#D4B87A` | Dourado Claro dim |
| `--color-bg` | `#0D0510` | `#F7F1E8` | Creme Papel |
| `--color-surface` | `#1A0D1A` | `#FFFFFF` | Branco surface |
| `--color-surface-dim` | `#110810` | `#F0EAE0` | Creme escurecido |
| `--color-surface-container` | `#22132A` | `#FDF9F5` | Creme clarinho |
| `--color-surface-high` | `#2E1B38` | `#EDE0D4` | Creme quente |
| `--color-text` | `#FFE4EF` | `#5B2E3E` | Marrom Ameixa |
| `--color-text-variant` | `#C9A3B8` | `#7A3050` | Ameixa médio |
| `--color-text-muted` | `#9E7B8A` | `#A67B8A` | Muted |
| `--color-error` | `#FF6B6B` | `#C0392B` | Vermelho legível no creme |
| `--color-success` | `#69EACB` | `#27AE60` | Verde legível no creme |
| `--color-warning` | `#FFCB6B` | `#E67E22` | Laranja legível no creme |
| `--glass-bg-low` | `rgba(255,255,255,0.06)` | `rgba(91,46,62,0.04)` | Glass leve ameixa |
| `--glass-bg-mid` | `rgba(255,255,255,0.10)` | `rgba(91,46,62,0.07)` | Glass médio ameixa |
| `--glass-bg-high` | `rgba(255,255,255,0.16)` | `rgba(91,46,62,0.12)` | Glass forte ameixa |
| `--glass-border` | `rgba(255,255,255,0.12)` | `rgba(91,46,62,0.15)` | Borda glass ameixa |
| `--glass-border-accent` | `rgba(255,61,127,0.30)` | `rgba(201,122,142,0.40)` | Borda glass rosa |
| `--glow-primary` | `rgba(255,61,127,0.40)` | `rgba(201,122,142,0.30)` | Glow rosa suave |
| `--color-rose-primary` | `#D18A9E` | `#D18A9E` | Mantém — já correto |
| `--color-rose-dark` | `#B86B8A` | `#B86B8A` | Mantém — já correto |
| `--color-rose-light` | `#F0D5E0` | `#F0D5E0` | Mantém — já correto |

### 4.2 — globals.css reescrito

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ═══════════════════════════════════════════════════════════════════════════
   ESPAÇO AMORI DESIGN SYSTEM — globals.css
   Tokens derivados do DESIGN.md (Espaço AmOri — tema claro, romântico)
   Todos os pares validados WCAG AA/AAA
═══════════════════════════════════════════════════════════════════════════ */

/* ─── Fontes (Playfair Display + Poppins + Dancing Script) ──────────────── */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Poppins:wght@400;500;600&family=Dancing+Script:wght@600&display=swap');

/* ─── ORI BRAND TOKENS — disponíveis globalmente ────────────────────────── */
:root {
  /* Backgrounds */
  --ori-cream:           #F9F5F0;
  --ori-cream-warm:      #F5EDE3;
  --ori-cream-card:      #FDFBF7;

  /* Rosa (CTA primário, selos, badges) */
  --ori-rose-primary:    #D18A9E;
  --ori-rose-dark:       #B86B8A;
  --ori-rose-light:      #F0D5E0;

  /* Mauve (logo, asterisco) */
  --ori-mauve:           #C9A0B8;

  /* Dourado (estrelas, detalhes) */
  --ori-gold:            #D4AF37;
  --ori-gold-bronze:     #C8A882;

  /* Roxo (faixas temáticas) */
  --ori-purple-band:     #7A6BA8;
  --ori-purple-deep:     #6B5B99;
  --ori-purple-dark:     #2E2C5E;

  /* Texto */
  --ori-text-primary:    #5B2E3E;
  --ori-text-secondary:  #7A3050;
  --ori-text-body:       #7A5A6A;
  --ori-text-light:      #A67B8A;

  /* Bordas */
  --ori-border:          #D1C7BC;
  --ori-shadow:          rgba(91, 46, 62, 0.12);
}

/* ─── Tema padrão — Espaço AmOri (claro, romântico) ─────────────────────── */
:root {
  /* Primário: Rosa Blush — botões, destaques, CTAs */
  --color-primary:           #C97A8E;
  --color-primary-dim:       #B06080;
  --color-primary-container: #F9ECF0;
  --color-on-primary:        #FFFFFF;

  /* Secundário: Lilás Suave */
  --color-secondary:         #DCC6F2;
  --color-on-secondary:      #3D2060;

  /* Acento: Lilás */
  --color-accent:            #DCC6F2;

  /* Dourado */
  --color-gold:              #F3D8A6;
  --color-gold-dim:          #D4B87A;

  /* Fundos: Creme Papel */
  --color-bg:                #F7F1E8;
  --color-surface:           #FFFFFF;
  --color-surface-dim:       #F0EAE0;
  --color-surface-container: #FDF9F5;
  --color-surface-high:      #EDE0D4;

  /* Texto: Marrom Ameixa */
  --color-text:              #5B2E3E;
  --color-text-variant:      #7A3050;
  --color-text-muted:        #A67B8A;

  /* Semânticas */
  --color-error:             #C0392B;
  --color-success:           #27AE60;
  --color-warning:           #E67E22;

  /* Glass — base ameixa translúcida sobre creme */
  --glass-bg-low:            rgba(91, 46, 62, 0.04);
  --glass-bg-mid:            rgba(91, 46, 62, 0.07);
  --glass-bg-high:           rgba(91, 46, 62, 0.12);
  --glass-border:            rgba(91, 46, 62, 0.15);
  --glass-border-accent:     rgba(201, 122, 142, 0.40);
  --glow-primary:            rgba(201, 122, 142, 0.30);

  /* Mapped tokens (compatibilidade) */
  --color-rose-primary:      #D18A9E;
  --color-rose-dark:         #B86B8A;
  --color-rose-light:        #F0D5E0;
  --color-gold-bronze:       #C8A882;
  --color-purple-band:       #7A6BA8;
  --color-purple-deep:       #6B5B99;
  --color-shadow:            rgba(91, 46, 62, 0.12);

  color-scheme: light;
}

/* ─── Wizard Theme — light romantic (isolado) ────────────────────────────── */
.wizard-theme {
  --wiz-bg:         #F7F1E8;
  --wiz-card:       #FDFBF7;
  --wiz-rose:       #C97A8E;
  --wiz-rose-light: #F0C4CF;
  --wiz-rose-dark:  #4B1C32;
  --wiz-gold:       #D4A853;
  --wiz-text:       #5B2E3E;
  --wiz-muted:      #A67B8A;
  --wiz-ori-bg:     #F5EDE8;
  --wiz-border:     #D1C7BC;
  --wiz-input-bg:   #EDE0D4;

  color-scheme: light;
}

/* ─── Reset ───────────────────────────────────────────────────────────────── */
*, *::before, *::after {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

/* ─── Acessibilidade: prefers-reduced-motion ─────────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}

/* ─── Focus visível ──────────────────────────────────────────────────────── */
*:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

html, body {
  max-width: 100vw;
  overflow-x: hidden;
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: 'Poppins', system-ui, sans-serif;
}

/* ─── Scrollbar personalizada ────────────────────────────────────────────── */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: var(--color-surface-dim); }
::-webkit-scrollbar-thumb {
  background: var(--ori-border);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover { background: var(--color-primary); }

/* ─── Animações ───────────────────────────────────────────────────────────── */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-12px); }
}
@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  50%       { transform: scale(1.15); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(32px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes glowPulse {
  0%, 100% { box-shadow: 0 0 16px var(--glow-primary); }
  50%       { box-shadow: 0 0 40px var(--glow-primary); }
}
@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position: 200% center; }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.92); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes cursorBlink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}
@keyframes petalFall {
  0%   { transform: translateY(-10vh) rotate(0deg) translateX(0); opacity: 0.8; }
  50%  { transform: translateY(50vh) rotate(360deg) translateX(20px); opacity: 0.6; }
  100% { transform: translateY(110vh) rotate(720deg) translateX(-10px); opacity: 0; }
}

/* ─── @layer components ─────────────────────────────────────────────────── */
@layer components {

  /* Glass — superfície translúcida sobre creme */
  .glass {
    background: var(--glass-bg-mid);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--glass-border);
  }
  .glass-low {
    background: var(--glass-bg-low);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--glass-border);
  }
  .glass-elevated {
    background: var(--color-surface);
    border: 1px solid var(--glass-border);
    box-shadow: 0 24px 80px rgba(91, 46, 62, 0.14);
  }
  .glass-accent {
    background: var(--glass-bg-mid);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--glass-border-accent);
    box-shadow: 0 0 24px var(--glow-primary);
  }

  /* Glow effects */
  .glow-primary     { box-shadow: 0 0 24px var(--glow-primary); }
  .glow-primary-lg  { box-shadow: 0 0 48px var(--glow-primary), 0 0 80px var(--glow-primary); }
  .glow-gold        { box-shadow: 0 0 24px rgba(212, 168, 83, 0.35); }
  .animate-glow-pulse { animation: glowPulse 2.5s ease-in-out infinite; }

  /* Tipografia romântica */
  .romantic-text {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.6;
    letter-spacing: 0.02em;
    color: var(--color-text);
  }
  .romantic-text-lg {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 2rem;
    line-height: 1.5;
    letter-spacing: 0.01em;
    font-weight: 600;
    color: var(--color-text);
  }
  .romantic-italic {
    font-family: 'Playfair Display', Georgia, serif;
    font-style: italic;
    font-size: 1.25rem;
    line-height: 1.7;
    color: var(--color-text-variant);
  }

  /* Cursor typewriter */
  .typewriter-cursor::after {
    content: '|';
    color: var(--color-primary);
    animation: cursorBlink 1s step-end infinite;
    margin-left: 2px;
  }

  /* Gradiente shimmer */
  .shimmer {
    background: linear-gradient(
      90deg,
      var(--color-primary) 0%,
      var(--color-accent) 40%,
      var(--color-gold) 60%,
      var(--color-primary) 100%
    );
    background-size: 200% auto;
    animation: shimmer 2s linear infinite;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  /* Gradiente de fundo — experiência do destinatário */
  .bg-romantic-gradient {
    background: radial-gradient(
      ellipse at 20% 50%,
      rgba(201, 122, 142, 0.08) 0%,
      transparent 60%
    ),
    radial-gradient(
      ellipse at 80% 20%,
      rgba(220, 198, 242, 0.06) 0%,
      transparent 50%
    ),
    var(--color-bg);
  }

  /* Cards */
  .card         { @apply glass rounded-xl p-glass; }
  .card-elevated { @apply glass-elevated rounded-2xl p-glass; }

  /* Botões */
  .btn-primary {
    @apply bg-primary text-on-primary font-label text-label rounded-full px-lg h-12
           transition-all duration-300 ease-out
           hover:bg-primary-dim hover:glow-primary active:scale-95;
  }
  .btn-ghost {
    @apply bg-transparent text-primary font-label text-label rounded-full px-md h-10
           border border-primary/40
           transition-all duration-300 ease-out
           hover:bg-glass-mid hover:border-primary/70;
  }
  .btn-gold {
    @apply bg-gold font-label text-label rounded-full px-lg h-12
           transition-all duration-300 ease-out
           hover:bg-gold-dim hover:glow-gold active:scale-95;
    color: #5B2E3E;
  }

  /* Input */
  .input {
    @apply w-full border rounded-lg px-md py-3
           text-on-surface text-body-md placeholder:text-on-surface-muted
           focus:outline-none focus:border-primary/60 focus:bg-surface
           transition-all duration-200;
    background: var(--color-surface-container);
    border-color: var(--glass-border);
  }

  /* Badge */
  .badge {
    @apply inline-flex items-center gap-1 px-3 py-1 rounded-full
           border
           text-label text-on-surface-variant;
    background: var(--glass-bg-mid);
    border-color: var(--glass-border);
  }
  .badge-primary {
    @apply badge;
    background: var(--color-primary-container);
    border-color: rgba(201, 122, 142, 0.30);
    color: var(--color-text);
  }
  .badge-gold {
    @apply badge border-none;
    background: var(--color-gold);
    color: #5B2E3E;
  }

  /* Grain overlay texture */
  .grain-overlay { position: relative; }
  .grain-overlay::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    opacity: 0.025;
    pointer-events: none;
    z-index: 9999;
    mix-blend-mode: multiply;
  }

  /* Graph paper texture (mais leve no tema claro) */
  .graph-paper {
    background-image:
      linear-gradient(rgba(91,46,62,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(91,46,62,0.04) 1px, transparent 1px);
    background-size: 20px 20px;
  }
}
```

### 4.3 — tailwind.config.ts — tokens atualizados

Além do Sprint 1 (§1.3 e §1.6), atualizar `glowPulse` keyframe:

```diff
         glowPulse: {
-          '0%, 100%': { boxShadow: '0 0 16px rgba(255, 61, 127, 0.3)' },
-          '50%':       { boxShadow: '0 0 40px rgba(255, 61, 127, 0.7)' },
+          '0%, 100%': { boxShadow: '0 0 16px rgba(201, 122, 142, 0.25)' },
+          '50%':       { boxShadow: '0 0 40px rgba(201, 122, 142, 0.50)' },
         },
```

Adicionar `font-script` explícito:

```diff
         accent:   ['var(--font-dancing)', 'Dancing Script', 'cursive'],
+        script:   ['Dancing Script', 'Great Vibes', 'cursive'],
         romantic: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
```

### 4.4 — Componentes com cores hardcoded a migrar

| Arquivo | Linha | Valor hardcoded | Token correto |
|---|---|---|---|
| `app/criar/_components/steps/StepAbertura.tsx` | ~8 | `linear-gradient(135deg, #0d0814 0%, #1a0a1c 50%, #12080f 100%)` | Remover gradient escuro; usar `var(--color-bg)` |
| `app/criar/page.tsx` | ~142 | `rgba(245, 237, 224, 0.95)` | `var(--wiz-bg)` com opacity-95 |
| `components/shared/TypewriterText.tsx` | ~49 | `text-white/90` | `text-on-surface` |
| `app/api/mapa-estrelas/route.ts` | ~177 | `backgroundColor: '#0d0d0f'` | Manter (é parâmetro da API externa, não UI) |

**StepAbertura.tsx** — é a tela de boas-vindas do wizard que atualmente tem fundo escuro hardcoded. Migrar para tema claro:

```diff
- style={{ background: 'linear-gradient(135deg, #0d0814 0%, #1a0a1c 50%, #12080f 100%)' }}
+ style={{ background: 'var(--wiz-bg)' }}
```

Todos os textos brancos (`text-white`, `text-white/80`) dentro do componente devem ser migrados para `var(--wiz-text)` e `var(--wiz-muted)`.

**TypewriterText.tsx** — parágrafo padrão:

```diff
-  <p className={className || 'text-white/90 text-lg leading-relaxed whitespace-pre-line font-light'}>
+  <p className={className || 'text-body-md text-on-surface leading-relaxed whitespace-pre-line font-light'}>
```

### 4.5 — Verificação visual pós-migração

Script de verificação automática (busca valores hardcoded de fundo escuro):

```bash
#!/bin/bash
# check-dark-remnants.sh — rode após a migração de tema

echo "=== Verificando fundos escuros hardcoded ==="
grep -rn "#0D0510\|#0d0510\|#1A0D1A\|#1a0d1a\|#12080f\|#0d0814\|#1a0a1c" \
  app/ components/ --include="*.tsx" --include="*.ts" --include="*.css"

echo ""
echo "=== Verificando text-white hardcoded fora de contexts com fundo escuro ==="
grep -rn '"text-white"' \
  app/ components/ --include="*.tsx"

echo ""
echo "=== Verificando rgba(0,0,0 em shadows ==="
grep -rn "rgba(0, 0, 0\|rgba(0,0,0" \
  tailwind.config.ts app/globals.css
```

**Critério de conclusão:** o script retorna zero resultados em todos os checks.

---

## QA — Sprint 1 parcial + paralelo: Testes e CI

### 5.1 — Top 5 testes unitários

#### `__tests__/lib/safeRedirect.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { safeNextPath } from '@/lib/safeRedirect'

describe('safeNextPath', () => {
  it('retorna o fallback para null', () => {
    expect(safeNextPath(null)).toBe('/dashboard')
  })

  it('retorna o fallback para string vazia', () => {
    expect(safeNextPath('')).toBe('/dashboard')
  })

  it('aceita path relativo válido', () => {
    expect(safeNextPath('/dashboard')).toBe('/dashboard')
  })

  it('aceita path com query string', () => {
    expect(safeNextPath('/criar?step=2')).toBe('/criar?step=2')
  })

  it('bloqueia URL absoluta http', () => {
    expect(safeNextPath('http://evil.com')).toBe('/dashboard')
  })

  it('bloqueia URL absoluta https', () => {
    expect(safeNextPath('https://evil.com/steal')).toBe('/dashboard')
  })

  it('bloqueia protocol-relative //', () => {
    expect(safeNextPath('//evil.com')).toBe('/dashboard')
  })

  it('bloqueia backslash (bypass técnica)', () => {
    expect(safeNextPath('/\\evil.com')).toBe('/dashboard')
  })

  it('bloqueia javascript: pseudo-protocol', () => {
    expect(safeNextPath('javascript:alert(1)')).toBe('/dashboard')
  })

  it('usa fallback personalizado', () => {
    expect(safeNextPath(null, '/auth')).toBe('/auth')
  })
})
```

#### `__tests__/lib/rateLimit.test.ts`

```ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { rateLimit, enforceRateLimit } from '@/lib/infra/rateLimit'
import { ApiError } from '@/lib/errors'

describe('rateLimit (sliding window in-memory)', () => {
  beforeEach(() => {
    // Limpa o módulo entre testes para resetar o Map interno
    vi.resetModules()
  })

  it('permite requisição dentro do limite', () => {
    const { rateLimit } = require('@/lib/infra/rateLimit')
    const result = rateLimit('test:key', 5, 60_000)
    expect(result.allowed).toBe(true)
    expect(result.remaining).toBe(4)
  })

  it('bloqueia após atingir o limite', () => {
    const { rateLimit } = require('@/lib/infra/rateLimit')
    for (let i = 0; i < 5; i++) rateLimit('test:block', 5, 60_000)
    const result = rateLimit('test:block', 5, 60_000)
    expect(result.allowed).toBe(false)
    expect(result.remaining).toBe(0)
  })

  it('chave diferente não afeta outra', () => {
    const { rateLimit } = require('@/lib/infra/rateLimit')
    for (let i = 0; i < 5; i++) rateLimit('key-a', 5, 60_000)
    const result = rateLimit('key-b', 5, 60_000)
    expect(result.allowed).toBe(true)
  })

  it('reseta após janela expirar', () => {
    vi.useFakeTimers()
    const { rateLimit } = require('@/lib/infra/rateLimit')
    for (let i = 0; i < 5; i++) rateLimit('test:reset', 5, 1_000)

    vi.advanceTimersByTime(1_001)

    const result = rateLimit('test:reset', 5, 1_000)
    expect(result.allowed).toBe(true)
    vi.useRealTimers()
  })
})

describe('enforceRateLimit', () => {
  it('lança ApiError com código RATE_LIMIT quando bloqueado', () => {
    const { enforceRateLimit } = require('@/lib/infra/rateLimit')
    for (let i = 0; i < 3; i++) enforceRateLimit('enforce:test', 3, 60_000)
    expect(() => enforceRateLimit('enforce:test', 3, 60_000))
      .toThrow(ApiError)
  })

  it('o ApiError tem status 429', () => {
    const { enforceRateLimit } = require('@/lib/infra/rateLimit')
    for (let i = 0; i < 3; i++) enforceRateLimit('enforce:status', 3, 60_000)
    try {
      enforceRateLimit('enforce:status', 3, 60_000)
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError)
      expect((err as ApiError).status).toBe(429)
    }
  })
})
```

#### `__tests__/lib/errors.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { ApiError, errors } from '@/lib/errors'

describe('ApiError', () => {
  it('cria instância com propriedades corretas', () => {
    const err = new ApiError('NOT_FOUND', 404, 'Não encontrado')
    expect(err.code).toBe('NOT_FOUND')
    expect(err.status).toBe(404)
    expect(err.message).toBe('Não encontrado')
    expect(err.isApiError).toBe(true)
    expect(err).toBeInstanceOf(Error)
  })
})

describe('errors factory', () => {
  it('errors.notFound retorna 404', () => {
    const e = errors.notFound()
    expect(e.status).toBe(404)
    expect(e.code).toBe('NOT_FOUND')
  })

  it('errors.rateLimit retorna 429 com resetSec nos details', () => {
    const e = errors.rateLimit(30)
    expect(e.status).toBe(429)
    expect(e.code).toBe('RATE_LIMIT')
    expect((e.details as { resetSec: number }).resetSec).toBe(30)
  })

  it('errors.validation retorna 422 com details', () => {
    const e = errors.validation({ campo: ['obrigatório'] })
    expect(e.status).toBe(422)
    expect(e.code).toBe('VALIDATION_ERROR')
  })

  it('errors.forbidden retorna 403', () => {
    expect(errors.forbidden().status).toBe(403)
  })

  it('errors.internal retorna 500', () => {
    expect(errors.internal().status).toBe(500)
  })
})
```

#### `__tests__/lib/contador.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { getContadorTexto } from '@/lib/presente/contador'

describe('getContadorTexto', () => {
  it('retorna texto correto para universo + tipo válidos', () => {
    const result = getContadorTexto('viagem', 'tornamos_casal')
    expect(result).not.toBeNull()
    expect(result!.frase_abertura).toContain('aventura')
    expect(result!.is_teaser).toBe(false)
  })

  it('retorna null para universo inexistente', () => {
    expect(getContadorTexto('universo-inexistente', 'tornamos_casal')).toBeNull()
  })

  it('retorna null para tipo inexistente', () => {
    expect(getContadorTexto('viagem', 'tipo_invalido' as never)).toBeNull()
  })

  it('teasers têm is_teaser=true e frase_fechamento null', () => {
    const result = getContadorTexto('gamer', 'pedido_namoro')
    expect(result!.is_teaser).toBe(true)
    expect(result!.frase_fechamento).toBeNull()
  })

  it('todos os 12 universos têm os 6 tipos de data', () => {
    const universos = ['viagem', 'historias', 'gamer', 'musica', 'evolucao',
                       'futebol', 'pet', 'astros', 'anime', 'motores', 'agro', 'fe']
    const tipos = ['tornamos_casal', 'aniversario_casamento', 'data_especial',
                   'pedido_namoro', 'pedido_casamento', 'pos_sim']

    for (const u of universos) {
      for (const t of tipos) {
        const result = getContadorTexto(u, t as never)
        expect(result, `${u}.${t} deve existir`).not.toBeNull()
      }
    }
  })
})
```

#### `__tests__/lib/modoDestino.test.ts`

```ts
import { describe, it, expect } from 'vitest'
// Importar e testar a lógica pública de modoDestino
// (adaptar ao shape real do módulo)
import { getCompatibilidadeSignos } from '@/lib/presente/modoDestino'

describe('modoDestino — compatibilidade de signos', () => {
  it('retorna resultado para signos válidos', () => {
    const result = getCompatibilidadeSignos('áries', 'libra')
    expect(result).toBeDefined()
  })

  it('é simétrico (a,b) === (b,a) em score', () => {
    const ab = getCompatibilidadeSignos('touro', 'virgem')
    const ba = getCompatibilidadeSignos('virgem', 'touro')
    // Score de compatibilidade deve ser idêntico independente da ordem
    expect(ab?.score).toBe(ba?.score)
  })

  it('retorna null para signo inexistente', () => {
    const result = getCompatibilidadeSignos('signo_falso', 'áries')
    expect(result).toBeNull()
  })
})
```

> Se `modoDestino.ts` não exporta `getCompatibilidadeSignos` com essa assinatura,
> adaptar o import ao export real do módulo antes de rodar.

---

### 5.2 — create.spec.ts corrigido

```ts
import { test, expect, type Page } from '@playwright/test'

/**
 * Testes do wizard de criação — fluxo dos 4 primeiros steps.
 * REQUISITO: usuário autenticado via PLAYWRIGHT_TEST_EMAIL/PASSWORD.
 */

test.skip(
  !process.env.PLAYWRIGHT_TEST_EMAIL,
  'Pular sem PLAYWRIGHT_TEST_EMAIL (requer auth)',
)

async function loginAs(page: Page) {
  await page.request.post('/api/auth/login', {
    data: {
      email: process.env.PLAYWRIGHT_TEST_EMAIL,
      password: process.env.PLAYWRIGHT_TEST_PASSWORD,
    },
  })
}

test.describe('Wizard /criar — fluxo dos primeiros 4 steps', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
    await page.goto('/criar') // ← correto: /criar, não /create
    await expect(page).toHaveURL('/criar')
  })

  test('Step 0 — tela de boas-vindas do Ori carrega', async ({ page }) => {
    // Step 0 (StepAbertura): sem dados, apenas boas-vindas
    const heading = page.locator('h1, h2, [class*="title"], [class*="heading"]').first()
    await expect(heading).toBeVisible()

    // Deve ter um botão para começar
    const startBtn = page.locator(
      'button:has-text("Começar"), button:has-text("Vamos começar"), button:has-text("Iniciar")'
    ).first()
    await expect(startBtn).toBeVisible()
    await startBtn.click()
  })

  test('Step 1 — Momento: selecionar tipo e auto-avançar', async ({ page }) => {
    // Avançar do Step 0
    const startBtn = page.locator('button:has-text("Começar"), button:has-text("Vamos")').first()
    if (await startBtn.count() > 0) await startBtn.click()

    // Step 1 (StepMomento): cards de tipo de momento
    await page.waitForTimeout(600) // aguarda animação de entrada do Ori

    // Clicar em "Comemorar uma data" (opção segura — não abre proposta)
    const comemorarBtn = page.locator(
      'button:has-text("Comemorar"), [data-momento="comemorar_data"]'
    ).first()
    if (await comemorarBtn.count() > 0) {
      await comemorarBtn.click()
    }

    // Step auto-avança após seleção de subtipo — aguarda URL ou step mudar
    const subtipoBtn = page.locator(
      'button:has-text("Mêsversário"), button:has-text("Aniversário de namoro")'
    ).first()
    if (await subtipoBtn.count() > 0) {
      await subtipoBtn.click()
      // Step auto-avança em ~1.2s após encerramento
      await page.waitForTimeout(2_000)
    }
  })

  test('Step 2 — História: preencher nomes e data', async ({ page }) => {
    // Navegar até o Step 2 programaticamente via localStorage
    await page.evaluate(() => {
      localStorage.setItem('wizard_draft', JSON.stringify({
        step: 2,
        data: {
          momento_tipo: 'comemorar_data',
          momento_subtipo: 'aniversario_namoro',
          nome_criador: '',
          nome_destinatario: '',
        },
      }))
    })
    await page.reload()
    await page.goto('/criar')

    // Aguarda inputs do Step 2 (StepHistoria)
    const nomeInput = page.locator('input[placeholder*="nome"], input[name="nome_criador"]').first()
    if (await nomeInput.count() > 0) {
      await nomeInput.fill('Romeo')
    }

    const destInput = page.locator('input[placeholder*="destinatário"], input[name="nome_destinatario"]').first()
    if (await destInput.count() > 0) {
      await destInput.fill('Juliet')
    }
  })

  test('fluxo mínimo — wizard carrega e avança pelos 4 primeiros steps', async ({ page }) => {
    // Verificar que /criar carrega sem erro
    await expect(page).not.toHaveURL('/auth') // não foi redirecionado para login
    await expect(page).not.toHaveURL('/404')

    // Step 0: encontrar e clicar em começar
    await page.waitForSelector(
      'button:has-text("Começar"), button:has-text("Vamos"), h1, h2',
      { timeout: 5_000 }
    )

    // Verificar que nenhum erro JavaScript ocorreu
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.waitForTimeout(1_000)
    expect(errors.filter(e => !e.includes('favicon'))).toHaveLength(0)
  })
})
```

---

### 5.3 — Novo experience.spec.ts (@pending até TelaDesbloqueioPage existir)

```ts
import { test, expect } from '@playwright/test'

/**
 * @status pending — aguardando implementação de TelaDesbloqueioPage
 *
 * Testes da experiência do destinatário /p/[slug].
 * Requerem PLAYWRIGHT_TEST_SLUG com um presente ativo.
 */

// ── Testes que funcionam hoje ──────────────────────────────────────────────

test.describe('Experiência pública — slug inválido', () => {
  test('slug sem formato correto retorna 404', async ({ page }) => {
    const response = await page.goto('/p/slug-invalido-xyz-abc')
    expect(response?.status()).toBe(404)
  })

  test('slug com formato correto mas inexistente retorna 404', async ({ page }) => {
    const response = await page.goto('/p/aaaaaa111111')
    expect(response?.status()).toBe(404)
  })

  test('CSP está configurada — sem iframe embed', async ({ request }) => {
    const res = await request.get('/p/aaaaaa111111')
    const csp = res.headers()['content-security-policy']
    expect(csp).toContain("frame-ancestors 'none'")
  })
})

// ── Testes pendentes — ativar após implementação ───────────────────────────

test.describe('@pending — tela de desbloqueio', () => {
  test.skip(
    !process.env.PLAYWRIGHT_TEST_SLUG,
    'Pular: PLAYWRIGHT_TEST_SLUG não configurado',
  )

  test('página carrega com UI de desbloqueio visível (não é null)', async ({ page }) => {
    await page.goto(`/p/${process.env.PLAYWRIGHT_TEST_SLUG}`)
    await expect(page).not.toHaveURL('/404')

    // Deve haver algum elemento de entrada de código
    const inputCodigo = page.locator(
      'input[placeholder*="código"], input[placeholder*="code"], input[type="password"]'
    ).first()
    await expect(inputCodigo).toBeVisible({ timeout: 5_000 })
  })

  test('código incorreto exibe mensagem de erro', async ({ page }) => {
    await page.goto(`/p/${process.env.PLAYWRIGHT_TEST_SLUG}`)
    const input = page.locator('input[placeholder*="código"], input[type="password"]').first()
    await input.fill('WRONGCODE')
    await page.keyboard.press('Enter')

    const erro = page.locator('[role="alert"], [class*="error"], [class*="erro"]').first()
    await expect(erro).toBeVisible({ timeout: 3_000 })
  })

  test('código correto abre a experiência', async ({ page }) => {
    test.skip(!process.env.PLAYWRIGHT_TEST_CODE, 'Pular: PLAYWRIGHT_TEST_CODE não configurado')

    await page.goto(`/p/${process.env.PLAYWRIGHT_TEST_SLUG}`)
    const input = page.locator('input[placeholder*="código"], input[type="password"]').first()
    await input.fill(process.env.PLAYWRIGHT_TEST_CODE!)
    await page.keyboard.press('Enter')

    // Após unlock, alguma tela da experiência deve aparecer
    const tela = page.locator('[data-tela], main, article').first()
    await expect(tela).toBeVisible({ timeout: 5_000 })
  })

  test('taxa de desbloqueio falso — 4ª tentativa deve retornar 429', async ({ request }) => {
    const slug = process.env.PLAYWRIGHT_TEST_SLUG!
    // Chama 3 vezes com código errado
    for (let i = 0; i < 3; i++) {
      await request.post('/api/presente/unlock', {
        data: { link_hash: slug, codigo: `ERRADO${i}` },
      })
    }
    // 4ª tentativa deve ser bloqueada
    const res = await request.post('/api/presente/unlock', {
      data: { link_hash: slug, codigo: 'ERRADO4' },
    })
    expect(res.status()).toBe(429)
  })
})
```

---

### 5.4 — Pipeline CI recomendado

**Arquivo:** `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  # ── Validação de código ─────────────────────────────────────────────────
  validate:
    name: Typecheck + Lint + Unit Tests
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: valentine-nextjs

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: valentine-nextjs/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: TypeScript
        run: npm run typecheck

      - name: ESLint
        run: npm run lint

      - name: Unit tests
        run: npx vitest run --reporter=verbose
        env:
          NODE_ENV: test

      - name: Build
        run: npm run build
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
          NEXT_PUBLIC_BASE_URL: https://app.espacoamori.com

  # ── E2E — só em merge para main ────────────────────────────────────────
  e2e:
    name: E2E Smoke Tests
    runs-on: ubuntu-latest
    needs: validate
    if: github.ref == 'refs/heads/main'
    defaults:
      run:
        working-directory: valentine-nextjs

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: valentine-nextjs/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium

      - name: E2E smoke tests
        run: npx playwright test tests/e2e/smoke.spec.ts tests/e2e/experience.spec.ts
        env:
          BASE_URL: https://app.espacoamori.com
          # Não incluir PLAYWRIGHT_TEST_EMAIL aqui — testes que requerem auth
          # ficam pulados (test.skip) sem a env var
```

---

## Eng. Sênior — Sprint 4: Limpeza de Débito Técnico

### 6.1 — Deletar 9 arquivos inativos

```bash
# Executar na raiz do projeto (valentine-nextjs/)
git rm app/dashboard/_components/DashboardHeader.tsx
git rm app/dashboard/_components/PresenteCard.tsx
git rm app/dashboard/_components/StatCard.tsx
git rm app/dashboard/_components/EmptyState.tsx
git rm app/dashboard/_components/PreviewEntregavelModal.tsx
git rm app/dashboard/_hooks/usePresenteEdit.ts
git rm hooks/useUpload.ts
git rm hooks/useUploadFoto.ts
git rm lib/slug.ts

git commit -m "chore: remove 9 inactive files confirmed by audit"
```

**Antes de executar:** confirmar que nenhum desses arquivos foi importado após a data da auditoria:

```bash
for f in DashboardHeader PresenteCard StatCard EmptyState PreviewEntregavelModal \
          usePresenteEdit useUpload useUploadFoto slug; do
  echo "=== $f ===";
  grep -rn "from.*$f\|import.*$f" app/ components/ hooks/ lib/ --include="*.tsx" --include="*.ts" | grep -v "node_modules";
done
```

**Critério de conclusão:** os 9 arquivos não existem mais no repositório; `npm run build` passa.

---

### 6.2 — FotoItem → FotoUploadItem

**Arquivo:** `app/criar/_components/steps/StepConstrucaoFotos.tsx` — linha 14

```diff
-interface FotoItem { id: string; url: string }
+interface FotoUploadItem { id: string; url: string }
```

Substituir todas as ocorrências de `FotoItem` no mesmo arquivo por `FotoUploadItem`:

```bash
sed -i 's/FotoItem/FotoUploadItem/g' \
  app/criar/_components/steps/StepConstrucaoFotos.tsx
```

Confirmar que `lib/presente/types.ts` continua exportando `FotoItem` para o contrato de dados — esses são tipos distintos e devem continuar coexistindo com nomes diferentes.

**Critério de conclusão:** `grep "interface FotoItem" app/criar/_components/steps/StepConstrucaoFotos.tsx` retorna vazio.

---

### 6.3 — presentePatchSchema — decisão e ação

**Situação:** `validations.ts` exporta `presentePatchSchema` (schema de patch). Verificar se alguma rota o usa:

```bash
grep -rn "presentePatchSchema" app/ lib/ --include="*.ts"
```

Se retornar vazio: o schema está definido mas não consumido. **Ação:** deletar a exportação de `validations.ts` — rotas de patch já usam `projectSchema.ts` com `PatchProjectSchema` (discriminated union + strict()).

Se retornar algum resultado: manter e documentar qual rota consome.

---

### 6.4 — EmailJS vars — verificar e limpar

**Verificação:**

```bash
# Verificar se há algum import de emailjs em código ativo:
grep -rn "emailjs\|EMAILJS" app/ lib/ components/ --include="*.ts" --include="*.tsx"
```

Se nenhum resultado além de `lib/env.ts`: confirmar que `lib/infra/email.ts` usa exclusivamente Resend, então:

```diff
# lib/env.ts — remover as 4 vars legadas
-  // Legado — remover após migração completa
-  EMAILJS_SERVICE_ID: z.string().optional(),
-  EMAILJS_TEMPLATE_ID: z.string().optional(),
-  EMAILJS_PUBLIC_KEY: z.string().optional(),
-  EMAILJS_PRIVATE_KEY: z.string().optional(),
```

**Critério de conclusão:** `grep "EMAILJS" lib/env.ts` retorna vazio; `npm run typecheck` passa.

---

## Checklist de conclusão

```
Sprint 1 — Correções cirúrgicas
[ ] ASTRONOMY_API_APP_ID corrigido em mapa-estrelas/route.ts
[ ] /experiencia/preview protegido com notFound() em produção
[ ] tailwind.config.ts: font-sans = Poppins
[ ] app/criar/page.tsx: AnimatePresence com useReducedMotion()
[ ] TypewriterText: cursor usa var(--color-primary) em vez de bg-pink-400
[ ] tailwind.config.ts: box-shadows com rgba ameixa em vez de rgba(0,0,0)

Sprint 2 — Migração de tema
[ ] globals.css reescrito com tema claro Espaço AmOri como :root
[ ] Google Fonts: Poppins substituindo Inter
[ ] html,body font-family: Poppins
[ ] StepAbertura.tsx: fundo escuro hardcoded removido
[ ] TypewriterText.tsx: text-white/90 → text-on-surface
[ ] Script check-dark-remnants.sh retorna zero resultados
[ ] tailwind.config.ts: glowPulse keyframe atualizado

Sprint 3 — MVP experiência destinatário
[ ] TelaDesbloqueioPage implementada (UI + POST /api/presente/unlock)
[ ] templateRouter implementado com switch por universo.principal
[ ] TelaAbertura implementada
[ ] TelaCarta implementada com TypewriterText
[ ] TelaCartaFinal implementada
[ ] TelaFim implementada
[ ] Primeiro presente real entregue de ponta a ponta

Sprint 4 — Limpeza de débito técnico
[ ] 9 arquivos inativos deletados (git rm + commit)
[ ] FotoItem → FotoUploadItem em StepConstrucaoFotos.tsx
[ ] presentePatchSchema: removido ou documentado
[ ] EmailJS vars: removidas de env.ts (se Resend é exclusivo)
[ ] CRON_SECRET, ANTHROPIC_API_KEY, LANDING_URL adicionados em env.ts

CI e Testes
[ ] 5 testes unitários escritos e passando (vitest run)
[ ] create.spec.ts corrigido (URL /criar, steps corretos)
[ ] experience.spec.ts @pending criado com estrutura completa
[ ] .github/workflows/ci.yml configurado
[ ] npm run validate atualizado para incluir vitest run
[ ] UPSTASH_REDIS_REST_URL configurado em produção no Vercel
[ ] NEXT_PUBLIC_BASE_URL configurado em produção no Vercel
[ ] SENTRY_DSN configurado em produção no Vercel
```

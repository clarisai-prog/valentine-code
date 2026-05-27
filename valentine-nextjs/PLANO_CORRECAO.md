# Plano de Correção — Espaço AmOri

> Data: 2026-05-27
> Baseado em: AUDITORIA_COMPLETA.md (74 achados) + UX_UI_AUDIT.md + AUDITORIA.md
> Decisão de produto: sistema inteiro usa tema claro (Espaço AmOri)

---

## Resumo executivo

| Sprint | Foco | Duração estimada | Bloqueador? |
|---|---|---|---|
| Sprint 0 | Hardening de segurança + secrets | 1 dia | **SIM — dados de usuários em risco** |
| Sprint 1 | Correções cirúrgicas (7 críticos + altos) | 1 dia | **SIM** |
| Sprint 2 | Migração de tema | 2–3 dias | Não |
| Sprint 3 | MVP experiência destinatário | 5–7 dias | **SIM — produto bloqueado sem isso** |
| Sprint 4 | Limpeza de débito + a11y + performance | 2–3 dias | Não |

**Ordem recomendada:** Sprint 0 → Sprint 1 (paralelo) → Sprint 4 → Sprint 2 → Sprint 3.

---

## Por especialista

---

### AppSec — Sprint 0: Hardening de Segurança (1 dia)

---

#### CR-001 — `.env` versionado no Git com secrets reais

- **Local:** `.env:1–17`
- **Problema:** Arquivo `.env` tracked pelo Git contém chaves reais e ativas do Supabase (service_role, anon key, URL).
- **Impacto:** Qualquer pessoa com acesso ao repositório tem chave de administrador do banco (bypass de RLS). Compromete 100% dos dados de todos os usuários. As chaves também estão no histórico do Git — remover o arquivo não apaga do histórico.
- **Correção:**
  1. `git rm --cached .env && git commit`
  2. Garantir que `.env` está em `.gitignore` (já está)
  3. **Rotar todas as chaves expostas** no dashboard do Supabase (Project Settings → API → Rotate Secrets)
  4. Usar `.env.local` (nunca versionado) para desenvolvimento
  5. Considerar `git filter-repo` ou BFG Repo-Cleaner para remover do histórico Git
- **Critério de conclusão:** `git log --all --full-history -- .env` não mostra conteúdo sensível; novas chaves estão ativas no Supabase.

---

#### CR-002 — Rotas de geração de IA sem autenticação/ownership

- **Local:** `app/api/gerar-conquistas/route.ts:18` e `app/api/gerar-linha-do-tempo/route.ts:18`
- **Problema:** Ambas usam `withApi()` mas **não chamam `requireUser()`**. Qualquer requisição com `presenteId` válido pode deletar todas as conquistas/linha do tempo do presente e inserir novos dados.
- **Impacto:** Ataque de cost flooding (quota Anthropic), destruição de dados de qualquer usuário.
- **Correção:**
  ```ts
  const user = await requireUser()
  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound()
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  ```
- **Critério de conclusão:** `curl` sem cookie de sessão retorna 401; com sessão mas `presenteId` de outro usuário retorna 403.

---

#### CR-003 — Modelo Anthropic inexistente

- **Local:** `app/api/gerar-conquistas/route.ts:56` e `app/api/gerar-linha-do-tempo/route.ts:56`
- **Problema:** Modelo `claude-haiku-4-5-20251001` não existe na API da Anthropic. O correto é `claude-3-haiku-20240307`.
- **Impacto:** Cada chamada retorna 404 da Anthropic. O webhook PagBank que dispara essas rotas falha silenciosamente. Usuários pagantes não recebem conquistas nem linha do tempo geradas por IA.
- **Correção:** `model: 'claude-3-haiku-20240307'` (ou o modelo válido mais barato/adequado).
- **Critério de conclusão:** Log de webhook mostra status 200 com conquistas/linha do tempo geradas, não 502 da Anthropic.

---

#### AL-002 — `pagbank/webhook` sem `withApi`

- **Local:** `app/api/pagbank/webhook/route.ts`
- **Problema:** Webhook do PagBank (313 linhas) não usa `withApi()`. Em caso de exceção, não há `requestId`, logging estruturado de latência, e stack trace pode vazar.
- **Impacto:** Falhas de webhook são cegas — não dá para correlacionar com logs. PagBank pode retentar e causar side effects indesejados.
- **Correção:** Envolver com `withApi('pagbank.webhook', ...)` mantendo a leitura do body raw (`req.text()`) no início.
- **Critério de conclusão:** Erros no webhook retornam JSON estruturado com `requestId`, não stack trace bruto.

---

#### AL-006 — `jogo/progresso` sem autenticação e sem rate limit

- **Local:** `app/api/jogo/progresso/route.ts`
- **Problema:** Rota PATCH pública sem `withApi`, sem rate limit e sem autenticação. Aceita qualquer `link_hash` e avança `progresso_jogo`.
- **Impacto:** Spam de progresso, race condition em writes, enumeração de presentes ativos.
- **Correção:**
  ```ts
  export const PATCH = withApi('jogo.progresso', async (req) => {
    const body = await req.json()
    enforceRateLimitDistributed(`jogo:${body.link_hash}`, 10, 60_000)
    // verificar se link_hash existe e está ativo
    // atualizar progresso
  })
  ```
- **Critério de conclusão:** Requisição sem `link_hash` válido retorna 404; 11ª requisição em 1 min retorna 429.

---

#### AL-010 — `user/export` inclui dados de pagamento sem sanitização

- **Local:** `app/api/user/export/route.ts:35–47`
- **Problema:** Exportação LGPD inclui `pagamentos_presentes` com campo `pagbank_order` (JSON) que pode conter `customer.tax_id`, `customer.email`, `charges` e outros dados financeiros.
- **Impacto:** Exportação de dados financeiros sensíveis que deveriam ser minimizados.
- **Correção:** Mascarar ou omitir `pagbank_order` no payload de exportação:
  ```ts
  pagamentos: pagamentos.map(p => ({
    ...p,
    pagbank_order: undefined, // omitir dados financeiros brutos
  }))
  ```
- **Critério de conclusão:** JSON de exportação não contém `pagbank_order`.

---

#### AL-011 — `admin/projetos/[id]/route.ts` retorna dados sensíveis

- **Local:** `app/api/admin/projetos/[id]/route.ts:16–18`
- **Problema:** Endpoint admin retorna `select('*')` da tabela `presentes`, incluindo `codigo_protecao`, `email_destinatario`, `link_hash`, `pagbank_order`.
- **Impacto:** Aumento da superfície de vazamento interno. Se conta admin for comprometida, todos os dados de todos os clientes são expostos.
- **Correção:** Substituir `select('*')` por lista explícita de colunas não sensíveis.
- **Critério de conclusão:** Resposta do endpoint não contém `codigo_protecao`, `email_destinatario`, `link_hash`, `pagbank_order`.

---

### Engenheiro Sênior — Sprint 1: Correções cirúrgicas (1 dia, zero risco de regressão)

---

**Item 1 — ASTRONOMY_APP_ID → ASTRONOMY_API_APP_ID**

- **Arquivo:** `app/api/mapa-estrelas/route.ts`
- **Linhas:** 116–117
- **Antes:**
  ```ts
  const appId = process.env.ASTRONOMY_APP_ID
  const appSecret = process.env.ASTRONOMY_APP_SECRET
  ```
- **Depois:**
  ```ts
  import { env } from '@/lib/env'
  // ...
  const appId = env.ASTRONOMY_API_APP_ID
  const appSecret = env.ASTRONOMY_API_APP_SECRET
  ```
- **Critério de conclusão:** `npm run typecheck` passa; a rota compila sem erro de TS.

---

**Item 2 — /experiencia/preview → proteger com notFound() em produção**

- **Arquivo:** `app/experiencia/preview/page.tsx`
- **Linha:** após os imports, antes da função
- **Antes:**
  ```ts
  export default function ExperienciaPreviewPage() {
  ```
- **Depois:**
  ```ts
  import { notFound } from 'next/navigation'

  export default function ExperienciaPreviewPage() {
    if (process.env.NODE_ENV !== 'development') notFound()
    // ...
  }
  ```
- **Critério de conclusão:** Build de produção retorna 404 para `/experiencia/preview`; em dev (`npm run dev`) continua acessível.

---

**Item 3 — font-sans: Poppins no tailwind.config.ts + globals.css**

- **Arquivo:** `tailwind.config.ts`
- **Linha:** 50
- **Antes:**
  ```ts
  sans:     ['Geist', 'system-ui', 'sans-serif'],
  ```
- **Depois:**
  ```ts
  sans:     ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
  ```

- **Arquivo:** `app/globals.css`
- **Linha:** 244
- **Antes:**
  ```css
  html, body {
    font-family: 'Geist', system-ui, sans-serif;
  }
  ```
- **Depois:**
  ```css
  html, body {
    font-family: 'Poppins', system-ui, sans-serif;
  }
  ```
- **Critério de conclusão:** Abrir qualquer página do produto e inspecionar um elemento de texto sem classe de fonte explícita — o computed style deve mostrar `Poppins` (ou a fallback do sistema), nunca `Geist`.

---

**Item 4 — AnimatePresence + useReducedMotion() no wizard**

- **Arquivo:** `app/criar/page.tsx`
- **Linhas:** 178–184
- **Antes:**
  ```tsx
  <AnimatePresence mode="wait">
    <motion.div
      key={wizard.step}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
  ```
- **Depois:**
  ```tsx
  import { useReducedMotion } from 'framer-motion'
  // dentro do componente CriarPage:
  const shouldReduceMotion = useReducedMotion()

  <AnimatePresence mode="wait">
    <motion.div
      key={wizard.step}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3, ease: 'easeOut' }}
    >
  ```
- **Critério de conclusão:** Ativar "Reduce motion" no macOS/iOS/Android; navegar entre steps do wizard — a transição deve ser instantânea (sem animação de slide/fade).

---

**Item 5 — Cursor TypewriterText → token CSS**

- **Arquivo:** `components/shared/TypewriterText.tsx`
- **Linha:** 54
- **Antes:**
  ```tsx
  <span
    aria-hidden
    className="inline-block w-0.5 h-5 bg-pink-400 ml-0.5 animate-pulse align-middle"
  />
  ```
- **Depois:**
  ```tsx
  <span
    aria-hidden
    className="inline-block w-0.5 h-5 ml-0.5 animate-pulse align-middle"
    style={{ backgroundColor: 'var(--wiz-rose)' }}
  />
  ```
- **Critério de conclusão:** O cursor do typewriter usa a cor `#C97A8E` (token `--wiz-rose`), nunca o Tailwind `bg-pink-400` (#f472b6).

---

**Item 6 — glass-shadow e box-shadow tokens para versões quentes**

- **Arquivo:** `tailwind.config.ts`
- **Linhas:** 174–190
- **Antes:**
  ```ts
  'glass':       '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
  'glass-hover': '0 12px 48px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
  'card':        '0 4px 24px rgba(0, 0, 0, 0.4)',
  'modal':       '0 24px 80px rgba(0, 0, 0, 0.6)',
  'card-hover-pi': '0 8px 24px rgba(26, 26, 46, 0.10)',
  'polaroid':      '4px 8px 16px rgba(26, 26, 46, 0.15)',
  'robot':         '0 12px 24px -4px rgba(46, 44, 94, 0.20)',
  'avatar':        '0 4px 8px rgba(26, 26, 46, 0.08)',
  ```
- **Depois:**
  ```ts
  'glass':       '0 8px 32px rgba(91, 46, 62, 0.12), inset 0 1px 0 rgba(255,255,255,0.5)',
  'glass-hover': '0 12px 48px rgba(91, 46, 62, 0.16), inset 0 1px 0 rgba(255,255,255,0.5)',
  'card':        '0 4px 24px rgba(91, 46, 62, 0.12)',
  'modal':       '0 24px 80px rgba(91, 46, 62, 0.16)',
  'card-hover-pi': '0 8px 24px rgba(91, 46, 62, 0.10)',
  'polaroid':      '4px 8px 16px rgba(91, 46, 62, 0.12)',
  'robot':         '0 12px 24px -4px rgba(91, 46, 62, 0.15)',
  'avatar':        '0 4px 8px rgba(91, 46, 62, 0.08)',
  ```
- **Critério de conclusão:** `grep -r "rgba(0, 0, 0" tailwind.config.ts` retorna 0 resultados. Todas as shadows usam tons quentes/amarelados derivados do `#5B2E3E` (Marrom Ameixa).

---

**Item 7 — Memory leak: setInterval de polling nunca é limpo (PagamentoDrawer + StepCheckout)**

- **Arquivos:** `app/dashboard/_components/PagamentoDrawer.tsx:90` e `app/criar/_components/steps/StepCheckout.tsx:126`
- **Problema:** `pollPagamento` retorna uma função de cleanup (`() => clearInterval(timer)`), mas é invocada como função comum, não dentro de um `useEffect`. O retorno é descartado.
- **Impacto:** O `setInterval` de 5s continua indefinidamente mesmo após fechar o drawer, mudar de página ou deslogar. Cada abertura cria um novo intervalo. Memory leak crescente.
- **Correção em ambos os arquivos:**
  ```tsx
  useEffect(() => {
    if (!pixData) return
    const cleanup = pollPagamento(pixData.transacao_id)
    return cleanup
  }, [pixData])
  ```
- **Critério de conclusão:** Abrir o drawer de pagamento, fechar, abrir novamente — inspecionar React DevTools Profiler: apenas 1 intervalo ativo por vez. Nenhum `setInterval` acumulado.

---

**Item 8 — sitemap.ts aponta para rota inexistente `/create`**

- **Arquivo:** `app/sitemap.ts`
- **Linha:** 8
- **Antes:**
  ```ts
  { url: `${BASE}/create` }
  ```
- **Depois:**
  ```ts
  { url: `${BASE}/criar` }
  ```
- **Critério de conclusão:** `curl /sitemap.xml` contém `<loc>.../criar</loc>` e nunca `/create`.

---

**Item 9 — Typo `onAcceitar` em TemplateCallbacks**

- **Arquivo:** `app/p/[slug]/_components/templates/context.tsx:32`
- **Linha:** `onAcceitar: () => void` (com `cc`)
- **Depois:** `onAceitar: () => void`
- **Arquivos afetados:** `app/experiencia/preview/ExperienciaPreviewClient.tsx:8` e `app/admin/simular/preview/SimularPreviewClient.tsx:16` também precisam ser atualizados.
- **Critério de conclusão:** `grep -r "onAcceitar" app/ components/ lib/` retorna 0 resultados. Build passa.

---

**Item 10 — `deepMerge` corrompe objetos `null`**

- **Arquivo:** `app/criar/_hooks/useWizard.ts:23–30`
- **Problema:** `typeof null === 'object'`, então quando `base[key]` é `null`, a recursão entra com `deepMerge(null, patch)`, fazendo `const result = { ...null }` (vira `{}`) e mesclando incorretamente.
- **Impacto:** Estado do wizard corrompe silenciosamente quando campos iniciados como `null` recebem patches.
- **Correção:**
  ```ts
  if (v !== undefined && v !== null && typeof v === 'object' && !Array.isArray(v) && base[key] !== null && typeof base[key] === 'object' && !Array.isArray(base[key])) {
  ```
- **Critério de conclusão:** Teste unitário `deepMerge(null, { a: 1 })` retorna `{ a: 1 }` sem erro. Teste `deepMerge({ x: null }, { x: { y: 2 } })` retorna `{ x: { y: 2 } }`.

---

### AppSec — Hardening (continuação)

---

#### Vulnerabilidade 1 — /api/presente/unlock: sanitização de dados sensíveis

**Vetor de ataque:** O endpoint faz `select('*')` na tabela `presentes` e retorna o objeto completo no JSON de resposta (linha 74 do `unlock/route.ts`). Isso inclui `codigo_protecao`, `usuario_id`, `pagbank_order`, `status_pagamento` e `email_destinatario`.

Um atacante que obtenha o `link_hash` (por guessing, vazamento ou engenharia social) pode ler o código de proteção e acessar o presente sem necessidade de força bruta.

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

**Nota sobre rate limit:** O endpoint **já possui** `enforceRateLimitDistributed` (3 tentativas por `IP+hash` a cada 5 minutos). O achado do UX_UI_AUDIT.md sobre "rate limit ausente" é um falso positivo — a proteção existe desde o início do arquivo. O código de proteção é alfanumérico de 8 caracteres no alfabeto base32-subset (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`), resultando em aproximadamente 32^8 (~1,1 trilhão) de combinações. Com 3 tentativas a cada 5 minutos, um ataque de força bruta online levaria milhões de anos.

**Critério de conclusão:** Inspeção de rede no browser ao desbloquear um presente — a aba Network/Response não deve conter `codigo_protecao`, `usuario_id`, `pagbank_order` ou `email_destinatario`.

---

#### Vulnerabilidade 2 — Variáveis de ambiente não validadas no boot

**Vetor de ataque:** `CRON_SECRET`, `ANTHROPIC_API_KEY` e `LANDING_URL` são acessadas via `process.env` diretamente em runtime, sem passar por `lib/env.ts`. Se estiverem ausentes ou malformadas, o sistema não falha no boot — falha silenciosamente em runtime (cron aberto, IA retornando erro, redirect quebrado).

**Correção em `lib/env.ts`:**

Adicionar ao `envSchema` (após a linha do OLLAMA):

```ts
  // Cron jobs — obrigatória em produção para proteger endpoints automáticos
  CRON_SECRET: z.string().min(1).optional(),

  // Anthropic — opcional; se ausente, rotas de IA retornam fallback
  ANTHROPIC_API_KEY: z.string().min(1).optional(),

  // Landing page externa — fallback hardcoded existe, mas validar formato
  LANDING_URL: z.string().url().optional().default('https://espacoamori.com'),
```

E adicionar uma refine no final do schema:

```ts
  .refine(
    (data) => {
      if (data.NODE_ENV === 'production' && !data.CRON_SECRET) {
        return false
      }
      return true
    },
    {
      message: 'CRON_SECRET é obrigatória em produção para proteger endpoints de cron',
      path: ['CRON_SECRET'],
    },
  )
```

**Critério de conclusão:**
- `CRON_SECRET= npm run dev` em produção dispara erro fatal no boot.
- `ANTHROPIC_API_KEY` aparece como chave tipada no autocomplete de `env.ANTHROPIC_API_KEY`.
- `LANDING_URL` sem valor defaulta para `https://espacoamori.com`.

---

#### Vulnerabilidade 3 — ASTRONOMY_API_APP_ID: nome errado + tratamento de erro

**Vetor de ataque:** O nome divergente (`ASTRONOMY_APP_ID` vs `ASTRONOMY_API_APP_ID`) faz a rota receber `undefined` mesmo quando a variável está configurada. O add-on "Mapa de Estrelas" (R$19) nunca funciona em produção. Além disso, a rota não usa `withApi()` — erros não mapeados vazam stack trace.

**Correção:**

1. Nome (já coberto no Sprint 1, Item 1).
2. Envolver com `withApi` para logging e mapeamento de erro padronizado:

```ts
import { withApi } from '@/lib/apiHandler'

export const GET = withApi('mapa-estrelas', async (req: NextRequest) => {
  // corpo existente da função, mantendo req.text() no início se necessário
})
```

3. A rota já trata falhas da API externa via `Promise.allSettled` e fallback para `tempUrl`. Manter esse padrão — ele está correto. Apenas garantir que `withApi` capture exceções inesperadas.

**Critério de conclusão:**
- `env.ASTRONOMY_API_APP_ID` é lido sem erro de TS.
- Erros na rota retornam JSON estruturado com `requestId`, não stack trace bruto.

---

#### Vulnerabilidade 4 — /experiencia/preview: exposição + SEO indesejado

**Vetor de ataque:** Rota pública em produção renderiza mock interno. Embora os dados sejam fictícios, expõe UI não finalizada e pode ser indexada pelo Google (não está no sitemap, mas links internos ou referências podem levá-la a ser crawled).

**Correção completa:**

1. `notFound()` em produção (Sprint 1, Item 2).
2. Adicionar metadata com `noindex` como defense in depth:

```ts
// app/experiencia/preview/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}
```

3. Adicionar `Disallow: /experiencia/` ao `robots.ts` (se existir) ou criar `app/robots.ts`:

```ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/experiencia/', '/admin/', '/api/'],
    },
  }
}
```

**Critério de conclusão:**
- `curl -I /experiencia/preview` em build prod retorna 404.
- `curl /robots.txt` contém `Disallow: /experiencia/`.

---

### PM Técnico — Sprint 3: MVP da experiência do destinatário

---

#### 1. Telas do MVP (5 telas)

A promessa central do produto é: "o destinatário recebe um link único e vive uma experiência surpresa personalizada". Para cumprir isso com o mínimo viável, selecionamos as telas que formam um arco emocional completo (abertura → conteúdo → memória → tempo → fechamento), sem depender de dados gerados por IA ou add-ons pagos.

| # | Tela | Por que é obrigatória | Dados de PresenteContext | Complexidade | Ordem |
|---|---|---|---|---|---|
| 1 | **Abertura** | Primeiro impacto emocional. Nome do destinatário + frase do universo. | `destinatario.nome`, `universo.principal`, `carta.texto` (primeiro parágrafo) | BAIXA | 1 |
| 2 | **Carta** | Núcleo emocional do presente. É a razão pela qual o criador escreveu. | `carta.texto` | BAIXA | 2 |
| 3 | **Galeria** | Materialização das memórias em imagens — conecta o abstrato ao concreto. | `galeria.fotos` | MÉDIA | 3 |
| 4 | **Contador** | Demonstra investimento emocional ("quanto tempo juntos"). Lógica pronta em `lib/presente/contador.ts`. | `historia.marcaZero`, `universo.principal` | MÉDIA | 4 |
| 5 | **Fim** | Fechamento emocional. Assinatura do criador + frase final do universo. | `cartaFinal.texto`, `cartaFinal.assinatura`, `universo.principal` | BAIXA | 5 |

**Total de telas MVP:** 5. **Tempo estimado de desenvolvimento:** 5–7 dias (1 dia por tela + 2 dias de integração + testes).

---

#### 2. Telas que ficam para V2

| Tela | Por que pode esperar |
|---|---|
| Playlist | Requer embeds de player (Spotify/YouTube) e tratamento de URL inválida. Conteúdo secundário. |
| FlipCards | Conteúdo secundário; se vazio, não quebra o arco emocional. |
| Linha do tempo | Gerada por IA (`gerar-linha-do-tempo`) — pode falhar silenciosamente. Não é obrigatória para a primeira entrega. |
| Conquistas | Também gerada por IA. Ótimo efeito wow, mas não bloqueia a jornada. |
| ModoDestino | Condicional (requer signos preenchidos). Se os campos estiverem vazios, a tela não deve aparecer. |
| MapaEstrelas | Add-on pago (R$19). Só aparece se `extras.mapaEstrelas.ativo === true`. |
| Jogo | Add-on pago. Só aparece se `extras.jogo.ativo === true`. |
| CartaFinal | Só existe se `carta_final_texto` foi preenchido. Se vazio, pular. |
| Proposta | Momento de máxima intensidade, mas condicional (`extras.momentoFinal.ativo`). Não é universal. |

---

#### 3. Critério de "primeiro presente real"

> O primeiro presente pode ser entregue quando: **TelaDesbloqueioPage com UI funcional e validação de código**, **templateRouter com ao menos TelaAbertura e TelaFim implementadas**, e **sanitização da resposta de `/api/presente/unlock`** estiverem implementados.

---

#### 4. Sequência de desenvolvimento (minimiza retrabalho)

1. **templateRouter** — criar o switch que recebe `PresenteContext` + `ConfigUniverso` e delega para o componente de tela correto. Isso é a base.
2. **TelaDesbloqueioPage** — gate de entrada. Deve chamar `/api/presente/unlock` e, no sucesso, passar os dados para `templateRouter`.
3. **TelaAbertura** — componente compartilhado entre universos (usa `ConfigUniverso.frases.abertura` + `destinatario.nome`).
4. **TelaCarta** — renderiza `carta.texto` com tipografia romântica.
5. **TelaGaleria** — grid de fotos com lazy load e animação de entrada.
6. **TelaContador** — consome `lib/presente/contador.ts` + `dateCalculations` (se existir; se não, usar lógica inline de diff de datas).
7. **TelaFim** — renderiza `cartaFinal` + frase de fechamento do universo.

**Regra de implementação:** cada tela deve ser um componente puro que recebe `PresenteContext` e `ConfigUniverso`. Não usar `fetch` dentro das telas — todos os dados vêm do unlock.

---

### UI Engineer / Design Tokens — Sprint 2: Migração do tema

---

#### 1. Mapeamento completo de vars

*(Ver tabela na seção Sprint 2 do Engenheiro Sênior.)*

---

#### 2. globals.css reescrito

Abaixo está o arquivo `app/globals.css` completo, migrado para o tema claro Espaço AmOri. Os temas escuros `[data-theme]` foram removidos (nenhum componente confirmado os consome). As classes utilitárias `@layer components` foram ajustadas para o novo contraste.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ═══════════════════════════════════════════════════════════════════════════
   ESPAÇO AMORI DESIGN SYSTEM — globals.css
   Tema claro: Creme Papel + Rosa Blush + Lilás Suave
   Decisão vigente: TODO o sistema usa tema claro (commit f010893)
═══════════════════════════════════════════════════════════════════════════ */

/* ─── Fontes Ori (Playfair Display + Poppins + Dancing Script) ───────────── */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Poppins:wght@300;400;500;600;700&family=Dancing+Script:wght@600&display=swap');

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

  /* Mauve (logo, asterisco, itálico hero) */
  --ori-mauve:           #C9A0B8;

  /* Dourado (estrelas, detalhes) */
  --ori-gold:            #D4AF37;
  --ori-gold-bronze:     #C8A882;

  /* Roxo (faixas temáticas) */
  --ori-purple-band:     #7A6BA8;
  --ori-purple-deep:     #6B5B99;
  --ori-purple-dark:     #2E2C5E;
  --ori-navy-robot:      #2E2B5E;

  /* Texto */
  --ori-text-primary:    #1A1A2E;
  --ori-text-secondary:  #2D2D3A;
  --ori-text-body:       #5A5A6E;
  --ori-text-light:      #7A7A8A;

  /* Bordas / sombras */
  --ori-border:          #D1C7BC;
  --ori-shadow:          #D1C7BC;
}

/* ─── Tema padrão (claro — Espaço AmOri) ───────────────────────────────── */
:root {
  --color-primary:           #F4C9D2;
  --color-primary-dim:       #E8A8B8;
  --color-primary-container: #F0D5E0;
  --color-on-primary:        #5B2E3E;
  --color-secondary:         #D18A9E;
  --color-on-secondary:      #5B2E3E;
  --color-accent:            #DCC6F2;
  --color-gold:              #F3D8A6;
  --color-gold-dim:          #C8A882;

  --color-bg:                #F7F1E8;
  --color-surface:           #FFFFFF;
  --color-surface-dim:       #F5EDE3;
  --color-surface-container: #FDFBF7;
  --color-surface-high:      #FFFFFF;

  --color-text:              #5B2E3E;
  --color-text-variant:      #7A7A8A;
  --color-text-muted:        #9E8B93;

  --color-error:             #FF6B6B;
  --color-success:           #69EACB;
  --color-warning:           #FFCB6B;

  --glass-bg-low:    rgba(91, 46, 62, 0.04);
  --glass-bg-mid:    rgba(91, 46, 62, 0.08);
  --glass-bg-high:   rgba(91, 46, 62, 0.12);
  --glass-border:    rgba(91, 46, 62, 0.15);
  --glass-border-accent: rgba(244, 201, 210, 0.50);
  --glow-primary:    rgba(244, 201, 210, 0.40);

  /* Page-info.md mapped tokens (adapted to LIGHT theme) */
  --color-rose-primary:     #D18A9E;
  --color-rose-dark:        #B86B8A;
  --color-rose-light:       #F0D5E0;
  --color-gold-bronze:      #C8A882;
  --color-purple-band:      #7A6BA8;
  --color-purple-deep:      #6B5B99;
  --color-shadow:           #D1C7BC;
}

/* ─── 🌸 Wizard Theme — light romantic (mantido como escopo isolado) ────── */
.wizard-theme {
  --wiz-bg:         #F7F1E8;
  --wiz-card:       #FDFBF7;
  --wiz-rose:       #C97A8E;
  --wiz-rose-light: #F0C4CF;
  --wiz-rose-dark:  #4B1C32;
  --wiz-gold:       #D4A853;
  --wiz-text:       #1A0A10;
  --wiz-muted:      #7A7A8A;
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

/* ─── Acessibilidade: respeito a prefers-reduced-motion ────────────────────── */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}

/* Focus visível em qualquer elemento focável. */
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
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: var(--color-surface-dim);
}
::-webkit-scrollbar-thumb {
  background: var(--glass-border);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--color-primary);
}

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

/* ─── Layer: @layer components ───────────────────────────────────────────── */
@layer components {

  /* Glass base */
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
    background: var(--glass-bg-high);
    backdrop-filter: blur(40px);
    -webkit-backdrop-filter: blur(40px);
    border: 1px solid var(--glass-border);
    box-shadow: 0 24px 80px rgba(91, 46, 62, 0.16);
  }

  .glass-accent {
    background: var(--glass-bg-mid);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--glass-border-accent);
    box-shadow: 0 0 24px var(--glow-primary);
  }

  /* Glow effects */
  .glow-primary {
    box-shadow: 0 0 24px var(--glow-primary);
  }
  .glow-primary-lg {
    box-shadow: 0 0 48px var(--glow-primary), 0 0 80px var(--glow-primary);
  }
  .glow-gold {
    box-shadow: 0 0 24px rgba(200, 168, 130, 0.5);
  }
  .animate-glow-pulse {
    animation: glowPulse 2.5s ease-in-out infinite;
  }

  /* Tipografia romântica */
  .romantic-text {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.6;
    letter-spacing: 0.02em;
  }
  .romantic-text-lg {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 2rem;
    line-height: 1.5;
    letter-spacing: 0.01em;
    font-weight: 600;
  }
  .romantic-italic {
    font-family: 'Playfair Display', Georgia, serif;
    font-style: italic;
    font-size: 1.25rem;
    line-height: 1.7;
  }

  /* Cursor typewriter */
  .typewriter-cursor::after {
    content: '|';
    color: var(--color-primary);
    animation: cursorBlink 1s step-end infinite;
    margin-left: 2px;
  }

  /* Gradiente shimmer (botão/badge premium) */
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

  /* Gradiente de fundo (página /p/[slug]) */
  .bg-romantic-gradient {
    background: radial-gradient(
      ellipse at 20% 50%,
      rgba(244, 201, 210, 0.20) 0%,
      transparent 60%
    ),
    radial-gradient(
      ellipse at 80% 20%,
      rgba(220, 198, 242, 0.15) 0%,
      transparent 50%
    ),
    var(--color-bg);
  }

  /* Card base */
  .card {
    @apply glass rounded-xl p-glass;
  }
  .card-elevated {
    @apply glass-elevated rounded-2xl p-glass;
  }

  /* Botões */
  .btn-primary {
    @apply bg-primary font-label text-label rounded-full px-lg h-12
           transition-all duration-300 ease-out
           hover:bg-primary-dim hover:glow-primary active:scale-95;
    color: var(--color-on-primary);
  }
  .btn-ghost {
    @apply bg-transparent font-label text-label rounded-full px-md h-10
           border border-primary/30
           transition-all duration-300 ease-out
           hover:bg-glass-mid hover:border-primary/60;
    color: var(--color-primary);
  }
  .btn-gold {
    @apply bg-gold font-label text-label rounded-full px-lg h-12
           transition-all duration-300 ease-out
           hover:bg-gold-dim hover:glow-gold active:scale-95;
    color: #5B2E3E;
  }

  /* Input */
  .input {
    @apply w-full bg-glass-low border border-ori-border/40 rounded-lg px-md py-3
           text-on-surface text-body-md placeholder:text-on-surface-muted
           focus:outline-none focus:border-primary focus:border-opacity-60 focus:bg-glass-mid
           transition-all duration-200;
  }

  /* Badge */
  .badge {
    @apply inline-flex items-center gap-1 px-3 py-1 rounded-full
           bg-glass-mid border border-ori-border/20
           text-label text-on-surface-variant;
  }
  .badge-primary {
    @apply badge bg-primary-container border-primary/20 text-on-surface;
  }
  .badge-gold {
    @apply badge bg-gold border-none;
    color: #5B2E3E;
  }

  /* Grain overlay texture */
  .grain-overlay {
    position: relative;
  }
  .grain-overlay::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    opacity: 0.03;
    pointer-events: none;
    z-index: 9999;
    mix-blend-mode: overlay;
  }

  /* Graph paper texture */
  .graph-paper {
    background-image:
      linear-gradient(rgba(91,46,62,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(91,46,62,0.04) 1px, transparent 1px);
    background-size: 20px 20px;
  }
}
```

---

#### 3. tailwind.config.ts — tokens atualizados

Alterações aplicadas sobre o arquivo existente:

```ts
// tailwind.config.ts — trechos a alterar

fontFamily: {
  sans:     ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
  display:  ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
  body:     ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
  accent:   ['var(--font-dancing)', 'Dancing Script', 'cursive'],
  script:   ['var(--font-dancing)', 'Dancing Script', 'cursive'],   // ← ADICIONAR
  romantic: ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
},

// boxShadow — aplicar as alterações do Sprint 1, Item 6
```

---

#### 4. Componentes com hardcode — lista de migração

| Arquivo + linha | Valor hardcoded atual | Token correto |
|---|---|---|
| `components/shared/TypewriterText.tsx:54` | `bg-pink-400` | `style={{ backgroundColor: 'var(--wiz-rose)' }}` |
| `app/admin/page.tsx:14` | `bg-white/5` | `bg-surface` ou `bg-[var(--color-surface)]` |
| `app/admin/page.tsx:15` | `text-white/40`, `text-white` | `text-on-surface-muted`, `text-on-surface` |
| `app/admin/page.tsx:16` | `border-white/10` | `border-[var(--ori-border)]` |
| `app/admin/projetos/page.tsx` | (análogo ao admin/page) | migrar para tokens claros |
| `app/admin/usuarios/page.tsx` | (análogo ao admin/page) | migrar para tokens claros |
| `app/dashboard/_components/PagamentoDrawer.tsx:242` | `#FEE2E2`, `#FECACA`, `text-red-700` | `bg-error/10`, `border-error/20`, `text-error` |
| `app/criar/_components/steps/StepCheckout.tsx:467` | `text-red-500` | `text-error` |
| `app/experiencia/preview/page.tsx:77` | `criadoEm: '2022-07-15T00:00:00Z'` | `new Date().toISOString()` |

---

#### 5. Verificação visual

**Script de verificação automática:**

```bash
#!/bin/bash
# run-visual-audit.sh

echo "=== Verificando hardcodes de tema escuro ==="

# Cores escuras proibidas
grep -rn "#0D0510\|#1A0D1A\|#110810\|#22132A\|#2E1B38\|#FF3D7F\|#E0356F\|#4D0029" \
  app/ components/ lib/ --include="*.tsx" --include="*.ts" --include="*.css" && \
  echo "❌ FAIL: cores escuras residuais encontradas" || \
  echo "✅ PASS: nenhuma cor escura residual"

# Shadows puramente pretas (alpha > 0.2)
grep -rn "rgba(0, 0, 0" tailwind.config.ts app/globals.css && \
  echo "❌ FAIL: shadows pretas residuais" || \
  echo "✅ PASS: nenhuma shadow preta residual"

# Texto branco puro em componentes não-wizard
grep -rn "text-white\|text-white/" app/admin/ app/dashboard/ --include="*.tsx" && \
  echo "❌ FAIL: texto branco em telas admin/dashboard" || \
  echo "✅ PASS: nenhum texto branco residual"

# Fundos escuros em componentes
grep -rn "bg-white/5\|bg-white/10\|bg-black" app/admin/ app/dashboard/ --include="*.tsx" && \
  echo "❌ FAIL: fundos escuros residuais" || \
  echo "✅ PASS: nenhum fundo escuro residual"

echo "=== Fim ==="
```

**Checklist manual:**
- [ ] Abrir `/criar` — fundo deve ser creme `#F7F1E8` (ou `--wiz-bg`).
- [ ] Abrir `/dashboard` — fundo deve ser creme `#F7F1E8`.
- [ ] Abrir `/admin` — fundo deve ser creme `#F7F1E8`.
- [ ] Abrir `/auth` — fundo deve ser creme `#F7F1E8`.
- [ ] Abrir `/p/[slug]` (mock) — fundo deve ser creme `#F7F1E8`.
- [ ] Nenhum elemento usa `text-white` fora de botões com fundo escuro (que não devem existir).
- [ ] Todas as shadows são quentes/amareladas (alpha baixo sobre `#5B2E3E`).

---

### Performance — Sprint 4: Correções de performance

---

#### AL-012 — Bundle do wizard sem code splitting

- **Local:** `app/criar/page.tsx:7–17`
- **Problema:** Todos os 8 steps do wizard são importados estaticamente no bundle inicial. Não há `next/dynamic` nem `React.lazy`.
- **Impacto:** O bundle de `/criar` carrega todo o wizard, fotos, checkout, etc., mesmo que o usuário esteja apenas no Step 0. Aumenta TBT e LCP.
- **Correção:**
  ```ts
  import dynamic from 'next/dynamic'

  const StepCheckout = dynamic(() => import('./_components/steps/StepCheckout'), { ssr: false })
  const StepConstrucaoFotos = dynamic(() => import('./_components/steps/StepConstrucaoFotos'))
  // idem para steps não críticos (Step 5, 6, 7)
  ```
  Manter import estático para Steps 0–3 (são críticos para o primeiro paint).
- **Critério de conclusão:** Bundle analyzer mostra chunks separados para `StepCheckout`, `StepConstrucaoFotos`, etc. LCP de `/criar` melhora.

---

#### AL-013 — `DashboardSidebarV2` redeclara função interna a cada render

- **Local:** `app/dashboard/_components/DashboardSidebarV2.tsx:25`
- **Problema:** `SidebarContent` é declarada como função **dentro** do componente `DashboardSidebarV2`. A cada render, React recebe um novo tipo de componente filho e desmonta/remonta toda a subárvore.
- **Impacto:** Re-renders desnecessários massivos; perda de foco/estado interno do menu; jank no mobile.
- **Correção:** Mover `SidebarContent` para fora do componente (top-level do arquivo) ou usar `useMemo`.
- **Critério de conclusão:** React DevTools não mostra "remount" de `SidebarContent` a cada mudança de estado no pai.

---

#### AL-014 — `admin/page.tsx` exibe KPI fake

- **Local:** `app/admin/page.tsx:57`
- **Problema:** KPI "Aberturas" está hardcoded com `value: 0` sem comentário TODO.
- **Impacto:** Dashboard admin exibe métrica falsa, induzindo gestão a decisões erradas.
- **Correção:** Implementar query real ou exibir `—` (indisponível) com tooltip "Em desenvolvimento".
- **Critério de conclusão:** KPI "Aberturas" mostra valor real da query ou `—`, nunca `0` fixo.

---

### QA — Sprint 1 parcial + paralelo: Testes e CI

---

#### 1. TOP 5 testes unitários — código completo

**a) `__tests__/lib/safeRedirect.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { safeNextPath } from '@/lib/safeRedirect'

describe('safeNextPath', () => {
  it('retorna fallback para input nulo ou vazio', () => {
    expect(safeNextPath(null)).toBe('/dashboard')
    expect(safeNextPath(undefined)).toBe('/dashboard')
    expect(safeNextPath('')).toBe('/dashboard')
    expect(safeNextPath('   ')).toBe('/dashboard')
  })

  it('aceita caminhos relativos simples', () => {
    expect(safeNextPath('/criar')).toBe('/criar')
    expect(safeNextPath('/dashboard/presentes')).toBe('/dashboard/presentes')
  })

  it('rejeita URLs absolutas e protocol-relative', () => {
    expect(safeNextPath('https://evil.com')).toBe('/dashboard')
    expect(safeNextPath('http://localhost:3000')).toBe('/dashboard')
    expect(safeNextPath('//evil.com')).toBe('/dashboard')
  })

  it('rejeita protocolos esotéricos (javascript, data, etc)', () => {
    expect(safeNextPath('javascript:alert(1)')).toBe('/dashboard')
    expect(safeNextPath('data:text/html,<script>alert(1)</script>')).toBe('/dashboard')
  })

  it('rejeita caminhos com backslash (Windows paths / escape)', () => {
    expect(safeNextPath('/\\evil')).toBe('/dashboard')
    expect(safeNextPath('\\server\share')).toBe('/dashboard')
  })
})
```

**b) `__tests__/lib/rateLimit.test.ts`**

```ts
import { describe, it, expect, vi } from 'vitest'
import { rateLimit, enforceRateLimit } from '@/lib/infra/rateLimit'

describe('rateLimit', () => {
  it('permite a primeira requisição dentro da janela', () => {
    const res = rateLimit('ip:1', 3, 60_000)
    expect(res.allowed).toBe(true)
    expect(res.remaining).toBe(2)
  })

  it('bloqueia após exceder o limite', () => {
    rateLimit('ip:2', 2, 60_000)
    rateLimit('ip:2', 2, 60_000)
    const res = rateLimit('ip:2', 2, 60_000)
    expect(res.allowed).toBe(false)
    expect(res.remaining).toBe(0)
  })

  it('reseta o contador após a janela expirar', async () => {
    const windowMs = 10
    const first = rateLimit('ip:3', 1, windowMs)
    expect(first.allowed).toBe(true)

    await new Promise((r) => setTimeout(r, windowMs + 5))
    const second = rateLimit('ip:3', 1, windowMs)
    expect(second.allowed).toBe(true)
  })

  it('retorna resetInSec coerente', () => {
    const res = rateLimit('ip:4', 1, 60_000)
    expect(res.resetInSec).toBeGreaterThanOrEqual(1)
    expect(res.resetInSec).toBeLessThanOrEqual(60)
  })
})

describe('enforceRateLimit', () => {
  it('lança ApiError 429 quando limite é excedido', () => {
    enforceRateLimit('ip:5', 1, 60_000)
    expect(() => enforceRateLimit('ip:5', 1, 60_000)).toThrowError(/Muitas requisições/)
  })
})
```

**c) `__tests__/lib/errors.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { errors, ApiError } from '@/lib/errors'

describe('errors factory', () => {
  it('unauthenticated → 401 + código UNAUTHENTICATED', () => {
    const err = errors.unauthenticated()
    expect(err.status).toBe(401)
    expect(err.code).toBe('UNAUTHENTICATED')
    expect(err.message).toBe('Não autenticado')
  })

  it('forbidden aceita mensagem customizada', () => {
    const err = errors.forbidden('Acesso negado ao recurso')
    expect(err.status).toBe(403)
    expect(err.message).toBe('Acesso negado ao recurso')
  })

  it('rateLimit carrega resetSec nos details', () => {
    const err = errors.rateLimit(30)
    expect(err.status).toBe(429)
    expect(err.details).toEqual({ resetSec: 30 })
  })

  it('upstream aceita details arbitrários', () => {
    const err = errors.upstream('PagBank indisponível', { retryAfter: 5 })
    expect(err.status).toBe(502)
    expect(err.details).toEqual({ retryAfter: 5 })
  })

  it('validation carrega details de Zod', () => {
    const err = errors.validation([{ path: 'email', message: 'inválido' }])
    expect(err.status).toBe(422)
    expect(err.code).toBe('VALIDATION_ERROR')
  })
})
```

**d) `__tests__/lib/presenteRepository.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import {
  gerarCodigoProtecao,
  gerarLinkHash,
  calcularExpiracao,
} from '@/lib/presente/presenteRepository'

describe('presenteRepository helpers', () => {
  it('gera código de proteção com 8 caracteres alfanuméricos (base32-safe)', () => {
    const code = gerarCodigoProtecao()
    expect(code).toHaveLength(8)
    expect(/^[A-Z0-9]+$/.test(code)).toBe(true)
    // não deve conter caracteres ambíguos (O, I, 0, 1) — verificar alfabeto permitido
    expect(/[OI01]/.test(code)).toBe(false)
  })

  it('gera link hash com 12 caracteres minúsculos ou dígitos', () => {
    const hash = gerarLinkHash()
    expect(hash).toHaveLength(12)
    expect(/^[a-z0-9]+$/.test(hash)).toBe(true)
  })

  it('calcula expiração corretamente para cada plano', () => {
    const now = new Date()
    const exp1 = calcularExpiracao(1)
    const exp2 = calcularExpiracao(2)
    const exp3 = calcularExpiracao(3)

    expect(exp1.getMonth()).toBe((now.getMonth() + 3) % 12)
    expect(exp2.getMonth()).toBe((now.getMonth() + 6) % 12)
    expect(exp3.getMonth()).toBe((now.getMonth() + 12) % 12)
  })

  it('gera códigos únicos em múltiplas chamadas', () => {
    const codes = new Set(Array.from({ length: 100 }, gerarCodigoProtecao))
    expect(codes.size).toBe(100)
  })
})
```

**e) `__tests__/lib/contador.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { getContadorTexto } from '@/lib/presente/contador'

describe('getContadorTexto', () => {
  it('retorna texto para universo + tipo válidos', () => {
    const t = getContadorTexto('viagem', 'tornamos_casal')
    expect(t).not.toBeNull()
    expect(t!.frase_abertura).toContain('aventura')
    expect(t!.is_teaser).toBe(false)
  })

  it('retorna frase teaser para pedido_namoro', () => {
    const t = getContadorTexto('musica', 'pedido_namoro')
    expect(t).not.toBeNull()
    expect(t!.is_teaser).toBe(true)
    expect(t!.frase_fechamento).toBeNull()
  })

  it('retorna null para universo inexistente', () => {
    expect(getContadorTexto('inexistente', 'tornamos_casal')).toBeNull()
  })

  it('retorna null para tipo inexistente', () => {
    expect(getContadorTexto('viagem', 'tipo_inexistente' as any)).toBeNull()
  })

  it('cobre todos os 12 universos', () => {
    const universos = ['viagem','historias','gamer','musica','evolucao','futebol','pet','astros','anime','motores','agro','fe']
    for (const u of universos) {
      expect(getContadorTexto(u, 'tornamos_casal')).not.toBeNull()
    }
  })
})
```

---

#### 2. Correção do create.spec.ts

```ts
import { test, expect, type Page } from '@playwright/test'

/**
 * Testes do wizard de criação — fluxo de 8 steps (0–7).
 * REQUISITO: usuário autenticado via PLAYWRIGHT_TEST_EMAIL/PASSWORD.
 */

test.skip(
  !process.env.PLAYWRIGHT_TEST_EMAIL,
  'Pular sem PLAYWRIGHT_TEST_EMAIL (requer auth)',
)

async function loginAs(page: Page, email: string, password: string) {
  await page.request.post('/api/auth/login', { data: { email, password } })
}

test.describe('Wizard de criação — 8 steps (0–7)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(
      page,
      process.env.PLAYWRIGHT_TEST_EMAIL!,
      process.env.PLAYWRIGHT_TEST_PASSWORD!,
    )
    await page.goto('/criar')
  })

  test('Step 0 — tela de boas-vindas do Ori com botão Começar', async ({ page }) => {
    // StepAbertura renderiza sem WizardShell
    await expect(page.locator('text=/Ori|Bem-vindo|boas-vindas|presente/i').first()).toBeVisible()
    const btn = page.locator('button:has-text("Começar"), button:has-text("Iniciar")')
    await expect(btn).toBeVisible()
    await btn.click()
    // Deve avançar para step 1
    await expect(page).toHaveURL(/step=1|\/criar/)
  })

  test('Step 1 — seleciona momento e auto-avança', async ({ page }) => {
    // Pular Step 0 se necessário
    const startBtn = page.locator('button:has-text("Começar")')
    if (await startBtn.count() > 0) await startBtn.click()

    // StepMomento: cards de seleção
    const card = page.locator('[data-testid="momento-card"]').first()
    await expect(card).toBeVisible()
    await card.click()
    // Auto-avanço com delay de ~1,2s
    await page.waitForTimeout(1500)
    await expect(page).toHaveURL(/step=2|\/criar/)
  })

  test('Step 2 — preenche nomes e datas e avança', async ({ page }) => {
    const startBtn = page.locator('button:has-text("Começar")')
    if (await startBtn.count() > 0) await startBtn.click()

    // StepMomento
    const card = page.locator('[data-testid="momento-card"]').first()
    if (await card.count() > 0) { await card.click(); await page.waitForTimeout(1500) }

    // StepHistoria
    await page.fill('input[name="nome_criador"], input[placeholder*="seu nome"]', 'Romeo')
    await page.fill('input[name="nome_destinatario"], input[placeholder*="destinatário"]', 'Juliet')
    await page.fill('input[name="marco_zero_data"], input[type="date"]', '2020-01-01')

    await page.click('button:has-text("Próximo"), button:has-text("Continuar")')
    await expect(page).toHaveURL(/step=3|\/criar/)
  })

  test('fluxo mínimo até Step 3 — seleção de universo', async ({ page }) => {
    // Step 0
    const startBtn = page.locator('button:has-text("Começar")')
    if (await startBtn.count() > 0) await startBtn.click()

    // Step 1
    const card = page.locator('[data-testid="momento-card"]').first()
    if (await card.count() > 0) { await card.click(); await page.waitForTimeout(1500) }

    // Step 2
    await page.fill('input[name="nome_criador"]', 'Romeo')
    await page.fill('input[name="nome_destinatario"]', 'Juliet')
    await page.click('button:has-text("Próximo")')

    // Step 3 — Universo
    await expect(page.locator('text=/Universo|escolha|universo/i').first()).toBeVisible()
    const universoCard = page.locator('[data-testid="universo-card"]').first()
    await expect(universoCard).toBeVisible()
  })
})
```

**Critério de sucesso:**
> O teste "fluxo mínimo até Step 3" passa — o wizard carrega em `/criar`, avança pelos 4 primeiros steps (0–3) sem erro, e StepUniverso exibe cards de seleção de universo.

---

#### 3. Novo teste E2E: experience.spec.ts (@pending)

```ts
import { test, expect } from '@playwright/test'

/**
 * @pending — desbloquear quando TelaDesbloqueioPage for implementada.
 * Estes testes validam a jornada do destinatário.
 */

test.describe.skip('Experiência do destinatário', () => {
  test('tela de desbloqueio renderiza para hash válido', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    // Se a tela retornar null, este selector falha — forçando a implementação
    await expect(page.locator('[data-testid="desbloqueio-page"]')).toBeVisible()
  })

  test('código errado exibe mensagem de erro', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    await page.fill('input[name="codigo"], input[placeholder*="código"]', 'ERRADO01')
    await page.click('button:has-text("Desbloquear"), button:has-text("Entrar")')
    await expect(page.locator('text=/incorreto|errado|inválido|tente novamente/i')).toBeVisible()
  })

  test('código correto abre a experiência', async ({ page }) => {
    await page.goto('/p/teste-hash-123')
    await page.fill('input[name="codigo"]', 'CODIGOOK')
    await page.click('button:has-text("Desbloquear")')
    // Após unlock bem-sucedido, templateRouter deve renderizar ao menos uma tela
    await expect(page.locator('[data-testid="tela-abertura"]')).toBeVisible({ timeout: 5000 })
  })
})
```

---

#### 4. Pipeline CI recomendado

Arquivo: `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run test:unit
      - run: npm run build

  e2e:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
        env:
          PLAYWRIGHT_TEST_EMAIL: ${{ secrets.PLAYWRIGHT_TEST_EMAIL }}
          PLAYWRIGHT_TEST_PASSWORD: ${{ secrets.PLAYWRIGHT_TEST_PASSWORD }}

  secret-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: main
          head: HEAD
```

**Adicionar ao `package.json`:**

```json
{
  "scripts": {
    "test:unit": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

---

### Engenheiro Sênior — Sprint 4: Limpeza de débito técnico (1–2 dias)

---

#### Sprint 4 — Deleção dos 9 arquivos inativos

```bash
cd /Users/carolina/Music/Valentine-s_Day/valentine-nextjs

git rm app/dashboard/_components/DashboardHeader.tsx
git rm app/dashboard/_components/PresenteCard.tsx
git rm app/dashboard/_components/StatCard.tsx
git rm app/dashboard/_components/EmptyState.tsx
git rm app/dashboard/_components/PreviewEntregavelModal.tsx
git rm app/dashboard/_hooks/usePresenteEdit.ts
git rm hooks/useUpload.ts
git rm hooks/useUploadFoto.ts
git rm lib/slug.ts
```

**Critério:** `npm run typecheck` passa após as remoções (nenhum import quebrado).

---

**Renomear FotoItem → FotoUploadItem**

- **Arquivo:** `app/criar/_components/steps/StepConstrucaoFotos.tsx`
- **Linha 14:** `interface FotoItem { id: string; url: string }` → `interface FotoUploadItem { id: string; url: string }`
- **Linhas com referências internas:** 22, 23, 50 — substituir `FotoItem` por `FotoUploadItem`.
- **Critério:** `grep -n "FotoItem" app/criar/_components/steps/StepConstrucaoFotos.tsx` retorna apenas ocorrências de `FotoUploadItem`.

---

**Decisão sobre presentePatchSchema**

- **Diagnóstico:** `grep -r "presentePatchSchema" --include="*.ts" --include="*.tsx" app/ lib/ components/` retorna apenas a definição em `lib/validations.ts`. Nenhuma rota o importa.
- **Decisão:** **Remover** de `lib/validations.ts`. A rota `app/api/presentes/[id]/route.ts` já define seu próprio `PatchSchema` local com campos específicos da atualização parcial. Manter `presentePatchSchema` gera risco de divergência silenciosa.
- **Ação:** Deletar as linhas 52–72 de `lib/validations.ts`.
- **Critério:** `npm run typecheck` passa; nenhum erro de "module not found" ou "symbol not found".

---

**Verificação e limpeza de EmailJS**

- **Verificação:** `grep -r "emailjs" --include="*.ts" --include="*.tsx" app/ lib/ components/ hooks/` — se retornar 0 resultados, a migração para Resend está completa.
- **Ação:** Remover as 4 linhas de `EMAILJS_*` do `lib/env.ts` (linhas 63–66).
- **Critério:** `env.ts` compila; nenhuma variável EmailJS restante no projeto.

---

## Checklist de conclusão

- [ ] Sprint 0 — CR-001: `.env` removido do Git; chaves rotacionadas no Supabase
- [ ] Sprint 0 — CR-002: `gerar-conquistas` e `gerar-linha-do-tempo` com `requireUser()` + ownership
- [ ] Sprint 0 — CR-003: modelo Anthropic corrigido para `claude-3-haiku-20240307`
- [ ] Sprint 0 — AL-002: `pagbank/webhook` envolvido com `withApi`
- [ ] Sprint 0 — AL-006: `jogo/progresso` com auth + rate limit
- [ ] Sprint 0 — AL-010: `user/export` sem `pagbank_order`
- [ ] Sprint 0 — AL-011: `admin/projetos/[id]` sem `select('*')`
- [ ] Sprint 1 — ASTRONOMY_API_APP_ID corrigido em mapa-estrelas/route.ts
- [ ] Sprint 1 — /experiencia/preview protegido com notFound() em produção
- [ ] Sprint 1 — tailwind.config.ts: font-sans = Poppins
- [ ] Sprint 1 — app/criar/page.tsx: AnimatePresence com useReducedMotion()
- [ ] Sprint 1 — TypewriterText: cursor usa var(--color-primary) em vez de bg-pink-400
- [ ] Sprint 1 — tailwind.config.ts: box-shadows com rgba ameixa em vez de rgba(0,0,0)
- [ ] Sprint 1 — Memory leaks fix em PagamentoDrawer e StepCheckout
- [ ] Sprint 1 — sitemap.ts: /create → /criar
- [ ] Sprint 1 — Typo onAcceitar → onAceitar em todos os arquivos
- [ ] Sprint 1 — deepMerge: null não corrompe mais objetos
- [ ] Sprint 2 — globals.css reescrito com tema claro Espaço AmOri como :root
- [ ] Sprint 2 — Google Fonts: Poppins substituindo Inter
- [ ] Sprint 2 — html,body font-family: Poppins
- [ ] Sprint 2 — StepAbertura.tsx: fundo escuro hardcoded removido
- [ ] Sprint 2 — TypewriterText.tsx: text-white/90 → text-on-surface
- [ ] Sprint 2 — Script check-dark-remnants.sh retorna zero resultados
- [ ] Sprint 2 — tailwind.config.ts: glowPulse keyframe atualizado
- [ ] Sprint 3 — TelaDesbloqueioPage implementada (UI + POST /api/presente/unlock)
- [ ] Sprint 3 — templateRouter implementado com switch por universo.principal
- [ ] Sprint 3 — TelaAbertura implementada
- [ ] Sprint 3 — TelaCarta implementada com TypewriterText
- [ ] Sprint 3 — TelaGaleria implementada
- [ ] Sprint 3 — TelaContador implementada
- [ ] Sprint 3 — TelaFim implementada
- [ ] Sprint 3 — Primeiro presente real entregue de ponta a ponta
- [ ] Sprint 4 — 9 arquivos inativos deletados (git rm + commit)
- [ ] Sprint 4 — FotoItem → FotoUploadItem em StepConstrucaoFotos.tsx
- [ ] Sprint 4 — presentePatchSchema: removido ou documentado
- [ ] Sprint 4 — EmailJS vars: removidas de env.ts (se Resend é exclusivo)
- [ ] Sprint 4 — CRON_SECRET, ANTHROPIC_API_KEY, LANDING_URL adicionados em env.ts
- [ ] Sprint 4 — AL-012: code splitting no wizard (next/dynamic)
- [ ] Sprint 4 — AL-013: DashboardSidebarV2 redeclaração corrigida
- [ ] Sprint 4 — AL-014: KPI admin real ou placeholder honesto
- [ ] CI e Testes — 5 testes unitários escritos e passando (vitest run)
- [ ] CI e Testes — create.spec.ts corrigido (URL /criar, steps corretos)
- [ ] CI e Testes — experience.spec.ts @pending criado com estrutura completa
- [ ] CI e Testes — .github/workflows/ci.yml configurado
- [ ] CI e Testes — npm run validate atualizado para incluir vitest run
- [ ] CI e Testes — UPSTASH_REDIS_REST_URL configurado em produção no Vercel
- [ ] CI e Testes — NEXT_PUBLIC_BASE_URL configurado em produção no Vercel
- [ ] CI e Testes — SENTRY_DSN configurado em produção no Vercel

---

## Apêndice — Notas de implementação do MVP (Sprint 3)

### Estrutura de arquivos recomendada para as telas

```
app/p/[slug]/_components/
├── TelaDesbloqueioPage.tsx       # gate de entrada
├── templateRouter.tsx            # switch PresenteContext → tela
└── templates/
    ├── context.tsx               # já existe — manter
    ├── TelaAbertura.tsx          # MVP
    ├── TelaCarta.tsx             # MVP
    ├── TelaGaleria.tsx           # MVP
    ├── TelaContador.tsx          # MVP
    └── TelaFim.tsx               # MVP
```

### Contrato de props para cada tela

Cada componente de tela recebe:

```ts
interface TelaProps {
  ctx: PresenteContext
  config: ConfigUniverso
  onNext: () => void          # avança para próxima tela
  onPrev?: () => void         # opcional — volta
}
```

### Exemplo mínimo: TelaAbertura.tsx

```tsx
'use client'
import { motion } from 'framer-motion'
import type { TelaProps } from './TelaProps'

export default function TelaAbertura({ ctx, config, onNext }: TelaProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ backgroundColor: 'var(--color-bg)' }}
      data-testid="tela-abertura"
    >
      <p className="font-accent text-2xl mb-4" style={{ color: 'var(--color-primary)' }}>
        {config.frases.abertura}
      </p>
      <h1 className="font-display text-4xl font-bold mb-6" style={{ color: 'var(--color-text)' }}>
        Para {ctx.destinatario.nome}
      </h1>
      <button
        onClick={onNext}
        className="btn-primary"
      >
        Abrir presente
      </button>
    </motion.div>
  )
}
```

---

*Documento gerado pela banca de especialistas em 2026-05-27.*
*Baseado em AUDITORIA_COMPLETA.md (74 achados), UX_UI_AUDIT.md e AUDITORIA.md.*
*Decisão de produto vigente: sistema inteiro usa tema claro Espaço AmOri.*

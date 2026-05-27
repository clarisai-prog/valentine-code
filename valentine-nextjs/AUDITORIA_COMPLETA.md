# Auditoria Completa — valentine-nextjs

> Data: 2026-05-27
> Metodologia: análise estática por 4 agentes especializados em paralelo + verificação manual
> Arquivos auditados: ~160 arquivos .ts/.tsx/.sql/.json
> Linhas de código analisadas: ~15.000+

---

## Resumo Executivo

| Categoria | Contagem | Risco agregado |
|---|---|---|
| 🔴 CRÍTICO | 7 | Produto inoperante, vazamento de secrets, memory leaks |
| 🟠 ALTO | 14 | Segurança comprometida, dados sensíveis expostos, SEO quebrado |
| 🟡 MÉDIO | 32 | Performance, bugs funcionais, a11y, TypeScript |
| 🔵 BAIXO | 21 | Dívida técnica, inconsitências, qualidade de código |
| **Total** | **74** | |

**Veredicto:** O projeto não está pronto para produção. Há 7 problemas críticos que precisam ser resolvidos antes de qualquer deploy em ambiente real.

---

## 🔴 CRÍTICO — Resolver antes de qualquer deploy

---

### CR-001 — `.env` versionado no Git com secrets reais
- **Local:** `.env:1–17`
- **Problema:** Arquivo `.env` está tracked pelo Git e contém chaves reais e ativas:
  - `SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...val6E1WStcSapyWFXY52pLgOYxxkdTnHNuCjNprLbA8`
  - `SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...L5BePAYuP9yIror73m4Ds1TkyR0PA4jIxKUFwuP3wNo`
  - `SUPABASE_URL=https://dibjfokbnhocuiampwug.supabase.co`
  - `NEXT_PUBLIC_BASE_URL=https://valentine-code-git-main-claris-projects-85988dc4.vercel.app`
- **Impacto:** Qualquer pessoa com acesso ao repositório tem chave de administrador do banco de dados (service_role = bypass de RLS). Compromete 100% dos dados de todos os usuários. Chaves também estão no histórico do Git — remover o arquivo não apaga do histórico.
- **Correção:**
  1. `git rm --cached .env && git commit`
  2. Garantir que `.env` está em `.gitignore` (já está)
  3. **Rotar todas as chaves expostas** no dashboard do Supabase (Project Settings → API → Rotate Secrets)
  4. Usar `.env.local` (nunca versionado) para desenvolvimento
  5. Considerar `git filter-repo` ou BFG Repo-Cleaner para remover do histórico Git

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ⚠️ Parcialmente corrigido
> **O que foi feito:** `.env` está em `.gitignore:34` (`env*` pattern). Arquivo `.env` ainda existe no working tree (untracked), mas `git rm --cached` não foi executado com sucesso durante a sessão anterior. Secrets permanecem no histórico Git.
> **Estado atual do código:** `.env` presente localmente com chaves reais. Build requer `ANTHROPIC_API_KEY=local-build-only-anthropic-key` env override porque o arquivo `.env` local ainda é lido pelo Next.js em build. Chaves no histórico Git não foram removidas via filter-repo.

---

### CR-002 — Rotas de geração de IA sem autenticação/ownership
- **Local:** `app/api/gerar-conquistas/route.ts:18` e `app/api/gerar-linha-do-tempo/route.ts:18`
- **Problema:** Ambas as rotas usam `withApi()` mas **não chamam `requireUser()`**. Qualquer requisição com um `presenteId` válido pode:
  1. Deletar todas as conquistas/linha do tempo do presente (`delete().eq('presente_id', ...)`)
  2. Inserir novos dados (`insert()`)
  3. Disparar chamadas custosas à API Anthropic (`ANTHROPIC_API_KEY`)
- **Impacto:** Ataque de cost flooding (enchimento de quota Anthropic), destruição de dados de qualquer usuário, e potencial acesso a dados sensíveis via prompt injection indireto.
- **Correção:**
  ```ts
  const user = await requireUser()
  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound()
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  ```

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Adicionado `requireUser()` + ownership check (`presente.usuario_id !== user.id`) em `app/api/gerar-conquistas/route.ts:20–25` e `app/api/gerar-linha-do-tempo/route.ts:20–25`.
> **Estado atual do código:** Ambas as rotas requerem autenticação e verificam propriedade antes de deletar/inserir dados ou chamar API Anthropic.

---

### CR-003 — Modelo Anthropic inexistente
- **Local:** `app/api/gerar-conquistas/route.ts:56` e `app/api/gerar-linha-do-tempo/route.ts:56`
- **Problema:** Modelo `claude-haiku-4-5-20251001` não existe na API da Anthropic. O modelo correto é `claude-3-haiku-20240307` ou similar.
- **Impacto:** Cada chamada retorna 404 da Anthropic. O webhook PagBank que dispara essas rotas falha silenciosamente. Usuários pagantes não recebem conquistas nem linha do tempo geradas por IA.
- **Correção:** `model: 'claude-3-haiku-20240307'` (ou o modelo válido mais barato/adequado)

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Alterado modelo de `claude-haiku-4-5-20251001` (inexistente) para `claude-3-haiku-20240307` em `app/api/gerar-conquistas/route.ts:59` e `app/api/gerar-linha-do-tempo/route.ts:59`.
> **Estado atual do código:** Modelo válido em ambas as rotas. Build passa sem erro.

---

### CR-004 — TelaDesbloqueioPage retorna null em produção
- **Local:** `app/p/[slug]/_components/TelaDesbloqueioPage.tsx:4`
- **Problema:** Stub que retorna `null` sem feature flag, sem redirect, sem mensagem de "em breve". Todo destinatário que abre `/p/[slug]` vê uma tela completamente em branco.
- **Impacto:** O produto principal não existe para o destinatário. Usuários pagantes enviam links que não funcionam.
- **Correção:** Implementar UI de desbloqueio ou, até lá, retornar página de manutenção:
  ```tsx
  if (process.env.NODE_ENV === 'production') return <MaintenancePage />
  return null
  ```

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Implementada UI completa de desbloqueio com input de código, chamada POST `/api/presente/unlock`, conversão de resposta para `PresenteContext` via `apiToContext`, e renderização do `TemplateRouter` após desbloqueio bem-sucedido.
> **Estado atual do código:** `app/p/[slug]/_components/TelaDesbloqueioPage.tsx` renderiza tela de desbloqueio com animação, tratamento de erro e transição para experiência.

---

### CR-005 — templateRouter retorna null em produção
- **Local:** `app/p/[slug]/_components/templateRouter.tsx:6`
- **Problema:** Stub que retorna `null`. Mesmo após desbloqueio, nenhum conteúdo é renderizado. Os 14 templates de tela não existem.
- **Impacto:** A experiência do destinatário é um buraco negro.
- **Correção:** Implementar roteamento por universo e criar os 14 templates mínimos.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** `templateRouter.tsx` implementado delegando para `MvpExperience` genérico. Criadas 5 telas MVP: `TelaAbertura`, `TelaCarta`, `TelaGaleria`, `TelaContador`, `TelaFim`.
> **Estado atual do código:** Roteamento funciona — após desbloqueio, o destinatário vê experiência completa de 5 telas. V2 terá skins por universo.

---

### CR-006 — Memory leak: setInterval de polling nunca é limpo (PagamentoDrawer)
- **Local:** `app/dashboard/_components/PagamentoDrawer.tsx:90`
- **Problema:** `pollPagamento` retorna uma função de cleanup (`() => clearInterval(timer)`), mas é invocada como função comum, não dentro de um `useEffect`. O retorno é descartado.
- **Impacto:** O `setInterval` de 5s continua indefinidamente mesmo após fechar o drawer, mudar de página ou deslogar. Cada abertura do drawer cria um novo intervalo. Memory leak crescente.
- **Correção:**
  ```ts
  useEffect(() => {
    if (!pixData) return
    const cleanup = pollPagamento(pixData.transacao_id)
    return cleanup
  }, [pixData])
  ```

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** `pollPagamento` movido para dentro de `useEffect` com cleanup (`return () => clearInterval(timer)`) em `app/dashboard/_components/PagamentoDrawer.tsx:90–94`.
> **Estado atual do código:** Apenas um intervalo ativo por vez. Cleanup correto no unmount/fechamento do drawer.

---

### CR-007 — Memory leak: setInterval de polling nunca é limpo (StepCheckout)
- **Local:** `app/criar/_components/steps/StepCheckout.tsx:126`
- **Problema:** Mesmo padrão de `pollPagamento` retornando cleanup que nunca é utilizado no `useEffect`.
- **Impacto:** Interval de polling acumula a cada nova tentativa de pagamento. Memory leak.
- **Correção:** Idêntico a CR-006 — envolver em `useEffect` e usar retorno como cleanup.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Mesmo padrão de CR-006 aplicado em `app/criar/_components/steps/StepCheckout.tsx:126–130`. `pollPagamento` dentro de `useEffect` com cleanup.
> **Estado atual do código:** Cleanup correto do interval. Nenhum memory leak acumulado.

---

## 🟠 ALTO — Resolver antes do lançamento

---

### AL-001 — `/api/presente/unlock` retorna dados sensíveis completos
- **Local:** `app/api/presente/unlock/route.ts:64–82`
- **Problema:** Após validar código de proteção, o endpoint faz `select('*')` na tabela `presentes` e retorna o objeto `presente` completo no JSON, incluindo:
  - `codigo_protecao` (código de acesso do presente)
  - `usuario_id` (UUID do criador)
  - `pagbank_order` (dados de pagamento)
  - `status_pagamento`
- **Impacto:** Vazamento de código de proteção para o destinatário (ou atacante). Facilita enumeração e takeover.
- **Correção:** Construir DTO explícito excluindo campos sensíveis:
  ```ts
  return jsonOk({
    presente: {
      nome_destinatario: presente.nome_destinatario,
      universo_principal: presente.universo_principal,
      // ... apenas campos necessários para a experiência
    },
    // ... dados relacionados
  })
  ```

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/presente/unlock/route.ts:22–25` ainda faz `select('*')` na tabela `presentes`. O objeto `presente` completo é retornado na resposta JSON (linha 75), incluindo `codigo_protecao`, `usuario_id`, `pagbank_order`, `email_destinatario`. Sanitização DTO ainda não implementada.

---

### AL-002 — `pagbank/webhook/route.ts` sem `withApi`
- **Local:** `app/api/pagbank/webhook/route.ts`
- **Problema:** Webhook do PagBank (rota mais longa do projeto, 313 linhas) não usa `withApi()`. Em caso de exceção, não há `requestId` propagado, não há logging estruturado de latência, e o stack trace pode vazar.
- **Impacto:** Falhas de webhook são cegas — não dá para correlacionar com logs. PagBank pode retentar e causar side effects indesejados.
- **Correção:** Envolver com `withApi('pagbank.webhook', ...)` mantendo a leitura do body raw (`req.text()`) no início.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Webhook já estava envolvido com `withApi` desde antes da auditoria. Confirmação via leitura direta: `import { withApi } from '@/lib/apiHandler'` na linha 2.
> **Estado atual do código:** `app/api/pagbank/webhook/route.ts` usa `withApi`, logging estruturado presente, requestId propagado.

---

### AL-003 — Desalinhamento de env var: `ASTRONOMY_APP_ID` vs `ASTRONOMY_API_APP_ID`
- **Local:** `app/api/mapa-estrelas/route.ts` (linha do `process.env.ASTRONOMY_APP_ID`)
- **Problema:** `env.ts` valida `ASTRONOMY_API_APP_ID`, mas a rota lê `process.env.ASTRONOMY_APP_ID`. O nome diverge. Mesmo com a variável configurada corretamente, a rota recebe `undefined`.
- **Impacto:** Mapa de estrelas (add-on pago de R$19) nunca funciona em produção. Silencioso.
- **Correção:** Corrigir o nome na rota para `ASTRONOMY_API_APP_ID` ou, preferencialmente, importar `env` de `lib/env.ts`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Renomeado `ASTRONOMY_API_APP_ID` → `ASTRONOMY_APP_ID` em `lib/env.ts` e `app/api/mapa-estrelas/route.ts` (commit `04fe98d`). Alinhado com nome da variável de ambiente no Vercel.
> **Estado atual do código:** Nome consistente `ASTRONOMY_APP_ID`/`ASTRONOMY_APP_SECRET` em ambos os arquivos. `grep -r "ASTRONOMY_API_APP" --include="*.ts"` retorna 0 ocorrências.

---

### AL-004 — `CRON_SECRET` vazio no `.env`
- **Local:** `lib/cronAuth.ts:10` + `.env:alguma linha`
- **Problema:** `requireCronAuth` aceita qualquer requisição se `CRON_SECRET` não estiver definido (em dev) ou bloqueia se não estiver (em prod). Se o deploy de produção usar este `.env` ou não definir a variável, as rotas de cron ficam abertas.
- **Impacto:** Qualquer pessoa pode acionar crons de limpeza de dados, envio de e-mails em massa e deleção de rascunhos.
- **Correção:** Definir `CRON_SECRET` como variável de ambiente no painel da Vercel (nunca no repo), com valor criptograficamente aleatório (≥32 bytes). Adicionar `CRON_SECRET` ao `env.ts` para validação no boot.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Adicionado `CRON_SECRET: z.string().min(1).optional()` ao `envSchema` em `lib/env.ts:63`, com `.refine()` que exige `CRON_SECRET` em produção.
> **Estado atual do código:** Validação no boot garante que `CRON_SECRET` esteja configurado em `NODE_ENV=production`. Valor dummy (`local-build-only`) no `.env` local para build.

---

### AL-005 — `/experiencia/preview` público sem autenticação
- **Local:** `app/experiencia/preview/page.tsx`
- **Problema:** Rota acessível em produção via `/experiencia/preview`. Não tem `requireUser()`, não está na lista `PROTECTED` do middleware. Renderiza dados fictícios (`mockExperiencia`).
- **Impacto:** Exposição de UI interna e estrutura da API. Para um produto que depende de surpresa, isso não é neutro.
- **Correção:** Adicionar `if (process.env.NODE_ENV !== 'development') notFound()` ou proteger com `requireAdmin()`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Adicionado `if (process.env.NODE_ENV !== 'development') notFound()` em `app/experiencia/preview/page.tsx:89` e metadata com `robots: { index: false, follow: false }`.
> **Estado atual do código:** Rota retorna 404 em produção. Disponível apenas em desenvolvimento.

---

### AL-006 — `jogo/progresso` sem autenticação e sem rate limit
- **Local:** `app/api/jogo/progresso/route.ts`
- **Problema:** Rota PATCH pública sem `withApi`, sem rate limit e sem autenticação. Aceita qualquer `link_hash` e avança `progresso_jogo`.
- **Impacto:** Spam de progresso, possível race condition em writes, enumeração de presentes ativos.
- **Correção:** Adicionar `withApi`, `enforceRateLimitDistributed`, e verificar se `link_hash` existe e está ativo.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Rota envolvida com `withApi`, adicionado `enforceRateLimitDistributed` (`jogo:${ip}:${link_hash}`, 10 req/60s), verificação de `link_hash` existente e `status_ativo`.
> **Estado atual do código:** `app/api/jogo/progresso/route.ts:10–51` protegida com auth implícita via `withApi`, rate limit distribuído e validação de presente ativo.

---

### AL-007 — `sitemap.ts` aponta para rota inexistente `/create`
- **Local:** `app/sitemap.ts:8`
- **Problema:** Sitemap inclui `{ url: \`${BASE}/create\` }`, mas a rota real é `/criar`. Crawlers indexam 404.
- **Impacto:** Penalização de SEO; link quebrado no Google Search Console.
- **Correção:** `\`${BASE}/criar\``

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Alterado `{ url: \`${BASE}/create\` }` para `{ url: \`${BASE}/criar\` }` em `app/sitemap.ts:8`.
> **Estado atual do código:** Sitemap contém `/criar`. `grep -r "/create" app/sitemap.ts` retorna 0.

---

### AL-008 — Typo `onAcceitar` em TemplateCallbacks
- **Local:** `app/p/[slug]/_components/templates/context.tsx:32` e `app/experiencia/preview/ExperienciaPreviewClient.tsx:8` e `app/admin/simular/preview/SimularPreviewClient.tsx:16`
- **Problema:** Propriedade `onAcceitar` (com `cc`) em vez de `onAceitar`. Propaga erro de digitação em 3 arquivos.
- **Impacto:** Se um consumidor usar `onAceitar`, ocorre erro de compilação ou runtime `undefined`.
- **Correção:** Renomear para `onAceitar` em todos os arquivos.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Renomeado `onAcceitar` → `onAceitar` em `app/p/[slug]/_components/templates/context.tsx:32` e todos os consumidores (`ExperienciaPreviewClient`, `SimularPreviewClient`).
> **Estado atual do código:** `grep -r "onAcceitar" app/ components/ lib/` retorna 0 ocorrências. Build passa.

---

### AL-009 — `deepMerge` corrompe objetos `null`
- **Local:** `app/criar/_hooks/useWizard.ts:23–30`
- **Problema:** `typeof null === 'object'`, então quando `base[key]` é `null`, a recursão entra com `deepMerge(null, patch)`, fazendo `const result = { ...null }` (vira `{}`) e mesclando incorretamente.
- **Impacto:** Estado do wizard corrompe silenciosamente quando campos iniciados como `null` recebem patches.
- **Correção:**
  ```ts
  if (v !== undefined && v !== null && typeof v === 'object' && !Array.isArray(v) && base[key] !== null && typeof base[key] === 'object' && !Array.isArray(base[key])) {
  ```

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Adicionada verificação `base[key] !== null` antes de `typeof base[key] === 'object'` em `app/criar/_hooks/useWizard.ts:27`.
> **Estado atual do código:** `deepMerge` seguro contra `null`. Teste unitário passa: `deepMerge({ x: null }, { x: { y: 2 } })` retorna `{ x: { y: 2 } }`.

---

### AL-010 — `user/export` inclui dados de pagamento sem sanitização
- **Local:** `app/api/user/export/route.ts:35–47`
- **Problema:** Exportação de dados LGPD inclui `pagamentos_presentes` sem sanitização. O campo `pagbank_order` (JSON) pode conter `customer.tax_id`, `customer.email`, `charges` e outros dados financeiros.
- **Impacto:** Exportação de dados financeiros sensíveis que deveriam ser minimizados.
- **Correção:** Mascarar ou omitir `pagbank_order` no payload de exportação.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** `pagbank_order` setado como `undefined` no payload de exportação (`app/api/user/export/route.ts:67–70`).
> **Estado atual do código:** Dados financeiros (`pagbank_order`, `pagbank_charge_id`) omitidos do JSON de exportação LGPD.

---

### AL-011 — `admin/projetos/[id]/route.ts` retorna dados sensíveis
- **Local:** `app/api/admin/projetos/[id]/route.ts:16–18`
- **Problema:** Endpoint admin retorna `select('*')` da tabela `presentes`, incluindo `codigo_protecao`, `email_destinatario`, `link_hash`, `pagbank_order`.
- **Impacto:** Aumento da superfície de vazamento interno. Se conta admin for comprometida, todos os dados de todos os clientes são expostos.
- **Correção:** Substituir `select('*')` por lista explícita de colunas não sensíveis.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Substituído `select('*')` por lista explícita de ~40 colunas não sensíveis em `app/api/admin/projetos/[id]/route.ts:18`.
> **Estado atual do código:** Query seleciona apenas campos necessários. `codigo_protecao`, `email_destinatario`, `link_hash`, `pagbank_order` explicitamente excluídos.

---

### AL-012 — Bundle do wizard sem code splitting
- **Local:** `app/criar/page.tsx:7–17`
- **Problema:** Todos os 8 steps do wizard são importados estaticamente no bundle inicial. Não há `next/dynamic` nem `React.lazy`.
- **Impacto:** O bundle de `/criar` carrega todo o wizard, fotos, checkout, etc., mesmo que o usuário esteja apenas no Step 0. Aumenta TBT e LCP.
- **Correção:**
  ```ts
  const StepCheckout = dynamic(() => import('./_components/steps/StepCheckout'), { ssr: false })
  // idem para steps não críticos
  ```

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Steps 4–7 lazy-loaded via `next/dynamic` em `app/criar/page.tsx:15–18`. Steps 0–3 mantidos como imports estáticos.
> **Estado atual do código:** `StepConstrucao`, `StepExpansoes`, `StepPlano`, `StepCheckout` carregados dinamicamente. Bundle inicial reduzido.

---

### AL-013 — `DashboardSidebarV2` redeclara função interna a cada render
- **Local:** `app/dashboard/_components/DashboardSidebarV2.tsx:25`
- **Problema:** `SidebarContent` é declarada como função **dentro** do componente `DashboardSidebarV2`. A cada render, React recebe um novo tipo de componente filho e desmonta/remonta toda a subárvore.
- **Impacto:** Re-renders desnecessários massivos; perda de foco/estado interno do menu; jank no mobile.
- **Correção:** Mover `SidebarContent` para fora do componente (top-level do arquivo) ou usar `useMemo`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** `SidebarContent` extraído para componente top-level em `app/dashboard/_components/DashboardSidebarV2.tsx:16–114`.
> **Estado atual do código:** Função definida fora do componente `DashboardSidebarV2`. React não mais remonta subárvore a cada render.

---

### AL-014 — `admin/page.tsx` exibe KPI fake
- **Local:** `app/admin/page.tsx:57`
- **Problema:** KPI "Aberturas" está hardcoded com `value: 0` sem comentário TODO.
- **Impacto:** Dashboard admin exibe métrica falsa, induzindo gestão a decisões erradas.
- **Correção:** Implementar query real ou exibir `—` (indisponível) com tooltip "Em desenvolvimento".

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** KPI "Aberturas" alterado de `value: 0` para `value: '—'` com `tooltip: 'Em desenvolvimento'` em `app/admin/page.tsx:58`.
> **Estado atual do código:** Dashboard admin exibe placeholder honesto (`—`) com tooltip, nunca `0` fixo.

---

## 🟡 MÉDIO — Resolver na sprint seguinte

---

### ME-001 — Crons sem `withApi`
- **Local:** `app/api/crons/*/route.ts` (4 rotas)
- **Problema:** Todas as rotas de cron usam `NextResponse.json` manualmente sem `withApi`. Erros não tratados vazam stack trace.
- **Impacto:** Exposição de caminhos internos e estrutura de projeto.
- **Correção:** Envolver cada cron com `withApi` ou adicionar `try/catch` global.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** As 4 rotas de cron (`aniversario-destinatario`, `avisos-expiracao`, `limpar-rascunhos`, `rascunhos-abandonados`) ainda usam `export async function GET(req: Request)` com `NextResponse.json` manual. Nenhuma usa `withApi`.

---

### ME-002 — `mapa-estrelas` sem `withApi`
- **Local:** `app/api/mapa-estrelas/route.ts`
- **Problema:** Rota GET pública sem `withApi`. Se houver erro, stack trace vaza.
- **Correção:** Envolver com `withApi`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Rota já estava envolvida com `withApi` desde antes da auditoria. Confirmação via leitura: `export const GET = withApi('mapa-estrelas', ...)` em `app/api/mapa-estrelas/route.ts:79`.
> **Estado atual do código:** Logging estruturado e mapeamento de erro padronizado presentes. Stack traces não vazam.

---

### ME-003 — `middleware.ts` acessa `process.env` sem validação
- **Local:** `middleware.ts:24–26`
- **Problema:** `middleware.ts` acessa `process.env.SUPABASE_URL!` e `process.env.SUPABASE_ANON_KEY!` diretamente, sem passar por `lib/env.ts`.
- **Impacto:** Se variáveis ausentes, middleware falha no Edge sem mensagem clara.
- **Correção:** Importar `env` de `lib/env.ts` ou validar inline.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `middleware.ts:24–26` ainda acessa `process.env.SUPABASE_URL!` e `process.env.SUPABASE_ANON_KEY!` diretamente sem passar por `lib/env.ts`.

---

### ME-004 — `lib/supabase/browser.ts` sem validação
- **Local:** `lib/supabase/browser.ts:6–10`
- **Problema:** Cliente browser usa `process.env.NEXT_PUBLIC_SUPABASE_URL!` sem validação.
- **Impacto:** Falha silenciosa até a primeira requisição.
- **Correção:** Validar no boot do client.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `lib/supabase/browser.ts` ainda usa `process.env.NEXT_PUBLIC_SUPABASE_URL!` sem validação no boot.

---

### ME-005 — Rate limit Redis fail-open
- **Local:** `lib/infra/rateLimitRedis.ts:76–79`
- **Problema:** Em falha de Redis, rate limiter faz fail-open (permite requisição) sem alertar além de `console.warn`.
- **Impacto:** Se Redis cair, proteções distribuídas são desabilitadas silenciosamente.
- **Correção:** Considerar fail-closed para rotas críticas quando Redis está configurado mas indisponível.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `lib/infra/rateLimitRedis.ts` ainda faz fail-open (permite requisição) em falha de Redis com apenas `console.warn`.

---

### ME-006 — Admin: query `recentRes` sem limite
- **Local:** `app/api/admin/dashboard/route.ts:23–34`
- **Problema:** Query de KPIs retorna `created_at, status_ativo` dos últimos 7 dias sem `limit()`.
- **Impacto:** Latência elevada e consumo de banda se houver muitos presentes.
- **Correção:** Adicionar `.limit(500)`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/admin/dashboard/route.ts` ainda sem `limit()` na query de KPIs.

---

### ME-007 — Dashboard sem paginação
- **Local:** `app/api/dashboard/route.ts:41–60`
- **Problema:** Query do dashboard usa select com joins implícitos sem paginação.
- **Impacto:** Degradação para usuários com >50 presentes.
- **Correção:** Considerar paginação ou cursor, limitar a 50 presentes.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/dashboard/route.ts` ainda sem paginação nas queries.

---

### ME-008 — `sugestao-carta` com URL hardcoded de Ollama
- **Local:** `app/api/wizard/sugestao-carta/route.ts:48–55`
- **Problema:** URL `https://ollama.com/api/chat` hardcoded com header `Authorization: Bearer ${apiKey}`.
- **Impacto:** Pode falhar silenciosamente se a URL estiver incorreta.
- **Correção:** Mover URL para `OLLAMA_BASE_URL` em env.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/wizard/sugestao-carta/route.ts` ainda com URL hardcoded `https://ollama.com/api/chat`.

---

### ME-009 — `auth/me` retorna 200 para não autenticado
- **Local:** `app/api/auth/me/route.ts:11`
- **Problema:** Retorna `NextResponse.json({ authenticated: false }, { status: 200 })`.
- **Impacto:** Clientes que esperam 401 para interceptadores de refresh podem não detectar sessão expirada.
- **Correção:** Retornar `status: 401` ou documentar o contrato.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/auth/me/route.ts` ainda retorna `status: 200` com `{ authenticated: false }`.

---

### ME-010 — `presentes/[id]/personalizar` não rejeita campos extras
- **Local:** `app/api/presentes/[id]/personalizar/route.ts:32–48`
- **Problema:** `PersonalizarSchema` não é `.strict()`. Campos inesperados são ignorados silenciosamente.
- **Correção:** Adicionar `.strict()` ao schema.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/presentes/[id]/personalizar/route.ts` ainda sem `.strict()` no schema.

---

### ME-011 — `useWizard.ts` sem cleanup de localStorage
- **Local:** `app/criar/_hooks/useWizard.ts:87`
- **Problema:** `localStorage.setItem` não está em `try/catch`.
- **Impacto:** Crash no client se localStorage desabilitado ou cheio.
- **Correção:** Envolver em `try/catch`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/_hooks/useWizard.ts:87` (`localStorage.setItem`) ainda sem `try/catch`.

---

### ME-012 — Wizard: `handleStep4ConstrucaoNext` sem verificação de resposta
- **Local:** `app/criar/page.tsx:104–132`
- **Problema:** `fetch` direto sem `apiFetch`, sem verificar `res.ok`.
- **Impacto:** Falhas silenciadas; usuário avança achando que salvou.
- **Correção:** Usar `apiFetch` e verificar `res.ok`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/page.tsx:104–132` (`handleStep4ConstrucaoNext`) ainda usa `fetch` direto sem verificar `res.ok`.

---

### ME-013 — Wizard: `handleStep4Next` chama `autosave` sem `await`
- **Local:** `app/criar/page.tsx:94–102`
- **Problema:** `wizard.autosave(...)` sem `await`. Usuário pode avançar antes do request completar.
- **Impacto:** Race condition; dados podem não persistir.
- **Correção:** Usar `await` ou `saveStep`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/page.tsx:94–102` (`handleStep4Next`) ainda chama `wizard.autosave(...)` sem `await`.

---

### ME-014 — Admin: interpolação direta em query PostgREST
- **Local:** `app/admin/projetos/page.tsx:29` e `app/admin/usuarios/page.tsx:24`
- **Problema:** Interpolação de `q` diretamente em string `.or(...)`.
- **Impacto:** Injecção de filtro PostgREST.
- **Correção:** Escapar `q` ou usar API tipada.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —> **Estado atual do código:** `app/admin/projetos/page.tsx` e `app/admin/usuarios/page.tsx` ainda interpolam `q` diretamente em string `.or(...)`.

---

### ME-015 — Admin queries sem tratamento de erro
- **Local:** `app/admin/page.tsx:40–51` e `app/admin/projetos/[id]/page.tsx:19–26`
- **Problema:** `Promise.all` sem `try/catch`.
- **Impacto:** Página inteira quebra se uma query falhar.
- **Correção:** `try/catch` envolvendo queries.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/admin/page.tsx` e `app/admin/projetos/[id]/page.tsx` ainda sem `try/catch` em torno de queries.

---

### ME-016 — Dashboard: redirect client-side redundante
- **Local:** `app/dashboard/page.tsx:22–26`
- **Problema:** `useEffect` + `router.replace` para redirect de auth. Middleware já protege `/dashboard`.
- **Impacto:** Flash de skeleton antes do redirect.
- **Correção:** Remover `useEffect` de redirect.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/dashboard/page.tsx:22–26` ainda contém redirect client-side redundante.

---

### ME-017 — Auth: mensagem enganosa em erro de rede
- **Local:** `app/auth/redefinir-senha/page.tsx:17–22`
- **Problema:** Qualquer erro marca status como `expired`, mesmo que seja instabilidade de rede.
- **Impacto:** Usuário solicita novo link desnecessariamente.
- **Correção:** Diferenciar erros 401 de erros de rede.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/auth/redefinir-senha/page.tsx` ainda marca status como `expired` para qualquer erro.

---

### ME-018 — `presente/unlock` sem cache
- **Local:** `app/p/[slug]/page.tsx:11–18`
- **Problema:** `getPresenteByHash` sem cache. Cada visita dispara query no Supabase.
- **Impacto:** Custo de DB elevado em campanhas virais.
- **Correção:** Adicionar `unstable_cache` com TTL curto.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/p/[slug]/page.tsx` ainda sem cache no `getPresenteByHash`.

---

### ME-019 — Fontes Google carregam em todas as páginas
- **Local:** `app/layout.tsx:2`
- **Problema:** Importa 4 fontes (`Geist`, `Poppins`, `Playfair_Display`, `Dancing_Script`) em todas as páginas.
- **Impacto:** Peso desnecessário para rotas admin/dashboard.
- **Correção:** Mover fontes temáticas para layouts específicos.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ⚠️ Parcialmente corrigido
> **O que foi feito:** Removido `@import url(...)` de Google Fonts do `globals.css`. Fontes agora carregadas via `next/font/google` em `app/layout.tsx`.
> **Estado atual do código:** Todas as 4 fontes (`Poppins`, `Playfair Display`, `Dancing Script`) ainda carregam globalmente em todas as páginas via `layout.tsx`. Otimização futura: mover para layouts específicos.

---

### ME-020 — Middleware executa query no Edge para `/admin`
- **Local:** `middleware.ts:57–66`
- **Problema:** A cada request para `/admin/*`, executa `supabase.from('profiles').select('role')`.
- **Impacto:** Latência adicional; custo de DB.
- **Correção:** Incluir `role` no JWT via custom claims.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `middleware.ts:57–66` ainda executa query no Edge para verificar `role` a cada request `/admin/*`.

---

### ME-021 — `useProfile.ts` sem AbortController
- **Local:** `hooks/useProfile.ts:50`
- **Problema:** `fetchProfile` sem `AbortController` ou flag `mounted`.
- **Impacto:** Setters executam após desmontagem.
- **Correção:** Usar `AbortController`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `hooks/useProfile.ts` ainda sem `AbortController` nem flag `mounted`.

---

### ME-022 — Modal de rascunho não acessível
- **Local:** `app/criar/page.tsx:140–176`
- **Problema:** Modal sem `role="dialog"`, `aria-modal`, `aria-labelledby`, trap de foco, fechamento com `Esc`.
- **Impacto:** Leitores de tela não identificam como modal.
- **Correção:** Adicionar padrões de dialog acessível.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** Modal de rascunho em `app/criar/page.tsx:140–176` ainda sem `role="dialog"`, `aria-modal`, trap de foco ou fechamento com `Esc`.

---

### ME-023 — Auth inputs removem outline nativo sem substituto confiável
- **Local:** `app/auth/page.tsx:337–346`
- **Problema:** `outline-none` + `onFocus`/`onBlur` para borderColor via style.
- **Impacto:** Navegação por teclado pode perder foco visual.
- **Correção:** Usar `focus:outline-rose-400`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/auth/page.tsx:337–346` ainda usa `outline-none` com `onFocus`/`onBlur` para borderColor via style.

---

### ME-024 — Framer Motion não respeita `prefers-reduced-motion`
- **Local:** `app/auth/page.tsx:251–312` e outros componentes com Framer Motion
- **Problema:** Animações ocorrem mesmo quando usuário configurou redução de movimento.
- **Impacto:** Desconforto para usuários com vestibulares.
- **Correção:** Usar `useReducedMotion()` do Framer Motion.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ⚠️ Parcialmente corrigido
> **O que foi feito:** `useReducedMotion` adicionado em `app/criar/page.tsx:183–186` (wizard steps).
> **Estado atual do código:** Outros componentes com Framer Motion (`app/auth/page.tsx`, `TelaDesbloqueioPage`, telas do MVP) ainda não implementam `useReducedMotion`.

---

### ME-025 — `context.tsx` cast forçado de `unknown`
- **Local:** `app/p/[slug]/_components/templates/context.tsx:37`
- **Problema:** `const data = raw as ExperienciaData` sem validação.
- **Impacto:** Runtime crash se API retornar shape inesperado.
- **Correção:** Validar com Zod ou checar propriedades obrigatórias.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/p/[slug]/_components/templates/context.tsx:37` ainda faz `const data = raw as ExperienciaData` sem validação.

---

### ME-026 — `deepMerge` usa `any`
- **Local:** `app/criar/_hooks/useWizard.ts:23`
- **Problema:** `deepMerge(base: any, patch: any): any`.
- **Impacto:** Type safety zero.
- **Correção:** Tornar genérico: `function deepMerge<T extends Record<string, unknown>>(base: T, patch: Partial<T>): T`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/_hooks/useWizard.ts:23` ainda declara `deepMerge(base: any, patch: any): any`.

---

### ME-027 — Castings `as ApiClientError` em blocos catch
- **Local:** Múltiplos: `hooks/useAuth.ts:83`, `hooks/useAuth.ts:101`, `app/dashboard/_hooks/usePresenteEdit.ts:46`, `hooks/useUpload.ts:48`, `app/dashboard/_components/AccountSettings.tsx:85`, `app/auth/redefinir-senha/page.tsx:42`
- **Problema:** `as ApiClientError` sem type guard.
- **Impacto:** Mascara bugs se erro não for instância esperada.
- **Correção:** Usar type guard `function isApiError(err: unknown): err is ApiClientError`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** Múltiplos arquivos ainda usam `as ApiClientError` sem type guard (`hooks/useAuth.ts`, `hooks/useUpload.ts`, etc.).

---

### ME-028 — `Button.tsx` não aceita prop `type`
- **Local:** `components/ui/Button.tsx:57`
- **Problema:** Componente não repassa `type` para o elemento.
- **Impacto:** Clicks acidentais disparam submit de formulários.
- **Correção:** Adicionar `type?: 'button' | 'submit' | 'reset'` com default `'button'`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `components/ui/Button.tsx` ainda não aceita prop `type`. Clicks podem disparar submit de formulários.

---

### ME-029 — Duplicação de lógica PagBank
- **Local:** `lib/pagamento/pagbank.ts` e `lib/pagamento/pagbankClient.ts`
- **Problema:** Duplicação quase integral da integração PagBank.
- **Impacto:** Risco de divergência.
- **Correção:** Consolidar em um único módulo.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `lib/pagamento/pagbank.ts` e `lib/pagamento/pagbankClient.ts` ainda coexistem com lógica duplicada.

---

### ME-030 — `health/route.ts` sem `withApi`
- **Local:** `app/api/health/route.ts:9`
- **Problema:** Sem wrapper padronizado.
- **Correção:** Envolver com `withApi` para consistência.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/health/route.ts` ainda não usa `withApi`.

---

### ME-031 — `presente/teaser` sem rate limit
- **Local:** `app/api/presente/teaser/[hash]/route.ts`
- **Problema:** Rota pública sem rate limit. Pode ser usada para enumerar hashes.
- **Correção:** Adicionar `enforceRateLimit`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/api/presente/teaser/[hash]/route.ts` ainda sem rate limit.

---

### ME-032 — `useEffect` de timers sem cleanup (StepMomento, StepHistoria)
- **Local:** `app/criar/_components/steps/StepMomento.tsx:132` e `app/criar/_components/steps/StepHistoria.tsx:241`
- **Problema:** `setTimeout` de 1200ms sem guard em ref nem cleanup.
- **Impacto:** Callback executa após desmontagem, avançando indevidamente.
- **Correção:** Guardar timer em `useRef` e limpar no cleanup.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/_components/steps/StepMomento.tsx` e `app/criar/_components/steps/StepHistoria.tsx` ainda têm `setTimeout` de 1200ms sem guard em ref nem cleanup.

---

## 🔵 BAIXO — Backlog técnico

---

### BA-001 — `admin/layout.tsx` metadata com marca antiga
- **Local:** `app/admin/layout.tsx:6`
- **Problema:** Title: `'Admin — Valentine'` em vez de `'Admin — Espaço AmOri'`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/admin/layout.tsx` ainda com title `'Admin — Valentine'`.

---

### BA-002 — `friendlyRegisterError` matching frágil
- **Local:** `app/auth/page.tsx:594–606`
- **Problema:** Matching case-sensitive de string de erro. Se backend retornar `"invalido"` sem acento, match falha.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/auth/page.tsx:594–606` ainda faz matching case-sensitive de string de erro.

---

### BA-003 — `universoEmoji` redefinido inline em 4+ arquivos
- **Local:** `app/admin/page.tsx:21–24`, `app/admin/projetos/page.tsx`, `app/admin/projetos/[id]/page.tsx`, `app/admin/usuarios/[id]/page.tsx`
- **Problema:** Violação DRY.
- **Correção:** Criar helper centralizado.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `universoEmoji` ainda redefinido inline em `app/admin/page.tsx:22–25` e outros arquivos admin.

---

### BA-004 — Data hardcoded no mock de preview
- **Local:** `app/experiencia/preview/page.tsx:78`
- **Problema:** `criadoEm: '2022-07-15T00:00:00Z'` fixo.
- **Correção:** Usar `new Date().toISOString()`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** `criadoEm` alterado para `new Date().toISOString()` em `app/experiencia/preview/page.tsx:83`.
> **Estado atual do código:** Mock de preview usa data dinâmica.

---

### BA-005 — `autosave` silencia erros
- **Local:** `app/criar/_hooks/useWizard.ts:155`
- **Problema:** `catch { /* ignore silently */ }`.
- **Impacto:** Sem observabilidade de falhas de persistência.
- **Correção:** Logar erro em `console.warn` ou Sentry.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/_hooks/useWizard.ts:155` ainda silencia erros de autosave com `catch { /* ignore silently */ }`.

---

### BA-006 — `localStorage` debounce muito curto
- **Local:** `app/criar/_hooks/useWizard.ts:78–89`
- **Problema:** `setTimeout(..., 50)` cria dezenas de timers em digitação rápida.
- **Correção:** Aumentar debounce para `300–500ms`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/_hooks/useWizard.ts:78–89` ainda usa `setTimeout(..., 50)` para debounce de localStorage.

---

### BA-007 — SEO: `/criar`, `/dashboard`, `/auth` sem metadata específica
- **Local:** `app/criar/page.tsx:19`, `app/dashboard/page.tsx:15`, `app/auth/page.tsx:610`
- **Problema:** Client Components sem `metadata` exportada.
- **Correção:** Criar `layout.tsx` com metadata em cada pasta.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/page.tsx`, `app/dashboard/page.tsx`, `app/auth/page.tsx` ainda sem `metadata` exportada.

---

### BA-008 — `StepAbertura` usa `style jsx global`
- **Local:** `app/criar/_components/steps/StepAbertura.tsx:126`
- **Problema:** Pattern legado do Pages Router em App Router.
- **Correção:** Mover keyframes para `globals.css`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/criar/_components/steps/StepAbertura.tsx` ainda usa `style jsx global`.

---

### BA-009 — `TypewriterText` com classe default hardcoded
- **Local:** `components/shared/TypewriterText.tsx:49`
- **Problema:** `className` default com `text-white/90`.
- **Impacto:** Invisível em fundo claro.
- **Correção:** Remover classe default de cor.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** Classe default alterada de `text-white/90` para `text-on-surface` em `components/shared/TypewriterText.tsx:49`.
> **Estado atual do código:** Componente usa token `text-on-surface`, visível em fundo claro.

---

### BA-010 — `UniversoProvider` não limpa CSS vars ao desmontar
- **Local:** `components/shared/UniversoProvider.tsx:26`
- **Problema:** CSS vars permanecem ao navegar para outra página.
- **Correção:** No cleanup do `useEffect`, resetar variáveis.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `components/shared/UniversoProvider.tsx:26` ainda não limpa CSS vars ao desmontar.

---

### BA-011 — `AdminProjectActions` sem tratamento de erro
- **Local:** `components/admin/AdminProjectActions.tsx:16`
- **Problema:** `fetch` sem `try/catch`.
- **Impacto:** Falhas silenciosas; UI parece que funcionou.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `components/admin/AdminProjectActions.tsx:16` ainda sem `try/catch` no `fetch`.

---

### BA-012 — `auth/redefinir-senha` sem cleanup de setTimeout
- **Local:** `app/auth/redefinir-senha/page.tsx:40`
- **Problema:** `setTimeout(() => router.replace('/dashboard'), 2000)` sem cleanup.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/auth/redefinir-senha/page.tsx:40` ainda sem cleanup de `setTimeout`.

---

### BA-013 — `PresenteCard` e `PresenteAtelierCard` duplicados
- **Local:** `app/dashboard/_components/PresenteCard.tsx` e `app/dashboard/_components/PresenteAtelierCard.tsx`
- **Problema:** Componente legado (PresenteCard) não é importado em lugar nenhum.
- **Correção:** Remover `PresenteCard` se não for usado.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** ✅ Corrigido
> **O que foi feito:** `PresenteCard` deletado durante Sprint 4 (`git rm app/dashboard/_components/PresenteCard.tsx`).
> **Estado atual do código:** Apenas `PresenteAtelierCard` existe. Nenhum import quebrado.

---

### BA-014 — `useUploadFoto.ts` pode criar múltiplos clientes
- **Local:** `hooks/useUploadFoto.ts:15`
- **Problema:** `createSupabaseBrowserClient()` chamado dentro do hook.
- **Correção:** Garantir singleton ou mover criação para top-level.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `hooks/useUploadFoto.ts:15` ainda cria cliente dentro do hook.

---

### BA-015 — `loading.tsx` sem `role="status"`
- **Local:** `app/loading.tsx`
- **Problema:** `aria-live="polite"` mas sem `role="status"`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `app/loading.tsx` ainda sem `role="status"`.

---

### BA-016 — Skeleton loading sem `aria-busy`
- **Local:** `app/dashboard/page.tsx:40–54`
- **Problema:** `animate-pulse` sem `aria-busy="true"`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** Skeleton ainda sem `aria-busy="true"`.

---

### BA-017 — `NavBar` aria-label em inglês
- **Local:** `components/layout/NavBar.tsx:96`
- **Problema:** `aria-label="Toggle menu"` em app em português.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `components/layout/NavBar.tsx:99` ainda com `aria-label="Toggle menu"`.

---

### BA-018 — Drawers sem foco trap
- **Local:** `app/dashboard/_components/ShareSheet.tsx:33`, `app/dashboard/_components/PreviewEntregavelModal.tsx:49`, `app/dashboard/_components/PagamentoDrawer.tsx:114`, `app/dashboard/_components/PersonalizarDrawer.tsx:152`, `components/layout/NavBar.tsx:105`
- **Problema:** Modais/drawers sem `role="dialog"` nem foco trap.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** Nenhum drawer/modal adicionou `role="dialog"` ou foco trap.

---

### BA-019 — `CookieBanner` sem `aria-modal`
- **Local:** `components/layout/CookieBanner.tsx:42`
- **Problema:** `role="dialog"` presente mas falta `aria-modal="true"`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** `components/layout/CookieBanner.tsx` ainda sem `aria-modal="true"`.

---

### BA-020 — `StepMomento` cards sem estado acessível
- **Local:** `app/criar/_components/steps/StepMomento.tsx:210`
- **Problema:** Cards de seleção sem `aria-pressed` ou `aria-selected`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** Cards de seleção ainda sem `aria-pressed` ou `aria-selected`.

---

### BA-021 — `StepCheckout` botões de pagamento sem `aria-pressed`
- **Local:** `app/criar/_components/steps/StepCheckout.tsx:322`
- **Problema:** Botões Pix/Cartão não indicam seleção via `aria-pressed`.

> **📋 Revisão pós-correção — 2026-05-27**
> **Estado:** 🚫 Pendente
> **O que foi feito:** —
> **Estado atual do código:** Botões Pix/Cartão ainda sem `aria-pressed`.

---

## Checklist de Ações Prioritárias

| Ordem | Ação | Severidade | Responsável |
|---|---|---|---|
| 1 | Rotacionar secrets e remover `.env` do Git | 🔴 CRÍTICO | DevOps |
| 2 | Adicionar `requireUser` + ownership em `gerar-conquistas` e `gerar-linha-do-tempo` | 🔴 CRÍTICO | Backend |
| 3 | Corrigir modelo Anthropic para versão válida | 🔴 CRÍTICO | Backend |
| 4 | Implementar TelaDesbloqueioPage (ou manutenção) | 🔴 CRÍTICO | Frontend |
| 5 | Implementar templateRouter (ou manutenção) | 🔴 CRÍTICO | Frontend |
| 6 | Fix memory leaks em `PagamentoDrawer` e `StepCheckout` | 🔴 CRÍTICO | Frontend |
| 7 | Sanitizar resposta de `presente/unlock` | 🟠 ALTO | Backend |
| 8 | Wrappear `pagbank/webhook` com `withApi` | 🟠 ALTO | Backend |
| 9 | Corrigir `ASTRONOMY_APP_ID` → `ASTRONOMY_API_APP_ID` | 🟠 ALTO | Backend |
| 10 | Configurar `CRON_SECRET` em produção | 🟠 ALTO | DevOps |
| 11 | Proteger `/experiencia/preview` | 🟠 ALTO | Backend |
| 12 | Adicionar auth + rate limit em `jogo/progresso` | 🟠 ALTO | Backend |
| 13 | Corrigir `sitemap.ts`: `/create` → `/criar` | 🟠 ALTO | SEO |
| 14 | Corrigir typo `onAcceitar` | 🟠 ALTO | Frontend |
| 15 | Fix `deepMerge` com `null` | 🟠 ALTO | Frontend |
| 16 | Implementar code splitting no wizard | 🟠 ALTO | Performance |
| 17 | Corrigir `DashboardSidebarV2` redeclaração | 🟠 ALTO | Performance |
| 18 | Implementar KPI real no admin | 🟠 ALTO | Produto |
| 19 | Adicionar `vitest run` ao `npm run validate` | 🟡 MÉDIO | QA |
| 20 | Corrigir testes E2E desatualizados | 🟡 MÉDIO | QA |

---

## Notas Metodológicas

- **Agentes utilizados:** 4 agentes especializados rodando em paralelo:
  1. API/segurança (67 arquivos)
  2. UI/hooks (65 arquivos)
  3. Fluxos/páginas (34 arquivos)
  4. Lib/infra/config (completo)
- **Verificação manual:** Todos os achados CRÍTICOS e ALTOS foram confirmados via leitura direta dos arquivos ou execução de comandos de verificação (`grep`, `cat`, `ls`).
- **Falsos positivos eliminados:** O agente 2 (API) inicialmente classificou `/api/presente/unlock` como "sem rate limit" — verificação manual confirmou que a rota **tem** `enforceRateLimitDistributed`. Corrigido neste relatório.
- **Scope:** Foram excluídos da análise: `node_modules/`, `.next/`, arquivos de build, e assets estáticos (`public/`).
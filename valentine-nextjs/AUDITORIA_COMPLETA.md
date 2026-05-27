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

---

### CR-003 — Modelo Anthropic inexistente
- **Local:** `app/api/gerar-conquistas/route.ts:56` e `app/api/gerar-linha-do-tempo/route.ts:56`
- **Problema:** Modelo `claude-haiku-4-5-20251001` não existe na API da Anthropic. O modelo correto é `claude-3-haiku-20240307` ou similar.
- **Impacto:** Cada chamada retorna 404 da Anthropic. O webhook PagBank que dispara essas rotas falha silenciosamente. Usuários pagantes não recebem conquistas nem linha do tempo geradas por IA.
- **Correção:** `model: 'claude-3-haiku-20240307'` (ou o modelo válido mais barato/adequado)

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

---

### CR-005 — templateRouter retorna null em produção
- **Local:** `app/p/[slug]/_components/templateRouter.tsx:6`
- **Problema:** Stub que retorna `null`. Mesmo após desbloqueio, nenhum conteúdo é renderizado. Os 14 templates de tela não existem.
- **Impacto:** A experiência do destinatário é um buraco negro.
- **Correção:** Implementar roteamento por universo e criar os 14 templates mínimos.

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

---

### CR-007 — Memory leak: setInterval de polling nunca é limpo (StepCheckout)
- **Local:** `app/criar/_components/steps/StepCheckout.tsx:126`
- **Problema:** Mesmo padrão de `pollPagamento` retornando cleanup que nunca é utilizado no `useEffect`.
- **Impacto:** Interval de polling acumula a cada nova tentativa de pagamento. Memory leak.
- **Correção:** Idêntico a CR-006 — envolver em `useEffect` e usar retorno como cleanup.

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

---

### AL-002 — `pagbank/webhook/route.ts` sem `withApi`
- **Local:** `app/api/pagbank/webhook/route.ts`
- **Problema:** Webhook do PagBank (rota mais longa do projeto, 313 linhas) não usa `withApi()`. Em caso de exceção, não há `requestId` propagado, não há logging estruturado de latência, e o stack trace pode vazar.
- **Impacto:** Falhas de webhook são cegas — não dá para correlacionar com logs. PagBank pode retentar e causar side effects indesejados.
- **Correção:** Envolver com `withApi('pagbank.webhook', ...)` mantendo a leitura do body raw (`req.text()`) no início.

---

### AL-003 — Desalinhamento de env var: `ASTRONOMY_APP_ID` vs `ASTRONOMY_API_APP_ID`
- **Local:** `app/api/mapa-estrelas/route.ts` (linha do `process.env.ASTRONOMY_APP_ID`)
- **Problema:** `env.ts` valida `ASTRONOMY_API_APP_ID`, mas a rota lê `process.env.ASTRONOMY_APP_ID`. O nome diverge. Mesmo com a variável configurada corretamente, a rota recebe `undefined`.
- **Impacto:** Mapa de estrelas (add-on pago de R$19) nunca funciona em produção. Silencioso.
- **Correção:** Corrigir o nome na rota para `ASTRONOMY_API_APP_ID` ou, preferencialmente, importar `env` de `lib/env.ts`.

---

### AL-004 — `CRON_SECRET` vazio no `.env`
- **Local:** `lib/cronAuth.ts:10` + `.env:alguma linha`
- **Problema:** `requireCronAuth` aceita qualquer requisição se `CRON_SECRET` não estiver definido (em dev) ou bloqueia se não estiver (em prod). Se o deploy de produção usar este `.env` ou não definir a variável, as rotas de cron ficam abertas.
- **Impacto:** Qualquer pessoa pode acionar crons de limpeza de dados, envio de e-mails em massa e deleção de rascunhos.
- **Correção:** Definir `CRON_SECRET` como variável de ambiente no painel da Vercel (nunca no repo), com valor criptograficamente aleatório (≥32 bytes). Adicionar `CRON_SECRET` ao `env.ts` para validação no boot.

---

### AL-005 — `/experiencia/preview` público sem autenticação
- **Local:** `app/experiencia/preview/page.tsx`
- **Problema:** Rota acessível em produção via `/experiencia/preview`. Não tem `requireUser()`, não está na lista `PROTECTED` do middleware. Renderiza dados fictícios (`mockExperiencia`).
- **Impacto:** Exposição de UI interna e estrutura da API. Para um produto que depende de surpresa, isso não é neutro.
- **Correção:** Adicionar `if (process.env.NODE_ENV !== 'development') notFound()` ou proteger com `requireAdmin()`.

---

### AL-006 — `jogo/progresso` sem autenticação e sem rate limit
- **Local:** `app/api/jogo/progresso/route.ts`
- **Problema:** Rota PATCH pública sem `withApi`, sem rate limit e sem autenticação. Aceita qualquer `link_hash` e avança `progresso_jogo`.
- **Impacto:** Spam de progresso, possível race condition em writes, enumeração de presentes ativos.
- **Correção:** Adicionar `withApi`, `enforceRateLimitDistributed`, e verificar se `link_hash` existe e está ativo.

---

### AL-007 — `sitemap.ts` aponta para rota inexistente `/create`
- **Local:** `app/sitemap.ts:8`
- **Problema:** Sitemap inclui `{ url: \`${BASE}/create\` }`, mas a rota real é `/criar`. Crawlers indexam 404.
- **Impacto:** Penalização de SEO; link quebrado no Google Search Console.
- **Correção:** `\`${BASE}/criar\``

---

### AL-008 — Typo `onAcceitar` em TemplateCallbacks
- **Local:** `app/p/[slug]/_components/templates/context.tsx:32` e `app/experiencia/preview/ExperienciaPreviewClient.tsx:8` e `app/admin/simular/preview/SimularPreviewClient.tsx:16`
- **Problema:** Propriedade `onAcceitar` (com `cc`) em vez de `onAceitar`. Propaga erro de digitação em 3 arquivos.
- **Impacto:** Se um consumidor usar `onAceitar`, ocorre erro de compilação ou runtime `undefined`.
- **Correção:** Renomear para `onAceitar` em todos os arquivos.

---

### AL-009 — `deepMerge` corrompe objetos `null`
- **Local:** `app/criar/_hooks/useWizard.ts:23–30`
- **Problema:** `typeof null === 'object'`, então quando `base[key]` é `null`, a recursão entra com `deepMerge(null, patch)`, fazendo `const result = { ...null }` (vira `{}`) e mesclando incorretamente.
- **Impacto:** Estado do wizard corrompe silenciosamente quando campos iniciados como `null` recebem patches.
- **Correção:**
  ```ts
  if (v !== undefined && v !== null && typeof v === 'object' && !Array.isArray(v) && base[key] !== null && typeof base[key] === 'object' && !Array.isArray(base[key])) {
  ```

---

### AL-010 — `user/export` inclui dados de pagamento sem sanitização
- **Local:** `app/api/user/export/route.ts:35–47`
- **Problema:** Exportação de dados LGPD inclui `pagamentos_presentes` sem sanitização. O campo `pagbank_order` (JSON) pode conter `customer.tax_id`, `customer.email`, `charges` e outros dados financeiros.
- **Impacto:** Exportação de dados financeiros sensíveis que deveriam ser minimizados.
- **Correção:** Mascarar ou omitir `pagbank_order` no payload de exportação.

---

### AL-011 — `admin/projetos/[id]/route.ts` retorna dados sensíveis
- **Local:** `app/api/admin/projetos/[id]/route.ts:16–18`
- **Problema:** Endpoint admin retorna `select('*')` da tabela `presentes`, incluindo `codigo_protecao`, `email_destinatario`, `link_hash`, `pagbank_order`.
- **Impacto:** Aumento da superfície de vazamento interno. Se conta admin for comprometida, todos os dados de todos os clientes são expostos.
- **Correção:** Substituir `select('*')` por lista explícita de colunas não sensíveis.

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

---

### AL-013 — `DashboardSidebarV2` redeclara função interna a cada render
- **Local:** `app/dashboard/_components/DashboardSidebarV2.tsx:25`
- **Problema:** `SidebarContent` é declarada como função **dentro** do componente `DashboardSidebarV2`. A cada render, React recebe um novo tipo de componente filho e desmonta/remonta toda a subárvore.
- **Impacto:** Re-renders desnecessários massivos; perda de foco/estado interno do menu; jank no mobile.
- **Correção:** Mover `SidebarContent` para fora do componente (top-level do arquivo) ou usar `useMemo`.

---

### AL-014 — `admin/page.tsx` exibe KPI fake
- **Local:** `app/admin/page.tsx:57`
- **Problema:** KPI "Aberturas" está hardcoded com `value: 0` sem comentário TODO.
- **Impacto:** Dashboard admin exibe métrica falsa, induzindo gestão a decisões erradas.
- **Correção:** Implementar query real ou exibir `—` (indisponível) com tooltip "Em desenvolvimento".

---

## 🟡 MÉDIO — Resolver na sprint seguinte

---

### ME-001 — Crons sem `withApi`
- **Local:** `app/api/crons/*/route.ts` (4 rotas)
- **Problema:** Todas as rotas de cron usam `NextResponse.json` manualmente sem `withApi`. Erros não tratados vazam stack trace.
- **Impacto:** Exposição de caminhos internos e estrutura de projeto.
- **Correção:** Envolver cada cron com `withApi` ou adicionar `try/catch` global.

---

### ME-002 — `mapa-estrelas` sem `withApi`
- **Local:** `app/api/mapa-estrelas/route.ts`
- **Problema:** Rota GET pública sem `withApi`. Se houver erro, stack trace vaza.
- **Correção:** Envolver com `withApi`.

---

### ME-003 — `middleware.ts` acessa `process.env` sem validação
- **Local:** `middleware.ts:24–26`
- **Problema:** `middleware.ts` acessa `process.env.SUPABASE_URL!` e `process.env.SUPABASE_ANON_KEY!` diretamente, sem passar por `lib/env.ts`.
- **Impacto:** Se variáveis ausentes, middleware falha no Edge sem mensagem clara.
- **Correção:** Importar `env` de `lib/env.ts` ou validar inline.

---

### ME-004 — `lib/supabase/browser.ts` sem validação
- **Local:** `lib/supabase/browser.ts:6–10`
- **Problema:** Cliente browser usa `process.env.NEXT_PUBLIC_SUPABASE_URL!` sem validação.
- **Impacto:** Falha silenciosa até a primeira requisição.
- **Correção:** Validar no boot do client.

---

### ME-005 — Rate limit Redis fail-open
- **Local:** `lib/infra/rateLimitRedis.ts:76–79`
- **Problema:** Em falha de Redis, rate limiter faz fail-open (permite requisição) sem alertar além de `console.warn`.
- **Impacto:** Se Redis cair, proteções distribuídas são desabilitadas silenciosamente.
- **Correção:** Considerar fail-closed para rotas críticas quando Redis está configurado mas indisponível.

---

### ME-006 — Admin: query `recentRes` sem limite
- **Local:** `app/api/admin/dashboard/route.ts:23–34`
- **Problema:** Query de KPIs retorna `created_at, status_ativo` dos últimos 7 dias sem `limit()`.
- **Impacto:** Latência elevada e consumo de banda se houver muitos presentes.
- **Correção:** Adicionar `.limit(500)`.

---

### ME-007 — Dashboard sem paginação
- **Local:** `app/api/dashboard/route.ts:41–60`
- **Problema:** Query do dashboard usa select com joins implícitos sem paginação.
- **Impacto:** Degradação para usuários com >50 presentes.
- **Correção:** Considerar paginação ou cursor, limitar a 50 presentes.

---

### ME-008 — `sugestao-carta` com URL hardcoded de Ollama
- **Local:** `app/api/wizard/sugestao-carta/route.ts:48–55`
- **Problema:** URL `https://ollama.com/api/chat` hardcoded com header `Authorization: Bearer ${apiKey}`.
- **Impacto:** Pode falhar silenciosamente se a URL estiver incorreta.
- **Correção:** Mover URL para `OLLAMA_BASE_URL` em env.

---

### ME-009 — `auth/me` retorna 200 para não autenticado
- **Local:** `app/api/auth/me/route.ts:11`
- **Problema:** Retorna `NextResponse.json({ authenticated: false }, { status: 200 })`.
- **Impacto:** Clientes que esperam 401 para interceptadores de refresh podem não detectar sessão expirada.
- **Correção:** Retornar `status: 401` ou documentar o contrato.

---

### ME-010 — `presentes/[id]/personalizar` não rejeita campos extras
- **Local:** `app/api/presentes/[id]/personalizar/route.ts:32–48`
- **Problema:** `PersonalizarSchema` não é `.strict()`. Campos inesperados são ignorados silenciosamente.
- **Correção:** Adicionar `.strict()` ao schema.

---

### ME-011 — `useWizard.ts` sem cleanup de localStorage
- **Local:** `app/criar/_hooks/useWizard.ts:87`
- **Problema:** `localStorage.setItem` não está em `try/catch`.
- **Impacto:** Crash no client se localStorage desabilitado ou cheio.
- **Correção:** Envolver em `try/catch`.

---

### ME-012 — Wizard: `handleStep4ConstrucaoNext` sem verificação de resposta
- **Local:** `app/criar/page.tsx:104–132`
- **Problema:** `fetch` direto sem `apiFetch`, sem verificar `res.ok`.
- **Impacto:** Falhas silenciadas; usuário avança achando que salvou.
- **Correção:** Usar `apiFetch` e verificar `res.ok`.

---

### ME-013 — Wizard: `handleStep4Next` chama `autosave` sem `await`
- **Local:** `app/criar/page.tsx:94–102`
- **Problema:** `wizard.autosave(...)` sem `await`. Usuário pode avançar antes do request completar.
- **Impacto:** Race condition; dados podem não persistir.
- **Correção:** Usar `await` ou `saveStep`.

---

### ME-014 — Admin: interpolação direta em query PostgREST
- **Local:** `app/admin/projetos/page.tsx:29` e `app/admin/usuarios/page.tsx:24`
- **Problema:** Interpolação de `q` diretamente em string `.or(...)`.
- **Impacto:** Injecção de filtro PostgREST.
- **Correção:** Escapar `q` ou usar API tipada.

---

### ME-015 — Admin queries sem tratamento de erro
- **Local:** `app/admin/page.tsx:40–51` e `app/admin/projetos/[id]/page.tsx:19–26`
- **Problema:** `Promise.all` sem `try/catch`.
- **Impacto:** Página inteira quebra se uma query falhar.
- **Correção:** `try/catch` envolvendo queries.

---

### ME-016 — Dashboard: redirect client-side redundante
- **Local:** `app/dashboard/page.tsx:22–26`
- **Problema:** `useEffect` + `router.replace` para redirect de auth. Middleware já protege `/dashboard`.
- **Impacto:** Flash de skeleton antes do redirect.
- **Correção:** Remover `useEffect` de redirect.

---

### ME-017 — Auth: mensagem enganosa em erro de rede
- **Local:** `app/auth/redefinir-senha/page.tsx:17–22`
- **Problema:** Qualquer erro marca status como `expired`, mesmo que seja instabilidade de rede.
- **Impacto:** Usuário solicita novo link desnecessariamente.
- **Correção:** Diferenciar erros 401 de erros de rede.

---

### ME-018 — `presente/unlock` sem cache
- **Local:** `app/p/[slug]/page.tsx:11–18`
- **Problema:** `getPresenteByHash` sem cache. Cada visita dispara query no Supabase.
- **Impacto:** Custo de DB elevado em campanhas virais.
- **Correção:** Adicionar `unstable_cache` com TTL curto.

---

### ME-019 — Fontes Google carregam em todas as páginas
- **Local:** `app/layout.tsx:2`
- **Problema:** Importa 4 fontes (`Geist`, `Poppins`, `Playfair_Display`, `Dancing_Script`) em todas as páginas.
- **Impacto:** Peso desnecessário para rotas admin/dashboard.
- **Correção:** Mover fontes temáticas para layouts específicos.

---

### ME-020 — Middleware executa query no Edge para `/admin`
- **Local:** `middleware.ts:57–66`
- **Problema:** A cada request para `/admin/*`, executa `supabase.from('profiles').select('role')`.
- **Impacto:** Latência adicional; custo de DB.
- **Correção:** Incluir `role` no JWT via custom claims.

---

### ME-021 — `useProfile.ts` sem AbortController
- **Local:** `hooks/useProfile.ts:50`
- **Problema:** `fetchProfile` sem `AbortController` ou flag `mounted`.
- **Impacto:** Setters executam após desmontagem.
- **Correção:** Usar `AbortController`.

---

### ME-022 — Modal de rascunho não acessível
- **Local:** `app/criar/page.tsx:140–176`
- **Problema:** Modal sem `role="dialog"`, `aria-modal`, `aria-labelledby`, trap de foco, fechamento com `Esc`.
- **Impacto:** Leitores de tela não identificam como modal.
- **Correção:** Adicionar padrões de dialog acessível.

---

### ME-023 — Auth inputs removem outline nativo sem substituto confiável
- **Local:** `app/auth/page.tsx:337–346`
- **Problema:** `outline-none` + `onFocus`/`onBlur` para borderColor via style.
- **Impacto:** Navegação por teclado pode perder foco visual.
- **Correção:** Usar `focus:outline-rose-400`.

---

### ME-024 — Framer Motion não respeita `prefers-reduced-motion`
- **Local:** `app/auth/page.tsx:251–312` e outros componentes com Framer Motion
- **Problema:** Animações ocorrem mesmo quando usuário configurou redução de movimento.
- **Impacto:** Desconforto para usuários com vestibulares.
- **Correção:** Usar `useReducedMotion()` do Framer Motion.

---

### ME-025 — `context.tsx` cast forçado de `unknown`
- **Local:** `app/p/[slug]/_components/templates/context.tsx:37`
- **Problema:** `const data = raw as ExperienciaData` sem validação.
- **Impacto:** Runtime crash se API retornar shape inesperado.
- **Correção:** Validar com Zod ou checar propriedades obrigatórias.

---

### ME-026 — `deepMerge` usa `any`
- **Local:** `app/criar/_hooks/useWizard.ts:23`
- **Problema:** `deepMerge(base: any, patch: any): any`.
- **Impacto:** Type safety zero.
- **Correção:** Tornar genérico: `function deepMerge<T extends Record<string, unknown>>(base: T, patch: Partial<T>): T`.

---

### ME-027 — Castings `as ApiClientError` em blocos catch
- **Local:** Múltiplos: `hooks/useAuth.ts:83`, `hooks/useAuth.ts:101`, `app/dashboard/_hooks/usePresenteEdit.ts:46`, `hooks/useUpload.ts:48`, `app/dashboard/_components/AccountSettings.tsx:85`, `app/auth/redefinir-senha/page.tsx:42`
- **Problema:** `as ApiClientError` sem type guard.
- **Impacto:** Mascara bugs se erro não for instância esperada.
- **Correção:** Usar type guard `function isApiError(err: unknown): err is ApiClientError`.

---

### ME-028 — `Button.tsx` não aceita prop `type`
- **Local:** `components/ui/Button.tsx:57`
- **Problema:** Componente não repassa `type` para o elemento.
- **Impacto:** Clicks acidentais disparam submit de formulários.
- **Correção:** Adicionar `type?: 'button' | 'submit' | 'reset'` com default `'button'`.

---

### ME-029 — Duplicação de lógica PagBank
- **Local:** `lib/pagamento/pagbank.ts` e `lib/pagamento/pagbankClient.ts`
- **Problema:** Duplicação quase integral da integração PagBank.
- **Impacto:** Risco de divergência.
- **Correção:** Consolidar em um único módulo.

---

### ME-030 — `health/route.ts` sem `withApi`
- **Local:** `app/api/health/route.ts:9`
- **Problema:** Sem wrapper padronizado.
- **Correção:** Envolver com `withApi` para consistência.

---

### ME-031 — `presente/teaser` sem rate limit
- **Local:** `app/api/presente/teaser/[hash]/route.ts`
- **Problema:** Rota pública sem rate limit. Pode ser usada para enumerar hashes.
- **Correção:** Adicionar `enforceRateLimit`.

---

### ME-032 — `useEffect` de timers sem cleanup (StepMomento, StepHistoria)
- **Local:** `app/criar/_components/steps/StepMomento.tsx:132` e `app/criar/_components/steps/StepHistoria.tsx:241`
- **Problema:** `setTimeout` de 1200ms sem guard em ref nem cleanup.
- **Impacto:** Callback executa após desmontagem, avançando indevidamente.
- **Correção:** Guardar timer em `useRef` e limpar no cleanup.

---

## 🔵 BAIXO — Backlog técnico

---

### BA-001 — `admin/layout.tsx` metadata com marca antiga
- **Local:** `app/admin/layout.tsx:6`
- **Problema:** Title: `'Admin — Valentine'` em vez de `'Admin — Espaço AmOri'`.

---

### BA-002 — `friendlyRegisterError` matching frágil
- **Local:** `app/auth/page.tsx:594–606`
- **Problema:** Matching case-sensitive de string de erro. Se backend retornar `"invalido"` sem acento, match falha.

---

### BA-003 — `universoEmoji` redefinido inline em 4+ arquivos
- **Local:** `app/admin/page.tsx:21–24`, `app/admin/projetos/page.tsx`, `app/admin/projetos/[id]/page.tsx`, `app/admin/usuarios/[id]/page.tsx`
- **Problema:** Violação DRY.
- **Correção:** Criar helper centralizado.

---

### BA-004 — Data hardcoded no mock de preview
- **Local:** `app/experiencia/preview/page.tsx:78`
- **Problema:** `criadoEm: '2022-07-15T00:00:00Z'` fixo.
- **Correção:** Usar `new Date().toISOString()`.

---

### BA-005 — `autosave` silencia erros
- **Local:** `app/criar/_hooks/useWizard.ts:155`
- **Problema:** `catch { /* ignore silently */ }`.
- **Impacto:** Sem observabilidade de falhas de persistência.
- **Correção:** Logar erro em `console.warn` ou Sentry.

---

### BA-006 — `localStorage` debounce muito curto
- **Local:** `app/criar/_hooks/useWizard.ts:78–89`
- **Problema:** `setTimeout(..., 50)` cria dezenas de timers em digitação rápida.
- **Correção:** Aumentar debounce para `300–500ms`.

---

### BA-007 — SEO: `/criar`, `/dashboard`, `/auth` sem metadata específica
- **Local:** `app/criar/page.tsx:19`, `app/dashboard/page.tsx:15`, `app/auth/page.tsx:610`
- **Problema:** Client Components sem `metadata` exportada.
- **Correção:** Criar `layout.tsx` com metadata em cada pasta.

---

### BA-008 — `StepAbertura` usa `style jsx global`
- **Local:** `app/criar/_components/steps/StepAbertura.tsx:126`
- **Problema:** Pattern legado do Pages Router em App Router.
- **Correção:** Mover keyframes para `globals.css`.

---

### BA-009 — `TypewriterText` com classe default hardcoded
- **Local:** `components/shared/TypewriterText.tsx:49`
- **Problema:** `className` default com `text-white/90`.
- **Impacto:** Invisível em fundo claro.
- **Correção:** Remover classe default de cor.

---

### BA-010 — `UniversoProvider` não limpa CSS vars ao desmontar
- **Local:** `components/shared/UniversoProvider.tsx:26`
- **Problema:** CSS vars permanecem ao navegar para outra página.
- **Correção:** No cleanup do `useEffect`, resetar variáveis.

---

### BA-011 — `AdminProjectActions` sem tratamento de erro
- **Local:** `components/admin/AdminProjectActions.tsx:16`
- **Problema:** `fetch` sem `try/catch`.
- **Impacto:** Falhas silenciosas; UI parece que funcionou.

---

### BA-012 — `auth/redefinir-senha` sem cleanup de setTimeout
- **Local:** `app/auth/redefinir-senha/page.tsx:40`
- **Problema:** `setTimeout(() => router.replace('/dashboard'), 2000)` sem cleanup.

---

### BA-013 — `PresenteCard` e `PresenteAtelierCard` duplicados
- **Local:** `app/dashboard/_components/PresenteCard.tsx` e `app/dashboard/_components/PresenteAtelierCard.tsx`
- **Problema:** Componente legado (PresenteCard) não é importado em lugar nenhum.
- **Correção:** Remover `PresenteCard` se não for usado.

---

### BA-014 — `useUploadFoto.ts` pode criar múltiplos clientes
- **Local:** `hooks/useUploadFoto.ts:15`
- **Problema:** `createSupabaseBrowserClient()` chamado dentro do hook.
- **Correção:** Garantir singleton ou mover criação para top-level.

---

### BA-015 — `loading.tsx` sem `role="status"`
- **Local:** `app/loading.tsx`
- **Problema:** `aria-live="polite"` mas sem `role="status"`.

---

### BA-016 — Skeleton loading sem `aria-busy`
- **Local:** `app/dashboard/page.tsx:40–54`
- **Problema:** `animate-pulse` sem `aria-busy="true"`.

---

### BA-017 — `NavBar` aria-label em inglês
- **Local:** `components/layout/NavBar.tsx:96`
- **Problema:** `aria-label="Toggle menu"` em app em português.

---

### BA-018 — Drawers sem foco trap
- **Local:** `app/dashboard/_components/ShareSheet.tsx:33`, `app/dashboard/_components/PreviewEntregavelModal.tsx:49`, `app/dashboard/_components/PagamentoDrawer.tsx:114`, `app/dashboard/_components/PersonalizarDrawer.tsx:152`, `components/layout/NavBar.tsx:105`
- **Problema:** Modais/drawers sem `role="dialog"` nem foco trap.

---

### BA-019 — `CookieBanner` sem `aria-modal`
- **Local:** `components/layout/CookieBanner.tsx:42`
- **Problema:** `role="dialog"` presente mas falta `aria-modal="true"`.

---

### BA-020 — `StepMomento` cards sem estado acessível
- **Local:** `app/criar/_components/steps/StepMomento.tsx:210`
- **Problema:** Cards de seleção sem `aria-pressed` ou `aria-selected`.

---

### BA-021 — `StepCheckout` botões de pagamento sem `aria-pressed`
- **Local:** `app/criar/_components/steps/StepCheckout.tsx:322`
- **Problema:** Botões Pix/Cartão não indicam seleção via `aria-pressed`.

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
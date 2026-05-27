# Auditoria do Projeto — valentine-nextjs

> Data: 2026-05-26
> Escopo: análise estática de todo o código-fonte
> Arquivos auditados: ~140 arquivos .ts/.tsx

---

## Resumo executivo

| Categoria | Itens encontrados | Ação imediata necessária |
|---|---|---|
| Arquivos inativos | 10 | Deletar 9 / Avaliar 1 |
| Duplicatas | 2 exceções documentadas | Nenhuma — separação correta |
| Stubs em produção | 3 | Implementar 2 / Proteger 1 |
| Código legado / migração | 5 | Corrigir 4 env vars desalinhadas |
| Lacunas de contrato | 3 | Documentar 1 / Corrigir 2 |
| Testes ausentes | 12+ | Criar specs para 10+ módulos |

---

## Categoria 1 — Arquivos Inativos

### `app/dashboard/_components/DashboardHeader.tsx`
- **Status:** Inativo — zero imports encontrados em todo o projeto
- **Último commit:** 2026-05-26 — `refactor(dashboard): move dashboard components to feature folder`
- **Conteúdo relevante:** Cabeçalho com nome e avatar do usuário
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** `page.tsx` do dashboard implementa seu próprio header inline. O componente foi movido para a feature folder mas nunca wired. Não há TODO nem ticket indicando uso futuro.

---

### `app/dashboard/_components/PresenteCard.tsx`
- **Status:** Inativo — zero imports externos encontrados
- **Último commit:** 2026-05-26 — `refactor(dashboard): move dashboard components to feature folder`
- **Conteúdo relevante:** Card completo de presente com ShareSheet, PersonalizarDrawer, timeline stepper e lógica de ações
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** Predecessor direto do `PresenteAtelierCard.tsx`, que possui a mesma interface `PresenteCardData` com campos adicionais (`dataEntrega`, `marcaZeroData`, `PagamentoDrawer`). Toda a lógica foi absorvida pelo Ateliê. Manter gera ambiguidade de qual é o canônico.

---

### `app/dashboard/_components/StatCard.tsx`
- **Status:** Inativo — zero imports externos
- **Último commit:** 2026-05-26 — `refactor(dashboard): move dashboard components to feature folder`
- **Conteúdo relevante:** Card de métrica (views, cliques)
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** `app/admin/page.tsx` define um `StatCard` local próprio (interface `Kpi` diferente). O componente do dashboard nunca foi importado. Quando analytics for implementada, criar novo StatCard com a interface correta.

---

### `app/dashboard/_components/EmptyState.tsx`
- **Status:** Inativo — zero imports encontrados
- **Último commit:** 2026-05-26 — `refactor(dashboard): move dashboard components to feature folder`
- **Conteúdo relevante:** Estado vazio genérico
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** `page.tsx` usa `JornadaCard` como estado vazio quando `presentes.length === 0`. `EmptyState` nunca foi chamado. Se necessário no futuro, recriar a partir do zero.

---

### `app/dashboard/_components/PreviewEntregavelModal.tsx`
- **Status:** Inativo — zero imports encontrados
- **Último commit:** 2026-05-26 — `refactor(dashboard): move dashboard components to feature folder`
- **Conteúdo relevante:** Modal de preview do link entregável
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** Não é importado por `PresenteAtelierCard` nem por `page.tsx`. Sem TODO ou ticket indicando integração futura.

---

### `app/dashboard/_hooks/usePresenteEdit.ts`
- **Status:** Inativo — zero imports em qualquer arquivo do projeto
- **Último commit:** 2026-05-26 — `refactor(dashboard): move dashboard components to feature folder`
- **Conteúdo relevante:** Estado de edição de presente já publicado (dados do wizardData)
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** `PersonalizarDrawer` não usa este hook — faz fetch direto via `apiFetch`. Hook foi criado mas nunca conectado.

---

### `hooks/useUpload.ts`
- **Status:** Inativo — zero imports em qualquer arquivo do projeto
- **Último commit:** não determinado (não movido no refactoring recente)
- **Conteúdo relevante:** Hook genérico de upload com `fetch` para `/api/upload`
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** `StepConstrucaoFotos` não usa este hook — implementa upload diretamente com `useRef` e `fetch`. Sem consumidor ativo.

---

### `hooks/useUploadFoto.ts`
- **Status:** Inativo — zero imports em qualquer arquivo do projeto
- **Último commit:** não determinado
- **Conteúdo relevante:** Hook de upload de foto com validação e barra de progresso, específico para `presenteId`
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** `StepConstrucaoFotos` define sua própria interface local `FotoItem` e faz upload inline. Hook existe mas nunca foi wired ao step.

---

### `lib/slug.ts`
- **Status:** Inativo — zero imports em qualquer arquivo do projeto
- **Último commit:** não determinado
- **Conteúdo relevante:** `generateSlug(senderName, recipientName): string` — gera hash de 12 chars a partir de nomes
- **Recomendação:** 🗑️ DELETAR
- **Justificativa:** Nenhum arquivo importa `generateSlug`. A geração de `link_hash` provavelmente ocorre no banco via trigger ou no repository. Confirmar antes de deletar — se o repository usa alguma forma alternativa de slug, este arquivo pode ser substituído, não removido.

---

### `lib/brand.ts`
- **Status:** Parcialmente inativo — zero imports TypeScript; referenciado apenas em comentários de CSS
- **Último commit:** não determinado
- **Conteúdo relevante:** Tokens de marca (cores, fontes, sombras, informações da marca)
- **Recomendação:** ⏸️ MANTER com justificativa
- **Justificativa:** O arquivo serve como documentação viva dos brand tokens. `app/globals.css` cita explicitamente `brand.ts` como origem dos valores CSS. Recomenda-se importar os tokens diretamente no `tailwind.config.ts` para sincronização real — enquanto isso não acontece, manter como referência canonical.

---

## Categoria 2 — Duplicatas Funcionais

### 2a — Hooks duplicados
**Veredicto: nenhuma duplicata.** O refactoring de feature folders foi executado corretamente:
- `useWizard` existe apenas em `app/criar/_hooks/useWizard.ts` ✅
- `usePresentes` existe apenas em `app/dashboard/_hooks/usePresentes.ts` ✅
- `usePresenteEdit` existe apenas em `app/dashboard/_hooks/usePresenteEdit.ts` ✅ (inativo — ver Cat. 1)
- `useProfile` existe apenas em `hooks/useProfile.ts` global ✅ (correto — usado por `AccountSettings` e `StepHistória`)

---

### 2b — Supabase fora de `lib/supabase/`
Dois arquivos chamam `createClient` diretamente:

**`middleware.ts`** — chama `createServerClient` diretamente. Aceitável: middleware Next.js tem requisitos específicos de cookies que exigem injeção manual, diferente da lógica da lib.

**`scripts/pagbank-setup.ts`** — chama `createClient` diretamente. Aceitável: script de setup standalone que não roda no processo Next.js.

**Veredicto:** Nenhuma duplicata problemática. As exceções são justificadas.

---

### 2c — PresenteCard vs PresenteAtelierCard
Ambos definem a interface `PresenteCardData` com campos quase idênticos. `PresenteCard` é a versão anterior — sem `PagamentoDrawer`, sem `dataEntrega`, sem `marcaZeroData`. `PresenteAtelierCard` é o canônico ativo.

**Veredicto:** `PresenteCard` é predecessor inativo — ver recomendação de deleção em Cat. 1.

---

### 2d — Rate limit: in-memory vs Redis
Clara separação de responsabilidade:
- `lib/infra/rateLimit.ts` (sliding window in-memory) → usado por 10 rotas de baixo risco (analytics, dashboard, acceptance, perfil, etc.)
- `lib/infra/rateLimitRedis.ts` (Upstash Redis com fallback in-memory) → usado por 10 rotas sensíveis (login, register, unlock, checkout, upload, proposta)

Nenhuma rota importa os dois. **Veredicto: não são duplicatas — são camadas complementares.**

---

### 2e — error.tsx vs global-error.tsx
Implementações intencionalmente diferentes:
- `app/error.tsx` — captura erros dentro do root layout; usa CSS classes, Link, exibe `error.digest`
- `app/global-error.tsx` — captura falhas antes do layout renderizar; usa inline styles, zero dependências, inclui `<html>`/`<body>` próprios

**Veredicto: não são duplicatas — servem casos de falha distintos.**

---

## Categoria 3 — Stubs e Mocks em Produção

### `app/p/[slug]/_components/TelaDesbloqueioPage.tsx`
- **O que retorna:** `null` — tela completamente em branco
- **Protegido por dev flag?** ❌ Não — está em produção hoje
- **TODO presente?** Sim: `// TODO: implementar tela de desbloqueio`
- **Risco:** Todo destinatário que abre o link `/p/[slug]` vê uma tela completamente em branco. A API de unlock já funciona e retorna dados — apenas o componente visual está ausente.
- **Recomendação:** 🔴 IMPLEMENTAR — maior prioridade do produto

---

### `app/p/[slug]/_components/templateRouter.tsx`
- **O que retorna:** `null` — sem renderização
- **Protegido por dev flag?** ❌ Não — está em produção hoje
- **TODO presente?** Sim: `// TODO: implementar roteamento de templates por universo`
- **Risco:** Mesmo após implementar `TelaDesbloqueioPage`, o unlock não renderizará nada pois o router está em stub. `PresenteContext` e `TemplateCallbacks` já estão definidos — falta apenas o switch por universo.
- **Recomendação:** 🔴 IMPLEMENTAR — implementar junto com TelaDesbloqueioPage

---

### `app/experiencia/preview/page.tsx` + `lib/presente/mock.ts`
- **O que faz:** Renderiza a experiência completa com dados fictícios de "Ana → Bruno", usando `mockExperiencia`
- **Protegido por dev flag?** ❌ Não — rota acessível em produção via `/experiencia/preview` por qualquer usuário
- **Protegido por auth?** ❌ Não — nenhum `requireUser` ou `requireAdmin`
- **Risco:** Qualquer pessoa em produção pode acessar `/experiencia/preview` e ver o preview interno. Baixo risco de segurança (dados são fictícios), mas expõe UI interna e pode confundir usuários.
- **Recomendação:** 🟠 Proteger com `requireAdmin()` ou bloquear com `if (process.env.NODE_ENV !== 'development') notFound()`

---

## Categoria 4 — Código Legado / Migração pela Metade

### 4a — Imports com caminhos antigos
**Veredicto: nenhum.** O refactoring de feature folders foi executado completamente. Nenhum arquivo importa de `components/wizard/`, `components/dashboard/` ou `components/presente/`. Migração limpa. ✅

---

### 4b — Migrações SQL
As 10 migrações (001–010) estão em sequência lógica. Não foi identificada análise profunda de SQL nesta auditoria — recomenda-se revisão manual específica antes de qualquer `supabase db push` em ambiente zerado.

---

### 4c — Variáveis de ambiente não validadas

Quatro variáveis são acessadas via `process.env` diretamente mas **não estão em `lib/env.ts`** (ou estão com nome errado):

**`CRON_SECRET`** — `lib/cronAuth.ts` acessa `process.env.CRON_SECRET` diretamente com lógica condicional por `NODE_ENV`. Não está em `env.ts`. Se ausente em produção, a rota retorna 401 silenciosamente — sem erro fatal no boot.

**`ANTHROPIC_API_KEY`** — usada em 3 rotas (`gerar-conquistas/route.ts`, `gerar-linha-do-tempo/route.ts`, `sugestao-carta/route.ts`) via `process.env.ANTHROPIC_API_KEY`. Não declarada em `env.ts`. Se ausente, as rotas falham silenciosamente em runtime.

**`LANDING_URL`** — usada em `app/page.tsx` para redirect: `process.env.LANDING_URL || 'https://espacoamori.com'`. Não declarada em `env.ts`. Silencioso — fallback hardcoded existe, mas o valor não é validado no boot.

**`ASTRONOMY_APP_ID` / `ASTRONOMY_APP_SECRET` (nome errado)** — `app/api/mapa-estrelas/route.ts` acessa `process.env.ASTRONOMY_APP_ID` e `process.env.ASTRONOMY_APP_SECRET`. Porém `env.ts` valida (e expõe via `env.*`) as chaves `ASTRONOMY_API_APP_ID` e `ASTRONOMY_API_APP_SECRET` (com `_API_`). **O nome diverge** — a rota nunca lerá os valores que `env.ts` validou; usará `undefined` silenciosamente.

**Recomendação:** Adicionar as 4 variáveis a `env.ts` com `.optional()` onde cabível, e corrigir o nome de `ASTRONOMY_APP_ID` → `ASTRONOMY_API_APP_ID` na rota (ou inverso).

---

### 4d — TODOs e condicionais hardcoded

| Arquivo | Linha | Conteúdo |
|---|---|---|
| `app/criar/_components/steps/StepCheckout.tsx` | 81 | `// TODO: integrar PagBank.js para tokenizar o cartão no browser` |
| `app/p/[slug]/_components/templateRouter.tsx` | 5 | `// TODO: implementar roteamento de templates por universo` |
| `app/p/[slug]/_components/TelaDesbloqueioPage.tsx` | 3 | `// TODO: implementar tela de desbloqueio` |

Nenhum `HACK:`, `TEMP:`, `REMOVE ME` ou `apenas sandbox` encontrado além dos acima.

**`lib/env.ts`** registra 4 variáveis EmailJS como "Legado — remover após migração completa":
```
EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY
```
Verificar se a migração para Resend (`RESEND_API_KEY`) foi concluída — se sim, remover os campos EmailJS do schema.

---

## Categoria 5 — Lacunas de Contrato

### 5a — Tipos exportados de `lib/presente/types.ts`

| Tipo | Importado externamente? | Observação |
|---|---|---|
| `PresenteRow` | ✅ `admin/_mockData.ts` | Alias de Row do banco |
| `FotoRow` | ✅ `admin/_mockData.ts` | Alias de Row do banco |
| `PlaylistItemRow` | ✅ `admin/_mockData.ts` | Alias de Row do banco |
| `ExperienciaData` | ✅ `context.tsx`, `experiencia/preview/page.tsx` | Schema normalizado v2 |
| `FlipCardItem` | ✅ `context.tsx` | Importado e usado como tipo de array |
| `FotoItem` | ⚠️ Não importado — `StepConstrucaoFotos` define `FotoItem` local próprio | Duplicata de nome, interface diferente |
| `PlaylistItem` | ⚠️ Não importado diretamente por consumidores (só referenciado internamente em `ExperienciaData`) | Sem consumidor direto |
| `LinhaTempoItem`, `ConquistaItem` | ⚠️ Idem — apenas internos a `ExperienciaData` | Sem consumidor direto |

**Risco principal:** `StepConstrucaoFotos` define `interface FotoItem { id: string; url: string }` localmente — nome idêntico ao tipo de `lib/presente/types.ts` mas com campos completamente diferentes. Quando os templates começarem a consumir `PresenteContext.galeria.fotos`, a diferença de interface pode gerar confusão. Recomenda-se renomear o tipo local para `FotoUploadItem` ou similar.

---

### 5b — Schemas Zod definidos mas sem uso

**`presentePatchSchema`** (em `lib/validations.ts`) — exportado mas **nunca usado em nenhuma rota de API**. A rota `presentes/[id]/route.ts` define seu próprio `PatchSchema` local com `z.object()`. Existe duplicação de schema que pode divergir silenciosamente.

**Recomendação:** Ou remover `presentePatchSchema` de `validations.ts`, ou substituir o schema local da rota pelo exportado e manter um único ponto de verdade.

Schemas que estão em uso ativo:
- `presenteCreateSchema` → `presentes/route.ts` ✅
- `profilePatchSchema` → `auth/profile/route.ts` ✅
- `AcceptanceSchema` (projectSchema) → `acceptance/route.ts` ✅
- `AnalyticsEventSchema` (projectSchema) → `analytics/route.ts` ✅

---

### 5c — `TemplateCallbacks` sem consumidor real
O tipo `TemplateCallbacks` é exportado por `app/p/[slug]/_components/templates/context.tsx` e importado apenas por `templateRouter.tsx` (stub). Nenhum template real o consome ainda. **Isso é esperado** — o contrato está correto, aguardando implementação dos 14 templates. Documentado aqui para visibilidade.

---

### 5d — `ConfigUniverso` (lib/universos/index.ts)
Todos os 12 universos (`viagem`, `historias`, `gamer`, `musica`, `evolucao`, `futebol`, `pet`, `astros`, `anime`, `motores`, `agro`, `fe`) foram verificados. Todos os campos obrigatórios do tipo `ConfigUniverso` estão preenchidos:
- `paleta` ✅ (6 campos: background, textoPrincipal, textoSecundario, cards, botoes, particulas)
- `microcopys` ✅ (7 campos: contador, galeria, playlist, linhaDoTempo, flipCards, modoDestino, conquistas)
- `ori` ✅ (4 campos: aura, capa, segura, bau[])
- `frases` ✅ (4 campos: abertura, carta, jogo, telaFinal)
- `jogo` ✅ (4 campos: personagem, cenario[], coletaveis[], obstaculos[])

**Veredicto: nenhuma lacuna nos universos. ✅**

---

## Categoria 6 — Testes Ausentes ou Desatualizados

### 6a — Cobertura de testes unitários

**Cobertos** (`__tests__/lib/`):
- `astrologia.test.ts` → `lib/universos/astrologia.ts` ✅
- `imageUtils.test.ts` → `lib/infra/imageUtils.ts` ✅
- `presenteConfig.test.ts` → `lib/presente/presenteConfig.ts` ✅

**Sem cobertura de teste** (lógica de negócio relevante):

| Arquivo | Por que testar |
|---|---|
| `lib/presente/presenteRepository.ts` | CRUD crítico de presentes — queries, filtros, updates |
| `lib/presente/wizardData.ts` | Tipos e lógica de dados do wizard |
| `lib/presente/modoDestino.ts` | Lógica de compatibilidade astrológica |
| `lib/presente/contador.ts` | Cálculo de texto de tempo juntos |
| `lib/presente/getPresente.ts` | Lógica de cache por tag |
| `lib/pagamento/pagbank.ts` | Integração de pagamento — alto risco de regressão |
| `lib/infra/rateLimit.ts` | Sliding window — lógica crítica de segurança |
| `lib/infra/rateLimitRedis.ts` | Fallback in-memory + Redis |
| `lib/infra/dateCalculations.ts` | Cálculos de data usados em múltiplos lugares |
| `lib/errors.ts` | Factory de erros — garante que status codes estão corretos |
| `lib/slug.ts` | Geração de hash (se mantido) |
| `lib/safeRedirect.ts` | Segurança crítica — bloqueia open redirect |

---

### 6b — E2E `tests/e2e/create.spec.ts` desatualizado

O spec foi escrito para um fluxo anterior e contém ao menos 3 discrepâncias com o código atual:

**1. Rota errada:**
```ts
await page.goto('/create')  // linha 24
```
A rota correta é `/criar`. O teste falha antes de começar.

**2. Número de etapas:**
O describe diz `"fluxo completo de 6 etapas"` mas o wizard tem 8 steps (0–7).

**3. Campos do step 1 incorretos:**
```ts
await page.fill('input[placeholder*="seu nome"], input[name="senderName"]', 'Romeo')
await page.fill('input[placeholder*="destinatário"], input[name="recipientName"]', 'Juliet')
```
Esses campos (`senderName`/`recipientName`) pertencem a `StepHistória` (step 2). Step 0 é a tela de boas-vindas (sem formulário). Step 1 é `StepMomento` (tipo de relacionamento). O spec preenche campos que não existem no step que está sendo testado.

**Linhas a corrigir:**
- Linha 24: `/create` → `/criar`
- Linha 6 (comentário): `6 etapas` → `8 steps (0–7)`
- Linhas 33-36: remover fill de `senderName`/`recipientName` do "Step 1" — esses campos são do step 2
- Reescrever `fluxo mínimo completo` para refletir step 0 (botão "Começar"), step 1 (selecionar momento), step 2 (preencher nomes/datas)

---

### 6c — Fixture de auth `tests/fixtures/auth.fixture.ts`
A fixture usa `page.request.post('/api/auth/login')` — via HTTP, não instancia `createClient` diretamente. **Segue o padrão correto.** ✅

Porém: as variáveis `PLAYWRIGHT_TEST_EMAIL` e `PLAYWRIGHT_TEST_PASSWORD` são acessadas via `process.env` sem validação Zod. Não é um problema em testes (onde env.ts não roda), mas documentado para consistência.

---

## Ações recomendadas por prioridade

### 🔴 Fazer antes do próximo merge para produção

1. **Implementar `TelaDesbloqueioPage.tsx`** — destinatários veem tela branca hoje. API de unlock já retorna dados completos.
2. **Implementar `templateRouter.tsx`** — mesmo após unlock, sem router nada é renderizado.
3. **Corrigir `ASTRONOMY_APP_ID` → `ASTRONOMY_API_APP_ID`** em `mapa-estrelas/route.ts` — a rota lê `undefined` silenciosamente; o mapa de estrelas nunca funciona em produção por nome errado de env var.
4. **Proteger `/experiencia/preview`** com `requireAdmin()` ou `notFound()` em produção — rota de dev acessível publicamente.

---

### 🟠 Fazer antes do lançamento

5. **Adicionar ao `env.ts`**: `CRON_SECRET`, `ANTHROPIC_API_KEY`, `LANDING_URL` — evitar falhas silenciosas em produção por variáveis ausentes.
6. **Corrigir `create.spec.ts`**: rota `/criar`, campos corretos por step, número de etapas atualizado.
7. **Resolver `presentePatchSchema` vs schema local** — unificar em um ponto de verdade para evitar divergência silenciosa de validação.
8. **Renomear `FotoItem` local em `StepConstrucaoFotos`** → `FotoUploadItem` para evitar colisão de nome com o tipo de `lib/presente/types.ts`.
9. **Verificar migração EmailJS → Resend** — se concluída, remover as 4 variáveis EmailJS do `env.ts`.

---

### 🔵 Backlog técnico

10. **Deletar arquivos inativos** (9 arquivos): `DashboardHeader`, `PresenteCard`, `StatCard`, `EmptyState`, `PreviewEntregavelModal`, `usePresenteEdit`, `useUpload`, `useUploadFoto`, `lib/slug.ts`.
11. **Criar testes unitários** para os 12 módulos sem cobertura listados em 6a — prioridade: `safeRedirect`, `rateLimit`, `pagbank`, `presenteRepository`.
12. **Integrar `lib/brand.ts` ao `tailwind.config.ts`** — tornar os brand tokens fonte de verdade real no CSS, não apenas documentação comentada.
13. **Documentar `TemplateCallbacks`** no README de `/p/[slug]` como contrato a ser implementado pelos 14 templates.

# Auditoria — Redesign `/admin/usuarios` (Partes 1–5)

**Data:** 2026-05-29  
**Commit base:** `63a1714` (deploy Parte 5)  
**Autor:** Claude Code  
**Escopo:** Painel Admin → Gestão de Usuários (listagem, filtros, ações, detalhes, exportação, auditoria)

---

## 1. Resumo das Mudanças

### 1.1 Novos arquivos criados

| Arquivo | Propósito |
|---------|-----------|
| `app/admin/usuarios/page.tsx` | Server Component principal. Busca profiles, enriquece com presentes_count, revenue, plan, is_banned via joins em memória. Aplica filtros pós-query. Renderiza stats + filtros + tabela + paginação. |
| `components/admin/UserTable.tsx` | Client Component. Tabela desktop com headers ordenáveis, avatar, badge de role, link para presentes, revenue, status, dropdown de ações (bloquear/desbloquear/deletar), modal de confirmação. Escape fecha modal. |
| `components/admin/UserMobileCards.tsx` | Cards mobile (substituem a tabela em `<md`). Avatar, nome, email, presentes, revenue, role, seta para detalhes. |
| `components/admin/UserEmptyState.tsx` | Empty state com ícone SearchX e mensagem amigável. |
| `components/admin/UserStatsCards.tsx` | 4 KPIs: total usuários, novos hoje, usuários pagantes, ativos (7d). Calculados com `useMemo` + `Date`. |
| `components/admin/UserFilters.tsx` | Barra de filtros: busca textual, role, status (ativo/inativo), hasGift (sim/não), plan (essencial/universo/amor_eterno/nenhum), dateFrom/dateTo, limite por página, botão Exportar CSV. |
| `components/admin/UserTimeline.tsx` | Timeline visual com dots coloridos para eventos: cadastro, login, criação de presente, pagamento. Ordenado desc. |
| `components/admin/UserNotas.tsx` | Notas administrativas editáveis. PATCH para `/api/admin/users/[id]/notas`. Salva em `metadata.admin_notes`. |
| `app/api/admin/users/route.ts` | GET paginada com busca (email/full_name/telefone), filtros (role, status, hasGift, plan, datas), ordenação. Enriquecimento em memória. |
| `app/api/admin/users/export/route.ts` | Exportação CSV com mesmos filtros da listagem. |
| `app/api/admin/users/[id]/notas/route.ts` | PATCH: atualiza `metadata.admin_notes`. |
| `app/api/admin/users/[id]/block/route.ts` | POST: seta `metadata.is_banned = true`, grava `banned_at`. Impede auto-bloqueio. |
| `app/api/admin/users/[id]/unblock/route.ts` | POST: seta `metadata.is_banned = false`, grava `unbanned_at`. |
| `app/api/admin/users/[id]/impersonate/route.ts` | POST: gera UUID token, salva no metadata do admin (`impersonate_token`, `impersonate_user_id`, `impersonate_expires_at`), válido por 5 min. |
| `app/api/admin/users/[id]/route.ts` | DELETE: cascade manual (pagamentos → presentes → profile). Impede auto-deleção. NÃO deleta `auth.users`. |
| `lib/admin/audit.ts` | `logAdminAction()` → insere em `admin_action_logs`. |
| `app/admin/usuarios/[id]/page.tsx` | Página de detalhe do usuário: cards de info, resumo financeiro, timeline, tabela de presentes, tabela de pagamentos, notas editáveis. |

### 1.2 Arquivos modificados

| Arquivo | Mudança |
|---------|---------|
| `app/admin/projetos/[id]/page.tsx` | Melhoria visual: cards, timeline, badge de status da proposta. **Fix:** botão "Ver presente" só renderiza se `link_hash` existir (evita `/p/null`). |
| `components/admin/AdminNav.tsx` | Adicionado `AdminLogo()` componente com `LOGO_SRC` placeholder configurável. |
| `components/layout/NavBar.tsx` | Oculta navbar do site em rotas `/admin/*` (evita duplicação de navegação no painel). |

### 1.3 Fixes pós-deploy aplicados durante o redesign

| Problema | Fix |
|----------|-----|
| Sort por `revenue` quebrava no Supabase (coluna computada) | `dbSortBy = sortBy === 'revenue' ? 'created_at' : sortBy` no server component; re-ordenação em memória quando `sortBy === 'revenue'`. |
| Link `/p/null` no detalhe do projeto | Condicional `{presente.link_hash && (...)}` antes do botão. |
| `AdminButton` faltando import | Adicionado em `page.tsx`. |
| `metodo` ausente no tipo de pagamento | Removido uso de `p.metodo`; mantido apenas `p.payment_method_id` onde aplicável. |
| Type `ConfirmAction` com discriminated union complexa | Refatorado para interface simples com `type: 'block' \| 'unblock' \| 'delete'`. |

---

## 2. Auditoria de Segurança

### 2.1 Autenticação & Autorização

| Rota | `requireAdmin()` | Validação de auto-ação | Nota |
|------|------------------|------------------------|------|
| `GET /api/admin/users` | ✅ | — | OK |
| `GET /api/admin/users/export` | ✅ | — | OK |
| `PATCH /api/admin/users/[id]/notas` | ✅ | — | OK |
| `POST /api/admin/users/[id]/block` | ✅ | ✅ Impede auto-bloqueio | OK |
| `POST /api/admin/users/[id]/unblock` | ✅ | — | OK |
| `POST /api/admin/users/[id]/impersonate` | ✅ | ✅ Impede auto-impersonação | OK |
| `DELETE /api/admin/users/[id]` | ✅ | ✅ Impede auto-deleção | OK |
| `GET /api/admin/dashboard` | ✅ | — | OK |
| `GET /api/admin/pagamentos/export` | ✅ | — | OK |

**Veredito:** Todas as rotas novas exigem admin. ✅

### 2.2 Injeção SQL / sanitização

- **Busca textual (`q`)**: remove `[(),%*\\]` antes de passar para `.or('email.ilike.%...%')`. Supabase ORM usa queries parametrizadas; o `ilike` é seguro contra SQL injection. ✅
- **Filtros de data**: `dateFrom`/`dateTo` passados diretamente para `.gte()`/`.lte()`. Sem validação de formato ISO — um valor malformado retorna erro do Supabase, não injeção. ⚠️ Baixo risco.

### 2.3 Exposição de dados

- **CSV export de usuários**: inclui `metadata`? Não — a query seleciona apenas colunas explicitamente listadas. ✅
- **Detalhe do usuário**: `metadata` é retornado (necessário para `is_banned`, `admin_notes`). O client component `UserNotas.tsx` lê `admin_notes` de `metadata`. Isso expõe todo o `metadata` JSONB ao frontend admin. ⚠️ Aceitável para painel admin, mas evitar expor a usuários comuns.
- **Impersonate token**: retorna `token` no body da resposta. O admin precisa saber o token para redirecionar, mas ele fica visível no network tab. ⚠️ Token expira em 5 min, mitigação parcial.

### 2.4 Cascade delete

- **DELETE user**: deleta `pagamentos_presentes` → `presentes` → `profiles`. **NÃO deleta** `auth.users` (usuário ainda pode logar se existir no Auth). 🔴 **Gap:** deletar profile sem deletar auth.user cria fantasma logável.
- **Sugestão:** adicionar deleção via `supabaseAdmin().auth.admin.deleteUser(id)` ou documentar que auth.users deve ser limpo manualmente/trigger.

---

## 3. Auditoria Funcional (Bugs, Gaps, Erros)

### 🔴 CRÍTICO — `app/api/admin/users/route.ts` sort por `revenue`

**Linha 46:**
```ts
query = query.order(params.sortBy, { ascending: params.sortOrder === 'asc' })
```

Se a API for chamada diretamente com `sortBy=revenue`, o Supabase retornará erro (`column revenue does not exist`). O fix do server component (`dbSortBy`) **não foi replicado na API route**.

**Fix recomendado:**
```ts
const dbSortBy = params.sortBy === 'revenue' ? 'created_at' : params.sortBy
query = query.order(dbSortBy, { ascending: params.sortOrder === 'asc' })
// depois do enriquecimento:
if (params.sortBy === 'revenue') {
  enriched.sort((a, b) => params.sortOrder === 'asc' ? a.revenue - b.revenue : b.revenue - a.revenue)
}
```

---

### 🟠 ALTO — `app/api/admin/dashboard/route.ts` sem tratamento de erro

**Linhas 15–40:** `Promise.all` com 6 queries. Nenhuma verificação de `.error` nos resultados. Se Supabase falhar, o código acessa `.count` de um objeto de erro, retornando `undefined` ou `NaN`.

**Fix recomendado:**
```ts
const [usersRes, presentesRes, ...] = await Promise.all([...])
if (usersRes.error) throw usersRes.error
if (presentesRes.error) throw presentesRes.error
// ...
```

---

### 🟠 ALTO — `app/api/admin/pagamentos/export/route.ts` sem tratamento de erro

**Linha 42:** `const { data: pagamentos } = await pagQuery` — não verifica `error`. Se falhar, `pagamentos` pode ser `null`, causando erro em `pagamentos.map`.

**Fix recomendado:**
```ts
const { data: pagamentos, error } = await pagQuery
if (error) throw error
```

---

### 🟡 MÉDIO — `lib/admin/audit.ts` erro de tipo TypeScript

**Linha 16:**
```ts
details: details ?? {},
```

`details` é `Record<string, unknown>`, mas Supabase espera `Json`. `tsc --noEmit` reprova:
```
Type 'Record<string, unknown>' is not assignable to type 'Json | undefined'.
```

**Fix recomendado:**
```ts
details: (details ?? {}) as Record<string, unknown>,
// ou tipar a coluna como Json no db-types
```

---

### 🟡 MÉDIO — Build TypeScript quebrado (15 erros pré-existentes)

Erros **não relacionados ao redesign admin**, mas impedem `tsc --noEmit` de passar:

| Módulo faltante | Arquivos afetados |
|-----------------|-------------------|
| `@/lib/presente/presenteConfig` | `__tests__/lib/presenteConfig.test.ts`, `app/api/mercadopago/checkout/route.ts`, `app/api/presentes/[id]/fotos/registrar/route.ts`, `app/api/presentes/[id]/fotos/route.ts`, `app/api/presentes/[id]/resumo/route.ts`, `app/checkout/CheckoutClient.tsx`, `app/criar/_components/steps/StepConstrucaoFotos.tsx`, `app/criar/_components/steps/StepConstrucaoPlaylist.tsx`, `app/criar/_components/steps/StepExpansoes.tsx`, `app/criar/_components/steps/StepPlano.tsx`, `app/dashboard/_components/PagamentoDrawer.tsx`, `lib/repositories/presenteRepository.ts` |
| `@/lib/prompts/carta` | `app/api/sugestao-carta/route.ts` |
| `@/lib/presente/mock` | `app/experiencia/preview/page.tsx` |

**Ação:** Recriar ou restaurar os módulos faltantes (`presenteConfig.ts`, `carta.ts`, `mock.ts`).

---

### 🟢 BAIXO — Flow de impersonate incompleto

`/api/admin/users/[id]/impersonate` gera token e armazena no `metadata` do admin, mas **nenhuma rota consome esse token**. O retorno diz "Redirecione para `/dashboard?impersonate_token=xxx`", mas `/dashboard` não implementa a lógica de validação do token.

**Status:** Feature morta (dead code). Não quebra nada, mas gera confusão.

**Fix recomendado:** Implementar middleware ou page `/dashboard` que:
1. Lê `?impersonate_token`
2. Valida contra `adminProfile.metadata.impersonate_token`
3. Se válido e não expirado, cria sessão como o usuário alvo
4. Limpa o token do metadata após uso

---

### 🟢 BAIXO — CSV export de usuários sem filtro de `plan`

`app/api/admin/users/export/route.ts` aceita `plan` na query string (linha 14) mas **nunca aplica o filtro** na geração do CSV. O filter só existe na API de listagem.

**Fix recomendado:** Adicionar:
```ts
if (plan && plan !== 'none') {
  enriched = enriched.filter((u) => u.plan === plan)
}
```

---

### 🟢 BAIXO — `totalOpens: 0` hardcoded no dashboard

`app/api/admin/dashboard/route.ts` linha 50: `totalOpens: 0` com comentário "analytics_events descartado". Sem alternativa.

**Status:** Não quebra, mas KPI está inútil.

---

### 🟢 BAIXO — Pagamentos export sem validação de datas

`since`/`until` passados direto para `.gte()`/`.lte()` sem validar se são datas ISO válidas.

**Fix recomendado:**
```ts
if (since && isNaN(Date.parse(since))) throw errors.badRequest('Data since inválida')
```

---

### 🟢 BAIXO — Empty state sem mascote Ori

`UserEmptyState.tsx` usa ícone `SearchX` genérico. O plano original mencionava ilustração do mascote Ori.

---

### 🟢 BAIXO — `auth.users` não deletado no DELETE

Mencionado em 2.4. O usuário continua existindo no auth e pode logar sem profile (causando erros).

---

## 4. Auditoria de Performance

### 4.1 N+1 queries

- **Listagem de usuários:** 1 query profiles + 1 query presentes (IN userIds) + 1 query pagamentos (IN presenteIds). **Não é N+1.** ✅
- **Export CSV:** Mesmo padrão. ✅
- **Dashboard:** 6 queries paralelas via `Promise.all`. ✅
- **Detalhe do usuário:** Várias queries sequenciais (profile, presentes, pagamentos, propostas). Aceitável para página de detalhe. ✅

### 4.2 Bundle / lazy loading

- **Server Components:** `page.tsx` é Server Component. Dados são buscados no servidor. ✅
- **Client Components:** `UserTable`, `UserFilters`, `UserNotas` são client. `Suspense` + `TableSkeleton` foram adicionados. ✅
- **`next/dynamic`:** Não implementado. A tabela mobile (`UserMobileCards`) é sempre carregada no bundle. Para 1000+ usuários não importa; para escalabilidade futura, considerar dynamic import da tabela pesada.

---

## 5. Auditoria de UI/UX

| Item | Status |
|------|--------|
| KPI cards com dados reais | ✅ |
| Filtros combinados (texto + role + status + hasGift + plan + data) | ✅ |
| Ordenação por coluna clicável | ✅ |
| Paginação | ✅ |
| Mobile responsive (cards substituem tabela) | ✅ |
| Export CSV | ✅ |
| Ações dropdown (bloquear/desbloquear/deletar) | ✅ |
| Modal de confirmação com variantes | ✅ |
| Timeline visual no detalhe | ✅ |
| Notas administrativas editáveis | ✅ |
| Impersonate (token gerado) | ⚠️ Incompleto — não consumido |
| Empty state amigável | ✅ (mas sem mascote) |
| Loading skeleton | ✅ |
| Admin logo placeholder | ✅ |
| Navbar do site oculta em /admin | ✅ |

---

## 6. Recomendações de Próximos Passos

### Prioridade 1 (Corrigir agora)
1. **Fix sort por revenue na API route** (`app/api/admin/users/route.ts` linha 46)
2. **Adicionar tratamento de erro** em `app/api/admin/dashboard/route.ts` e `app/api/admin/pagamentos/export/route.ts`
3. **Corrigir tipo TypeScript** em `lib/admin/audit.ts`
4. **Restaurar módulos faltantes** (`presenteConfig.ts`, `carta.ts`, `mock.ts`) para desbloquear o build

### Prioridade 2 (Semana)
5. **Completar flow de impersonate** ou remover a API até estar pronta
6. **Adicionar deleção de `auth.users`** no DELETE de usuário (ou documentar trigger)
7. **Adicionar filtro `plan`** no CSV export
8. **Validar datas** (`since`/`until`) no export de pagamentos

### Prioridade 3 (Futuro)
9. **Implementar `next/dynamic`** para `UserTable` (lazy load)
10. **Adicionar mascote Ori** ao empty state
11. **Auto-sync MP** (cron job ou webhook) — user perguntou, ainda pendente
12. **Criar seed de solicitações teste** (user pediu)
13. **Reativar `totalOpens`** com novo event tracking ou remover o KPI

---

## 7. Checklist de Sanity (o que funciona agora)

- [x] `/admin/usuarios` carrega sem erro
- [x] Filtros combinados aplicam corretamente
- [x] Ordenação por `created_at`, `updated_at`, `email`, `full_name` funciona
- [x] Ordenação por `revenue` funciona (no server component)
- [x] Paginação funciona
- [x] Export CSV funciona
- [x] Bloquear usuário funciona
- [x] Desbloquear usuário funciona
- [x] Deletar usuário funciona (com cascade manual)
- [x] Notas administrativas salvam em `metadata`
- [x] Timeline renderiza eventos
- [x] Mobile cards renderizam corretamente
- [x] Skeleton de loading aparece durante fetch
- [x] Navbar do site não aparece em `/admin/*`
- [x] Logo placeholder renderiza no AdminNav
- [x] `/admin/projetos/[id]` não linka para `/p/null`

---

**Auditoria concluída.**  
**Bugs críticos encontrados: 3** (sort revenue na API, missing error handling ×2).  
**Bugs médios: 2** (type audit.ts, build TS quebrado).  
**Gaps baixos: 5** (impersonate, plan CSV, validação datas, totalOpens, auth.users delete).  
**Nenhum blocker de deploy** (os críticos são na API route independente; o server component principal está protegido).

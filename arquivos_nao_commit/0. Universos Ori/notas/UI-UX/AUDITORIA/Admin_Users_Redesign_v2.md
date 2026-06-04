# Auditoria Massiva — Redesign `/admin/usuarios` (Partes 1–5) v2

**Data:** 2026-05-29  
**Commit base:** `63a1714` (deploy Parte 5)  
**Escopo:** Painel Admin → Gestão de Usuários + rotas admin adjacentes  
**Metodologia:** Revisão linha-a-linha de 24 arquivos, verificação de fixes da v1, busca por bugs de integração F/E-B/E, race conditions, vazamento de dados e inconsistências de roteamento.

---

## 0. O que mudou desde a v1 (checklist de fixes anteriores)

| Item v1 | Status no código real | Veredito |
|---------|----------------------|----------|
| Sort `revenue` quebrado na API route | ✅ Fix aplicado: `dbSortBy` + reordenação em memória | Corrigido |
| Dashboard sem tratamento de erro | ✅ `.error` checado em todas as 6 queries | Corrigido |
| Pagamentos export sem tratamento de erro | ✅ `pagError` checado | Corrigido |
| Type `audit.ts` (`Record<string,unknown>` → `Json`) | ✅ Cast `as Json` aplicado | Corrigido |
| Filtro `plan` ausente no CSV export | ✅ Filtro adicionado linhas 102–104 | Corrigido |
| Deleção de `auth.users` no DELETE | ✅ `db.auth.admin.deleteUser(id)` com try/catch | Corrigido |

**Conclusão:** todos os 6 fixes da v1 foram aplicados. A auditoria a seguir foca em **bugs novos e lacunas não detectadas na v1**.

---

## 1. Bugs Críticos (novos — não existiam na v1)

### 🔴 C01 — Rotas duplicadas `/api/admin/usuarios/*` vs `/api/admin/users/*`

**Arquivos:**
- `app/api/admin/usuarios/route.ts` (antiga, simplificada)
- `app/api/admin/usuarios/[id]/route.ts` (antiga, simplificada)
- `app/api/admin/users/route.ts` (nova, completa)
- `app/api/admin/users/[id]/route.ts` (nova, completa)

**Problema:** Next.js mantém **ambas** as rotas ativas. A rota antiga (`usuarios`) continua respondendo a requisições e é menos segura:
- `page` aceita `"abc"` → `Number("abc")` = `NaN` → `Math.max(1, NaN)` = `1`. Não quebra, mas é comportamento não-intencional.
- Busca textual (`q`) **não sanitiza** `[(),%*\\]` nem `_` (wildcard LIKE).
- Não tem validação de role, status, datas.
- Não enriquece com revenue / plan.
- A API antiga não usa `zod` para validação de UUID em `[id]/route.ts`.

**Impacto:** Manutenção duplicada, risco de consumo acidental da API antiga pelo frontend ou scripts, e inconsistência de dados.

**Fix:** Deletar `app/api/admin/usuarios/` e `app/api/admin/usuarios/[id]/` (rotas obsoletas).

---

### 🔴 C02 — Delete de usuário quebrado no frontend (integração F/E → B/E)

**Arquivo:** `components/admin/UserTable.tsx` linha 245  
**Rota backend:** `app/api/admin/users/[id]/route.ts` (DELETE)

```ts
const res = await fetch(`/api/admin/users/${confirm.userId}/${confirm.type}`, {
  method: 'POST',   // ❌
})
```

Quando `confirm.type === 'delete'`, o frontend faz `POST /api/admin/users/{id}/delete`.  
Mas o backend expõe `DELETE /api/admin/users/{id}`.  
**Resultado:** HTTP 405 Method Not Allowed.

**Verificação:** Não existe `app/api/admin/users/[id]/delete/route.ts`. O checklist da v1 afirmava "Deletar usuário funciona" — isso era falso; provavelmente testaram via curl ou rota antiga.

**Fix:**
```ts
const method = confirm.type === 'delete' ? 'DELETE' : 'POST'
const res = await fetch(`/api/admin/users/${confirm.userId}${confirm.type === 'delete' ? '' : '/' + confirm.type}`, {
  method,
})
```

---

### 🔴 C03 — `UserStatsCards` calcula KPIs apenas da página atual

**Arquivo:** `components/admin/UserStatsCards.tsx` linha 18  
**Origem dos dados:** `app/admin/usuarios/page.tsx` linha 173 passa `enrichedUsers` (máximo 25 itens).

**Impacto:**
- "Total de usuários" mostra no máximo 25, mesmo havendo 500 cadastros.
- "Novos hoje", "Ativos (7d)", "Usuários pagantes" e "Receita total" estão truncados à página.
- Um admin que muda de página vê KPIs diferentes — comportamento bizarramente errado.

**Fix:** Buscar estatísticas globais no server component (ou via API dedicada) e passar como props separadas, nunca derivar de `users` paginados.

---

### 🔴 C04 — Paginação incorreta quando filtros pós-query são aplicados

**Arquivos:**
- `app/admin/usuarios/page.tsx` linha 149–150
- `app/api/admin/users/route.ts` linha 139–143

`totalPages` é calculado como `Math.ceil(count / limit)`, onde `count` vem do Supabase **antes** dos filtros pós-query (`status`, `hasGift`, `plan`).

**Cenário:**
- 100 usuários no banco.
- Filtro `plan=universo` encontra 3 usuários.
- `count = 100`, `limit = 25` → `totalPages = 4`.
- O admin vê 3 usuários na página 1 e 3 páginas vazias se clicar "Próxima".

**Fix:** Aplicar todos os filtros possíveis no Supabase (migrar `status`, `hasGift`, `plan` para queries SQL/RLS) ou recalcular `total` após o enriquecimento em memória.

---

### 🔴 C05 — Race condition em JSONB `metadata` (read-modify-write)

**Arquivos afetados:**
- `app/api/admin/users/[id]/block/route.ts` (linha 21–31)
- `app/api/admin/users/[id]/unblock/route.ts` (linha 17–27)
- `app/api/admin/users/[id]/notas/route.ts` (linha 18–24)
- `app/api/admin/users/[id]/impersonate/route.ts` (linha 28–41)

**Padrão comum:**
```ts
const { data: profile } = await db.from('profiles').select('metadata').eq('id', id).single()
const metadata = profile.metadata as Record<string, unknown>
await db.from('profiles').update({ metadata: { ...metadata, campo_novo: valor } }).eq('id', id)
```

**Problema:** Se dois admins editam o mesmo usuário simultaneamente (ex: um bloqueia, outro adiciona nota), o segundo `update` sobrescreve o `metadata` do primeiro, **perdendo a alteração**.

**Impacto:** Notas administrativas podem sumir, bans podem ser revertidos silenciosamente, tokens de impersonate podem ser sobrescritos.

**Fix ideal:** Usar RPC Postgres com `jsonb_set` ou lock pessimista. Fix pragmático:
```ts
// Na query de update, usar .eq('id', id) com uma coluna version ou timestamp
// Ou usar uma stored procedure que faz jsonb_merge
```

**Fix mínimo viável:**
```sql
-- Criar função RPC no Supabase:
create or replace function update_profile_metadata(
  target_id uuid,
  patch jsonb
) returns void as $$
begin
  update profiles
  set metadata = metadata || patch
  where id = target_id;
end;
$$ language plpgsql;
```

---

## 2. Bugs de Severidade Alta

### 🟠 A01 — Rota antiga `/api/admin/usuarios/*` expõe `metadata` completo

**Arquivo:** `app/api/admin/usuarios/[id]/route.ts` linha 29  
Retorna `profile` inteiro (`select('*')`). Isso inclui `metadata` com `admin_notes`, `impersonate_token`, `banned_at`, etc.

**Impacto:** Se qualquer script ou integração consumir a rota antiga, dados sensíveis vazam. Além disso, o frontend da página de detalhe (`app/admin/usuarios/[id]/page.tsx`) serializa `profileRes.data` inteiro para o client component — `metadata` é extraído no server, mas o objeto completo ainda trafega no HTML.

**Fix:** Remover rota antiga (C01) e no server component selecionar colunas explicitamente (`select('id,email,...')`).

---

### 🟠 A02 — Reembolso parcial sem rate limit e sem validação de teto

**Arquivo:** `app/api/admin/pagamentos/[id]/reembolso-parcial/route.ts`

- **Sem rate limit:** a rota irmã `reembolsar` usa `enforceRateLimit`; esta não usa.
- **Sem validação de teto:** `refundAmount = body.valor ?? pagamento.valor`. Não verifica se `refundAmount <= pagamento.valor` nem se é maior que `net_received_amount`.

**Impacto:** Admin pode (intencionalmente ou por erro de digitação) solicitar reembolso maior que o pagamento. O MP pode rejeitar, mas a API interna não protege.

**Fix:**
```ts
if (refundAmount > pagamento.valor) throw errors.badRequest('Valor excede pagamento')
if (refundAmount > pagamento.net_received_amount) throw errors.badRequest('Valor excede recebido líquido')
enforceRateLimit(`admin-refund-${admin.id}`, 10, 60_000)
```

---

### 🟠 A03 — Impersonate incompleto + token exposto + sem rate limit

**Arquivo:** `app/api/admin/users/[id]/impersonate/route.ts`

**Problemas agregados:**
1. **Token exposto no body:** `token` é retornado em JSON. Admin com acesso ao Network tab vê o token. Mitigação parcial (expira em 5 min), mas ainda exposto.
2. **Sem rate limit:** Admin pode gerar infinitos tokens, encher o `metadata` do próprio profile.
3. **Feature morta:** `/dashboard` não valida `?impersonate_token`. O token é gerado mas nunca consumido.
4. **Metadata do admin cresce indefinidamente:** Cada chamada sobrescreve `impersonate_token`, mas se admin chamar para 10 usuários diferentes em sequência, apenas o último fica. Não é bug grave, mas é comportamento não-intencional.

**Fix recomendado:** Remover a rota até implementar o consumo no `/dashboard`, ou pelo menos adicionar `enforceRateLimit` e não retornar o token em JSON (retornar apenas instruções de redirecionamento interno).

---

### 🟠 A04 — Admin pode se desbloquear (unblock sem auto-check)

**Arquivo:** `app/api/admin/users/[id]/unblock/route.ts` linha 11–13

`block` impede auto-bloqueio (`admin.id === id`), mas `unblock` não impede auto-desbloqueio. Se um admin de alguma forma estiver banido (ex: outro admin o bloqueou), ele pode se desbloquear via API direta.

**Fix:** Adicionar `if (admin.id === id) throw errors.badRequest(...)` no `unblock` também.

---

### 🟠 A05 — XSS potencial no CSV de usuários

**Arquivo:** `app/api/admin/users/export/route.ts` linha 120

```ts
const csv = [...].map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
```

**Problema:** Se um usuário tiver `email` ou `full_name` começando com `=`, `+`, `-`, `@`, o Excel/Google Sheets interpreta como fórmula (CSV Injection / Formula Injection). Um usuário malicioso pode cadastrar nome `=cmd|' /C calc'!A0` e ao exportar o admin abrir o CSV no Excel, executando código.

**Fix:** Prefixar células que começam com caracteres de fórmula com espaço ou apóstrofo:
```ts
const safeCell = String(cell).replace(/"/g, '""')
const needsPrefix = /^[=+\-@\t\r]/.test(safeCell)
return `"${needsPrefix ? "'" + safeCell : safeCell}"`
```

---

## 3. Bugs de Severidade Média

### 🟡 M01 — `UserNotas` não mostra erro ao usuário

**Arquivo:** `components/admin/UserNotas.tsx` linha 29–30

```ts
} catch (err) {
  console.error(err)
}
```

Se a API retornar 500, o admin não recebe feedback visual. O botão para de carregar, mas a textarea continua com o texto como se tivesse salvado.

**Fix:** Adicionar estado `saveError` e renderizar `role="alert"` abaixo do textarea.

---

### 🟡 M02 — `UserFilters` sem botão "Limpar filtros"

**Arquivo:** `components/admin/UserFilters.tsx`

O admin que aplica 3 filtros precisa limpar manualmente cada `<input>` e `<select>`. Não há botão de reset. UX ruim para operação frequente.

**Fix:** Adicionar `<AdminButton href="/admin/usuarios" variant="ghost">Limpar</AdminButton>`.

---

### 🟡 M03 — `UserTable` não implementa `trapFocus` no modal

**Arquivo:** `components/admin/AdminConfirmModal.tsx`

O modal captura foco inicial (`confirmRef.current?.focus()`), mas não prende o TAB dentro do modal. Usuário de teclado pode tabular para elementos por trás do overlay.

**Fix:** Usar hook de `trapFocus` ou biblioteca `@reach/dialog` / Radix.

---

### 🟡 M04 — `StatusBadge` baseado em `updated_at` é impreciso

**Arquivo:** `components/admin/UserTable.tsx` linha 94–99

`updated_at` muda em **qualquer** update no profile (incluindo edição de notas por outro admin, ou update de metadata pelo sistema). Um usuário inativo por 60 dias vira "Ativo" se um admin adicionar uma nota no profile dele.

**Fix:** Criar coluna `last_login_at` separada ou usar tabela de eventos de login.

---

### 🟡 M05 — Duplicação de código (`Avatar`)

**Arquivos:** `components/admin/UserTable.tsx` e `components/admin/UserMobileCards.tsx`

Componente `Avatar` idêntico (ou quase) em dois arquivos. Manutenção futura divergente.

**Fix:** Extrair para `components/admin/ui/UserAvatar.tsx`.

---

### 🟡 M06 — `UserTimeline` usa `key={i}` (índice como key)

**Arquivo:** `components/admin/UserTimeline.tsx` linha 83

Eventos são ordenados por data. Se um pagamento for adicionado, todos os índices abaixo mudam, causando re-render desnecessária e potencial perda de estado interno.

**Fix:** Usar `key={\`${e.type}-${e.date}-${i}\`}` ou ID real quando disponível.

---

### 🟡 M07 — `app/admin/usuarios/[id]/page.tsx` não verifica erro em `presentesRes`

**Arquivo:** `app/admin/usuarios/[id]/page.tsx` linha 37–44

```ts
const [profileRes, presentesRes] = await Promise.all([...])
if (!profileRes.data) notFound()
// presentesRes.error nunca é verificado
```

Se a query de presentes falhar (timeout, conexão), `presentesRes.data` pode ser `null`. A página usa `(presentesRes.data ?? [])`, então não quebra, mas **silencia o erro** e mostra "Nenhum presente" em vez de informar falha.

**Fix:**
```ts
if (presentesRes.error) throw presentesRes.error
```

---

### 🟡 M08 — CSV de pagamentos sem BOM

**Arquivo:** `app/api/admin/pagamentos/export/route.ts` linha 83–88

Retorna `text/csv; charset=utf-8` sem BOM (`﻿`). Excel em português pode abrir com encoding errado (latin1) se o usuário fizer "Abrir" ao invés de "Importar".

**Fix:** Prefixar `﻿` no início do CSV.

---

### 🟡 M09 — Pagamentos export: `metodo` pode não existir no DB

**Arquivo:** `app/api/admin/pagamentos/export/route.ts` linha 76

A query seleciona `metodo` (linha 44), mas o schema real pode ter renomeado essa coluna. A v1 mencionou que `metodo` estava ausente no tipo. Se a coluna não existir na tabela, a query do Supabase retornará erro 42703 (`column does not exist`) em runtime.

**Fix:** Verificar se `metodo` existe no schema atual. Se não existe, remover da query e do CSV.

---

## 4. Gaps / Débitos Técnicos

### 🟢 G01 — Impersonate token sem rotina de limpeza

Token armazenado em `metadata` do admin nunca é removido (exceto sobrescrito na próxima chamada). Se o admin nunca mais usar impersonate, o token fica lá indefinidamente.

### 🟢 G02 — `totalOpens: 0` hardcoded

**Arquivo:** `app/api/admin/dashboard/route.ts` linha 57

KPI inútil no dashboard. Remover ou implementar tracking real.

### 🟢 G03 — `UserEmptyState` sem mascote Ori

Conforme v1. Baixo impacto.

### 🟢 G04 — `UserFilters` não persiste `sortBy` / `sortOrder`

O form de filtros envia para a mesma página, mas os selects de `sortBy` e `sortOrder` não existem no formulário. Ao filtrar, a ordenação é resetada para o default (`created_at desc`).

### 🟢 G05 — Sem rate limit em rotas de leitura admin

`GET /api/admin/users`, `GET /api/admin/users/export`, `GET /api/admin/dashboard` não têm `enforceRateLimit`. Admin (ou script malicioso com cookie roubado) pode fazer scraping massivo.

### 🟢 G06 — `UserMobileCards` não tem ações (block/delete)

Mobile só mostra link para detalhe. Admin não pode bloquear/deletar direto do card. Precisa entrar no perfil → ??? (a página de detalhe não tem botões de ação!)

**Corolário:** A página de detalhe (`app/admin/usuarios/[id]/page.tsx`) não tem botões de "Bloquear", "Deletar" ou "Impersonate". Todas as ações administrativas só existem na tabela desktop. Um admin mobile não consegue executar ações.

### 🟢 G07 — `notas` na rota PATCH não chama `logAdminAction`

Todas as outras rotas de mutação (`block`, `unblock`, `delete`, `impersonate`) logam em `admin_action_logs`. `notas` apenas faz `log.info`. Falta audit trail para alteração de notas.

### 🟢 G08 — `UserTable` — ordenação por `presentes_count` é falsa

O `SortHeader` permite ordenar por `presentes_count`, mas a rota/page só aceita `sortBy` em `['created_at', 'updated_at', 'email', 'full_name', 'revenue']`. Clicar em "Presentes" gera um `sortBy=presentes_count` que é rejeitado pelo `z.enum` na API (retorna 400) ou ignorado pelo server component (cai no default `created_at`).

---

## 5. Mapa de Roteamento Admin (estado atual)

| Rota | Status | Segurança | Observação |
|------|--------|-----------|------------|
| `GET /api/admin/users` | ✅ Nova | OK | Fix revenue aplicado |
| `GET /api/admin/users/export` | ✅ Nova | OK | Fix plan aplicado |
| `GET /api/admin/usuarios` | 🔴 **Obsoleta** | ⚠️ RLS bypass | **Remover** |
| `GET /api/admin/usuarios/[id]` | 🔴 **Obsoleta** | ⚠️ Expõe metadata | **Remover** |
| `POST /api/admin/users/[id]/block` | ✅ Nova | OK | Race condition metadata |
| `POST /api/admin/users/[id]/unblock` | ✅ Nova | OK | Falta auto-check |
| `PATCH /api/admin/users/[id]/notas` | ✅ Nova | OK | Race condition, sem audit |
| `POST /api/admin/users/[id]/impersonate` | ✅ Nova | ⚠️ | Dead code, token exposto |
| `DELETE /api/admin/users/[id]` | ✅ Nova | OK | Fix auth.users aplicado |
| `GET /api/admin/dashboard` | ✅ | OK | Erros checados |
| `GET /api/admin/pagamentos/export` | ✅ | OK | Erros checados, datas validadas |

---

## 6. Recomendações de Prioridade

### P0 — Corrigir agora (bugs críticos de integração/UX)
1. **Remover rotas duplicadas** `app/api/admin/usuarios/` (C01)
2. **Fix delete frontend** — ajustar método HTTP e URL (C02)
3. **Fix `UserStatsCards`** — buscar KPIs globais, não da página (C03)
4. **Fix paginação** — recalcular `total` após filtros pós-query ou mover filtros para SQL (C04)
5. **Fix race condition metadata** — usar `jsonb_set` via RPC ou lock pessimista (C05)

### P1 — Semana (segurança + precisão)
6. **Remover rota antiga** e sanitizar exposição de metadata (A01)
7. **Adicionar rate limit e validação de teto** em reembolso parcial (A02)
8. **Remover impersonate** ou implementar consumo completo + rate limit (A03)
9. **Auto-check em unblock** (A04)
10. **Sanitizar CSV contra formula injection** (A05)

### P2 — Sprint (UX + robustez)
11. **Feedback de erro em `UserNotas`** (M01)
12. **Botão limpar filtros** (M02)
13. **Trap focus no modal** (M03)
14. **Separar `last_login_at`** ou ajustar lógica de status (M04)
15. **Extrair `Avatar` reutilizável** (M05)
16. **Keys estáveis no timeline** (M06)
17. **Verificar erro em `presentesRes`** na página de detalhe (M07)
18. **BOM no CSV** (M08)
19. **Verificar coluna `metodo`** no schema (M09)

### P3 — Backlog
20. Implementar ações administrativas na página de detalhe (mobile-friendly) (G06)
21. Adicionar audit trail em `notas` (G07)
22. Remover ou reativar `totalOpens` (G02)
23. Adicionar rate limit em rotas de leitura (G05)
24. Adicionar mascote Ori ao empty state (G03)

---

## 7. Inventário de Arquivos Auditados

| Arquivo | Tipo | Severidade máxima encontrada |
|---------|------|------------------------------|
| `app/admin/usuarios/page.tsx` | Server Page | 🔴 C04 (paginação) |
| `app/admin/usuarios/[id]/page.tsx` | Server Page | 🟠 A01 (metadata exposto) |
| `components/admin/UserTable.tsx` | Client Component | 🔴 C02 (delete quebrado) |
| `components/admin/UserStatsCards.tsx` | Client Component | 🔴 C03 (KPIs truncados) |
| `components/admin/UserFilters.tsx` | Client Component | 🟡 M02 (sem reset) |
| `components/admin/UserMobileCards.tsx` | Client Component | 🟢 G06 (sem ações) |
| `components/admin/UserTimeline.tsx` | Client Component | 🟡 M06 (key=i) |
| `components/admin/UserNotas.tsx` | Client Component | 🟡 M01 (sem erro UI) |
| `components/admin/UserEmptyState.tsx` | Client Component | — OK |
| `components/admin/AdminConfirmModal.tsx` | Client Component | 🟡 M03 (sem trap focus) |
| `app/api/admin/users/route.ts` | API Route | 🔴 C04 (paginação) |
| `app/api/admin/users/export/route.ts` | API Route | 🟠 A05 (CSV XSS) |
| `app/api/admin/users/[id]/route.ts` | API Route | — OK (fixes v1 aplicados) |
| `app/api/admin/users/[id]/block/route.ts` | API Route | 🔴 C05 (race metadata) |
| `app/api/admin/users/[id]/unblock/route.ts` | API Route | 🔴 C05 + 🟠 A04 |
| `app/api/admin/users/[id]/notas/route.ts` | API Route | 🔴 C05 + 🟢 G07 |
| `app/api/admin/users/[id]/impersonate/route.ts` | API Route | 🟠 A03 |
| `app/api/admin/usuarios/route.ts` | API Route | 🔴 C01 (rota duplicada) |
| `app/api/admin/usuarios/[id]/route.ts` | API Route | 🔴 C01 + 🟠 A01 |
| `app/api/admin/dashboard/route.ts` | API Route | — OK |
| `app/api/admin/pagamentos/export/route.ts` | API Route | 🟡 M08 (sem BOM) |
| `app/api/admin/pagamentos/[id]/reembolsar/route.ts` | API Route | — OK |
| `app/api/admin/pagamentos/[id]/reembolso-parcial/route.ts` | API Route | 🟠 A02 |
| `app/api/admin/solicitacoes/route.ts` | API Route | — OK |
| `lib/admin/audit.ts` | Lib | — OK (fix v1 aplicado) |
| `lib/auth/auth.ts` | Lib | — OK |
| `lib/apiHandler.ts` | Lib | — OK |

---

**Auditoria v2 concluída.**  
**Bugs críticos novos: 5** (C01–C05).  
**Bugs altos: 5** (A01–A05).  
**Bugs médios: 9** (M01–M09).  
**Gaps: 8** (G01–G08).  
**Fixes da v1 verificados: 6/6 ✅**  
**Bugs de integração F/E-B/E confirmados: 2** (delete quebrado, KPIs truncados).  

**Status geral:** O backend está significativamente mais robusto após as correções da v1, mas existem **falhas de integração frontend→backend críticas** (delete, paginação, KPIs) e uma **race condition sistêmica no metadata** que afeta 4 rotas de mutação. Recomenda-se P0 imediato.

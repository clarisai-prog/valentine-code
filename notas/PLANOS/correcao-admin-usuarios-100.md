# Plano de Correção — Admin "Usuários" 100%

> Objetivo: fechar 100% das funcionalidades pedidas no prompt de melhoria da tela de Usuários do admin Espaço AmOri, dentro do escopo decidido com a usuária, e corrigir o bug de layout da tela de Pagamentos.
> Data: 2026-05-29 · Branch base: `main`

---

## Decisões de escopo (confirmadas)

| Decisão | Resposta |
|---|---|
| CPF / endereço / origem (IP, user-agent) | **Só o que já existe** — exibir CPF do pagador (`pagamentos_presentes.payer_document`) mascarado; **sem migração**, sem mexer em cadastro/checkout. Endereço/IP fora. |
| Role `support` | **Não** — manter `user`/`admin`. |
| Perfil do usuário | **Manter página `/admin/usuarios/[id]` e enriquecer** (não converter em drawer). |

Itens explicitamente **fora de escopo** por essas decisões: captura de CPF/endereço no signup, IP/user-agent de origem, role `support`, drawer lateral.

---

## Estado atual (já implementado — não mexer, só ajustar)

- ✅ Cards de resumo (`UserStatsCards`), filtros (`UserFilters`), tabela enriquecida (`UserTable`), avatar, paginação, sort, mobile cards, empty state.
- ✅ Página de detalhe `/admin/usuarios/[id]` com timeline, presentes, pagamentos, notas.
- ✅ APIs: `users` (list), `users/[id]` (DELETE), `block`, `unblock`, `impersonate` (generate), `impersonate/consume`, `notas`, `export`.
- ✅ Resend configurado (`lib/email/email.ts`), helpers `logAdminAction`, `updateProfileMetadata`, `requireAdmin`.

---

## Lacunas a fechar (do audit)

1. Cards sem **variação vs. período anterior**.
2. Sem badge **"email verificado"** nem status **"Email Pendente"**.
3. **Último login** usa `updated_at` (proxy) e não `last_sign_in_at` real.
4. Filtros: faltam status **Bloqueado / Email Pendente** e presente **Rascunho**.
5. Dropdown da tabela: faltam **Impersonar, Editar, Resetar senha, Enviar email**.
6. Página de detalhe: falta **CPF mascarado**, verificação de email e login real; ações limitadas.
7. **Bug de layout** da tela de Pagamentos (e potencialmente de todas as tabelas largas).

---

## Fases

### FASE 0 — Bug de layout (quick win, visível ao usuário)
- **0.1** `components/admin/ui/AdminTable.tsx`: trocar `overflow-hidden` → `overflow-x-auto` no wrapper (mantendo `rounded-xl`). Causa raiz do clipping de tabelas largas (Pagamentos = 8 colunas). Afeta TODAS as tabelas admin → revalidar visualmente cada uma.
- **0.2** Confirmar que o deploy novo propagou: os cards "TAXAS MP / LIBERAÇÃO" da screenshot **não existem no código atual** (`AdminFinanceiroResumo` tem só 4 cards) → provável cache/stale deploy. Hard refresh (Cmd+Shift+R) e reconferir.
- **0.3** (opcional) Remover `AdminPageTransition` da página de Pagamentos para consistência com Usuários e eliminar ghosting de transição.
- **Arquivos:** `components/admin/ui/AdminTable.tsx`, `app/admin/pagamentos/page.tsx`
- **Risco:** baixo–médio (mudança global em tabelas). **Esforço:** ~30 min.

### FASE 1 — Helper de metadados de Auth
- **1.1** Novo `lib/admin/authMeta.ts`: `getAuthMeta(userIds: string[]): Promise<Map<string, { lastSignInAt: string | null; emailConfirmedAt: string | null }>>`, via `supabaseAdmin().auth.admin.listUsers()` (paginado, 1000/página) ou `getUserById` em paralelo para a página atual (≤100). Documentar limite de escala.
- **Arquivos:** novo `lib/admin/authMeta.ts`
- **Risco:** baixo. **Esforço:** ~45 min.

### FASE 2 — Tabela e cards enriquecidos (`/admin/usuarios`)
- **2.1** Cards com variação: server calcula contagens do período anterior (ontem p/ "novos hoje"; 7d anteriores p/ ativos) e passa deltas a `UserStatsCards` (ex.: "+2 vs ontem").
- **2.2** Badge **✓ verificado** na coluna Usuário + status **Email Pendente** 🟡 (de `emailConfirmedAt`).
- **2.3** Último login **real** (`lastSignInAt`) em `LastLogin`/`StatusBadge` (fallback p/ `updated_at` se null).
- **2.4** Filtros: `status` ganha **Bloqueado** e **Email Pendente**; `hasGift`/presentes ganha **Rascunho** (criou mas 0 pagos).
- **2.5** Tooltip em Presentes: "X criados / Y pagos / Z rascunhos".
- **Arquivos:** `app/admin/usuarios/page.tsx`, `components/admin/UserStatsCards.tsx`, `UserTable.tsx`, `UserFilters.tsx`, `UserMobileCards.tsx`
- **Risco:** médio (Server Component + serialização — manter props serializáveis, lição do fix de RSC). **Esforço:** ~3–4 h.

### FASE 3 — Novas APIs de ação
- **3.1** `PATCH /api/admin/users/[id]` — editar `full_name`, `telefone`, `role` (zod, `requireAdmin`, `logAdminAction`, rate limit). Guarda: admin não pode rebaixar/alterar o próprio role.
- **3.2** `POST /api/admin/users/[id]/reset-password` — `auth.admin.generateLink({ type: 'recovery' })` + envio via Resend (template novo). Audit.
- **3.3** `POST /api/admin/users/[id]/email` — email custom (assunto + corpo) via `wrap()` do `lib/email/email.ts`. Audit + rate limit.
- **Arquivos:** `app/api/admin/users/[id]/route.ts` (add PATCH), novos `reset-password/route.ts`, `email/route.ts`; `lib/email/email.ts` (add `sendPasswordReset`, `sendAdminCustomEmail`)
- **Risco:** médio (`generateLink` exige redirect URL liberada no Supabase Auth). **Esforço:** ~3 h.

### FASE 4 — Ações na UI (lista + detalhe)
- **4.1** `ActionsDropdown` (tabela): add **Impersonar, Editar, Resetar senha, Enviar email**.
- **4.2** `UserDetalheActions` (página): mesmos botões.
- **4.3** Novo `UserEditModal` (form nome/telefone/role) → PATCH.
- **4.4** Novo `UserEmailModal` (assunto + corpo) → POST email.
- **4.5** Impersonar: confirmação → `POST impersonate` → recebe token → `router.push('/dashboard?impersonate_token=…')`.
- **⚠️ CAVEAT impersonate:** o `consume` atual **apenas reporta** o status do token — **não troca a sessão** para o usuário-alvo. O botão entrega o fluxo generate→redirect, mas "navegar de fato como o usuário" exige lógica extra de sessão (magic link / render server-side com service role). Decidir se entra agora ou fica como follow-up.
- **Arquivos:** `UserTable.tsx`, `UserDetalheActions.tsx`, novos `UserEditModal.tsx`, `UserEmailModal.tsx`
- **Risco:** médio. **Esforço:** ~4 h (sem session-switch real do impersonate).

### FASE 5 — Página de detalhe: CPF + verificação + login
- **5.1** CPF mascarado do pagador: pegar `payer_document` do pagamento mais recente do usuário e exibir `123.***.***-00`.
- **5.2** Mostrar **email verificado** + **último login real** na página (reusar `getAuthMeta`).
- **Arquivos:** `app/admin/usuarios/[id]/page.tsx`
- **Risco:** baixo. **Esforço:** ~1 h.

### FASE 6 — Polish (opcional)
- **6.1** Empty state com mascote Ori (se o asset PNG existir; senão manter ícone `SearchX`).
- **6.2** Busca por CPF (stretch): via `payer_document` → presente → usuário.

---

## Validação (cada fase)
- `npm run typecheck` + `npm run lint` nos arquivos tocados.
- `npm run build` ao final.
- Conferência visual: `/admin/usuarios`, `/admin/usuarios/[id]`, `/admin/pagamentos` (overflow), `/admin/projetos` (regressão tabela).
- Testar ações destrutivas em conta de teste (não nos 2 admins reais).

## Riscos transversais
- **RSC serialization** (lição do fix anterior): nunca passar funções a Client Components; props sempre serializáveis.
- **AdminTable overflow** afeta todas as telas admin → regressão visual.
- **`auth.admin.listUsers`**: custo/escala com muitos usuários (paginação).
- **Impersonate**: troca de sessão real não implementada.
- **`generateLink` recovery**: depende de config de redirect no Supabase.

## Ordem sugerida de execução
`FASE 0` (quick win público) → `FASE 1` → `FASE 2` → `FASE 3` → `FASE 4` → `FASE 5` → `FASE 6`.
Commits por fase, build no final. Estimativa total: ~12–16 h de trabalho efetivo.

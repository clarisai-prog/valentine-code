# Auditoria — rotas duplicadas/sobrepostas em `app/api`

**Data:** 2026-06-02 · **Contexto:** levantado durante a refatoração que organizou `app/api` em route groups por setor (`(pagamento)`, `(presente)`, `(criador)`, `(conta)`, `(sistema)`). **Esta auditoria NÃO remove nada** — apenas mapeia candidatos. Remoção/consolidação é uma 2ª etapa a ser aprovada à parte (muda contrato de URL → exige atualizar chamadores e, quando externo, re-registro).

**Método:** `grep` de cada URL em `app/ lib/ components/` (excluindo as próprias `route.ts`), separando chamadas de API (`/api/...`) de links de navegação de página (`/admin/...`).

---

## A. Candidatos reais de remoção/consolidação (dead/quase-dead)

### A1. `admin/usuarios` (API PT) — **provável morta** 🔴
- `app/api/admin/usuarios/route.ts` [GET, 59L] e `app/api/admin/usuarios/[id]/route.ts` [GET, 38L].
- **Callers de API:** **0**. Todas as ocorrências de `admin/usuarios` no front são **links de navegação** para a *página* `/admin/usuarios` (`AdminNav`, `UserTable`, `UserMobileCards`, `UserFilters`, `UserDetalheActions`), não chamadas à API.
- A página `app/admin/usuarios/page.tsx` é **server component** e lê direto de `supabaseAdmin` — não consome a API.
- **Contraparte viva:** a árvore EN `admin/users` (`route.ts` [GET, 173L] + `[id]` [PATCH,DELETE] + subrotas `block/unblock/email/notas/reset-password/impersonate/export`) é chamada por `components/admin/UserDetalheActions`, `UserEditModal`, `UserEmailModal`, `UserFilters`.
- **Recomendação:** remover `app/api/admin/usuarios` e `app/api/admin/usuarios/[id]` após confirmar (busca por SSR/import direto) que nada server-side os usa. Manter a *página* `/admin/usuarios`.

### A2. `sugestao-carta` (top-level) — **provável morta** 🔴
- `app/api/(criador)/sugestao-carta/route.ts` [POST, 49L]. **Callers: 0**.
- **Contraparte viva:** `app/api/(criador)/wizard/sugestao-carta/route.ts` [POST, 64L] — chamada por `app/criar/_components/steps/StepConstrucaoCartas.tsx` e já pinada em `vercel.json` (`maxDuration: 15`).
- **Recomendação:** remover a top-level `sugestao-carta` (a do wizard é a oficial).

### A3. `gerar-conquistas` — **provável morta** 🔴
- `app/api/(criador)/gerar-conquistas/route.ts` [POST, 98L]. **Referências em qualquer lugar: 0**.
- Contraste: os irmãos `gerar-destino` (chamado em `app/criar/page.tsx:97` + `lib/presente/normalize.ts`) e `gerar-linha-do-tempo` (`app/criar/page.tsx:75`) **são vivos**.
- **Recomendação:** remover após confirmar que o wizard não gera conquistas por outro caminho (ex.: client-side ou helper).

### A4. `projects` (API EN) — **quase morta** 🟡
- `app/api/(presente)/projects/route.ts` [POST,GET] + `projects/[slug]/route.ts` [GET,PATCH,DELETE, 145L]. **Callers: 1** (`app/dashboard/_components/PresenteAtelierCard.tsx:161`).
- **Contraparte viva:** a árvore PT `presentes` (`route.ts` [POST,GET] + `[id]/*`) — **13 callers** (wizard, dashboard, revisar).
- **Recomendação:** verificar paridade de shape entre o que `PresenteAtelierCard` consome de `/api/projects` e o equivalente em `/api/presentes`; migrar esse único caller e então remover `projects` + `projects/[slug]`.

---

## B. Falsos positivos — NÃO são duplicatas (manter ambos)

- **`dashboard` × `admin/dashboard`** — públicos diferentes. `dashboard` [GET, 137L] é o painel do **usuário** (`app/dashboard/_hooks/usePresentes.ts:78`); `admin/dashboard` [GET, 64L] são métricas do **admin**. Manter os dois.
- **`gerar-*` × `wizard/etapa-1-5/*`** — propósitos diferentes: `gerar-destino`/`gerar-linha-do-tempo` [POST] **geram** conteúdo (IA/Ollama); `wizard/etapa-1-5/{linha-do-tempo,proposta,...}` **persistem** a etapa do wizard. Complementares, não duplicados.

---

## C. Observação adicional (fora dos pares, mas notada)

- **`wizard/etapa-1-5/{conquistas,linha-do-tempo,proposta,carta-final,modulos}`** — só `playlist` tem caller `fetch` evidente (`app/criar/page.tsx:163`). Os demais não apareceram no grep de chamadas — pode ser caminho de chamada que não localizei (construção dinâmica, server action) **ou** órfãos. Vale uma checagem de uso dedicada antes de qualquer conclusão. **Não** confundir com os `gerar-*`.
- **Pastas vazias removidas nesta refatoração:** `app/api/loved-songs` e `app/api/auth/link-slug` (sem `route.ts`).

---

## Resumo executivo

| Rota | Status | Linhas | Ação sugerida (2ª etapa) |
|---|---|---|---|
| `admin/usuarios` + `[id]` (API) | morta | 59+38 | remover (manter página `/admin/usuarios`) |
| `sugestao-carta` (top-level) | morta | 49 | remover (usar `wizard/sugestao-carta`) |
| `gerar-conquistas` | morta | 98 | remover (confirmar antes) |
| `projects` + `[slug]` | 1 caller | 57+145 | migrar caller → `presentes`, depois remover |
| `dashboard` / `admin/dashboard` | vivas | — | manter (públicos distintos) |
| `gerar-*` / `wizard/etapa-1-5/*` | vivas | — | manter (gerar ≠ persistir) |

> Total de código potencialmente removível nos candidatos A1–A4: ~390 linhas + 7 subrotas de `admin/usuarios`/`projects`. Nenhuma ação executada aqui.

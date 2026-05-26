# FASE 1 — Fundação v2
## Pré-requisito: URGENTE concluído ✅
## Estimativa: 7–10 dias | Auditoria: Seções B + D + E + F + H

---

## Objetivo

Criar a base técnica que toda a v2 depende: banco de dados, tipos compartilhados, validações centralizadas, autenticação com perfil, e storage seguro. Sem esta fase, nenhuma feature v2 pode ser implementada corretamente.

---

## CHECKLIST DE IMPLEMENTAÇÃO

### 🗄️ BANCO — Migration 009

- [ ] Criar `valentine-nextjs/supabase/migrations/009_wizard_v2.sql`
- [ ] Verificar que é incremental (sem DROP de colunas ou tabelas existentes)
- [ ] Todos os novos campos com DEFAULT para compatibilidade com registros v1
- [ ] **NÃO adicionar CHECK constraints de enum** — validação fica no Zod (Skill seção 3.3)
- [ ] Adicionar em `presentes`:
  - [ ] `schema_version integer NOT NULL DEFAULT 1`
  - [ ] `momento_tipo text`
  - [ ] `data_entrega date`
  - [ ] `apelido_destinatario text`
  - [ ] `signo_criador text`
  - [ ] `signo_destinatario text`
  - [ ] `personalidades text[] DEFAULT '{}'`
  - [ ] `hobbies text[] DEFAULT '{}'`
  - [ ] `status_ativo boolean NOT NULL DEFAULT true`
  - [ ] `expira_em timestamptz`
  - [ ] `codigo_protecao text`
  - [ ] `foto_capa text`
  - [ ] `status_pagamento text NOT NULL DEFAULT 'pendente'`
- [ ] Adicionar em `profiles`:
  - [ ] `telefone text`
  - [ ] `nasc_dia_mes text` (formato MM-DD)
- [ ] Criar tabela `linha_do_tempo` (id, presente_id, titulo, data, icone, created_at)
- [ ] Criar tabela `conquistas` (id, presente_id, titulo, descricao, icone, created_at)
- [ ] Criar tabela `flip_cards` (id, presente_id, frente, verso, ordem, created_at)
- [ ] Adicionar índices:
  - [ ] `idx_presentes_dono_id`
  - [ ] `idx_presentes_schema_version`
  - [ ] `idx_linha_do_tempo_presente_id`
  - [ ] `idx_conquistas_presente_id`
- [ ] Testar migration em ambiente local: `supabase db reset` sem erros

---

### 🔒 STORAGE — RLS em `storage.objects`

- [ ] Criar migration `010_storage_rls.sql` (ou incluir no 009)
- [ ] `ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY`
- [ ] Policy `storage_fotos_insert_dono` — dono faz upload na pasta do próprio presente
- [ ] Policy `storage_fotos_select_dono` — dono lê fotos dos próprios presentes
- [ ] Policy `storage_fotos_delete_dono` — dono deleta fotos dos próprios presentes
- [ ] Policy `storage_fotos_select_destinatario` — anon/auth lê fotos de presentes com `status_ativo = true`
- [ ] Path das fotos: `{presenteId}/{uuid}.webp` (foldername[1] = presenteId)

---

### 📐 TIPOS — `lib/wizardData.ts`

- [ ] Criar `valentine-nextjs/lib/wizardData.ts`
- [ ] Mover interface `WizardData` v2 para esse arquivo (fora do hook)
- [ ] Remover campos v1: `email_destinatario`, `layout_galeria`, `textos_abertos`, `modulos_ativos`, `proposta`, `addon_jogo`, `tipo_presente`
- [ ] Adicionar campos v2: `schema_version`, `momento_tipo`, `data_entrega`, `apelido_destinatario`, `signo_criador`, `signo_destinatario`, `personalidades`, `hobbies`, `extras` (jornada, ceu_estelar, momento_final)
- [ ] Exportar `DEFAULT_WIZARD` com todos os campos v2 com defaults seguros
- [ ] Exportar `migrarWizardDataV1paraV2(data: unknown): WizardData`

---

### 🪝 HOOK — `hooks/useWizard.ts` reescrito

- [ ] Importar `WizardData`, `DEFAULT_WIZARD`, `migrarWizardDataV1paraV2` de `lib/wizardData.ts`
- [ ] `TOTAL_STEPS = 10`
- [ ] `DraftEnvelope` com `schemaVersion: 2` e `savedAt: number`
- [ ] `loadDraft()`:
  - [ ] Descartar se `schemaVersion !== 2`
  - [ ] Descartar se expirado (TTL 30 dias)
  - [ ] `deepMerge(DEFAULT_WIZARD, saved.data)` em vez de spread raso
- [ ] `saveDraft()` com envelope `{ schemaVersion: 2, savedAt: Date.now(), data }`
- [ ] Draft key: `'amori:rascunho'` (manter)
- [ ] Exportar `useWizard` com `{ data, update, next, prev, goTo, step, totalSteps, reset }`

---

### ✅ VALIDAÇÕES — `lib/validations.ts`

- [ ] Criar `valentine-nextjs/lib/validations.ts`
- [ ] Exportar: `zDiaMes`, `zDataISO`, `zTelefone`, `zNome`, `zUniversoId`, `zMomentoTipo`
- [ ] Exportar `presenteCreateSchema` com todos os campos v2
- [ ] Exportar `profilePatchSchema`
- [ ] Exportar tipos `PresenteCreateInput`, `ProfilePatchInput`
- [ ] Substituir schemas duplicados nas rotas existentes por imports daqui

---

### 💳 PAGBANK — `lib/pagbankClient.ts`

- [ ] Criar `valentine-nextjs/lib/pagbankClient.ts`
- [ ] `pagbankFetch<T>(path, options, schema: ZodType<T>)` — valida response com Zod
- [ ] URL base via `process.env.PAGBANK_ENV === 'production'` → **não** via `NODE_ENV`
- [ ] `pagBankChargeSchema` com Zod
- [ ] `pagBankOrderSchema` com Zod
- [ ] Exportar `criarOrdem(payload)` usando os schemas
- [ ] Atualizar `.env.example` com `PAGBANK_ENV=sandbox`
- [ ] Deprecar / remover `lib/pagbank.ts` após migração

---

### 👤 AUTENTICAÇÃO — `/api/auth/profile`

- [ ] Criar `valentine-nextjs/app/api/auth/profile/route.ts`
- [ ] `GET /api/auth/profile` — retorna `{ fullName, nascDiaMes, telefone, email }`
- [ ] `PATCH /api/auth/profile` — valida com `profilePatchSchema`, rate limit 10 req/min
- [ ] Atualizar `app/api/auth/register/route.ts`:
  - [ ] Adicionar `full_name` ao `RegisterSchema`
  - [ ] Adicionar `telefone` ao `RegisterSchema` (com validação `zTelefone`)
  - [ ] Sanitizar telefone: `.replace(/\D/g, '')` antes de salvar
  - [ ] Salvar `full_name` e `telefone` em `profiles` no cadastro

---

### 🖼️ STORAGE — `fotoUrl()` helper

- [ ] Criar `valentine-nextjs/lib/fotoUrl.ts` (ou adicionar em `lib/imageUtils.ts`)
- [ ] `fotoUrl(url, width, quality = 80)` — converte `/object/public/` para `/render/image/public/`
- [ ] Aplicar nos componentes que exibem fotos do Supabase Storage
- [ ] Tamanhos padrão: thumbnail=400, destaque=800, fullscreen=1080

---

### 🎨 UX — Tela de redefinir senha

- [ ] Abrir `app/auth/redefinir-senha/page.tsx`
- [ ] Substituir `className="glass rounded-2xl"` por `wizard-theme`
- [ ] Remover `text-white` e `text-white/50`
- [ ] Aplicar variáveis CSS: `var(--wiz-bg)`, `var(--wiz-text)`, `var(--wiz-card)`, `var(--wiz-border)`

---

### 🔄 WEBHOOK — Idempotência correta

- [ ] Abrir `app/api/pagbank/webhook/route.ts`
- [ ] Trocar verificação de `pagamento.status === 'aprovado'`
- [ ] Usar `presente.status_pagamento === 'PAID'` como guard de idempotência
- [ ] Após pagamento aprovado, disparar:
  - [ ] `POST /api/gerar-linha-do-tempo` (quando existir — marcar como TODO)
  - [ ] `POST /api/gerar-conquistas` (quando existir — marcar como TODO)
  - [ ] Atualizar `presente.status_pagamento = 'PAID'`
  - [ ] Atualizar `presente.status_ativo = true`

---

### 🏗️ API — `POST /api/presentes` atualizado

- [ ] Abrir `app/api/presentes/route.ts`
- [ ] Substituir `CreateSchema` v1 por `presenteCreateSchema` de `lib/validations.ts`
- [ ] Aceitar todos os campos v2
- [ ] Remover `email_destinatario` do schema
- [ ] Salvar `schema_version: 2` no banco para presentes novos

---

### 📊 API — `GET /api/presentes/[id]/resumo`

- [ ] Criar `app/api/presentes/[id]/resumo/route.ts`
- [ ] Response: `PresenteSummary` completo (ver OMISSÃO-004 no AUDITORIA_LOG)
- [ ] Calcular `precoTotal` no backend usando `PLANO_PRECOS` + `ADDON_PRECOS`
- [ ] `fotoCapa`: URL com transform `width=400`
- [ ] Verificar ownership antes de retornar

---

## CHECKLIST DE VERIFICAÇÃO (rodar após implementar tudo)

### TypeScript + Build
- [ ] `cd valentine-nextjs && npx tsc --noEmit` — zero erros
- [ ] `npx next build` — zero erros

### Auditoria — Seção B (Banco)
- [ ] Migration 009 existe e é incremental
- [ ] `schema_version` existe em `presentes`
- [ ] `telefone` existe em `profiles`
- [ ] `data_entrega` é tipo `date` no Postgres
- [ ] Nenhum `DROP CONSTRAINT` sem safety
- [ ] Novos campos têm `DEFAULT`

### Auditoria — Seção D (API Routes)
- [ ] `GET /api/auth/profile` existe
- [ ] `PATCH /api/auth/profile` existe com rate limit e Zod
- [ ] `POST /api/presentes` aceita campos v2
- [ ] `GET /api/presentes/[id]/resumo` existe
- [ ] Webhook é idempotente via `status_pagamento`

### Auditoria — Seção E (Storage)
- [ ] RLS policies existem em `storage.objects`
- [ ] `fotoUrl()` existe e é usado
- [ ] Limites de foto corretos: 8 (básico), 15 (completo)

### Auditoria — Seção F (PagBank)
- [ ] `lib/pagbankClient.ts` existe com Zod
- [ ] `PAGBANK_ENV` no `.env.example`
- [ ] `unit_amount` ainda em centavos

### Auditoria — Seção H (UX)
- [ ] `redefinir-senha` usa `wizard-theme`
- [ ] Cadastro coleta `nome` e `telefone`

---

## Status

| Item | Status | Data | Observação |
|------|--------|------|------------|
| Migration 009 | ✅ Concluído | 2026-05-24 | schema_version, momento_tipo, data_entrega, apelido_destinatario, status_pagamento, telefone em profiles |
| RLS storage.objects | ✅ Concluído | 2026-05-24 | policies fotos_public_read, fotos_auth_insert, fotos_owner_delete |
| lib/wizardData.ts | ✅ Concluído | 2026-05-24 | WizardData v2 + migrarV1paraV2 + campos compat |
| useWizard.ts reescrito | ✅ Concluído | 2026-05-24 | TOTAL_STEPS=10, DraftEnvelope, TTL 30d, deepMerge, schemaVersion:2 |
| lib/validations.ts | ✅ Concluído | 2026-05-24 | zDiaMes, zDataISO, zTelefone, zNome, zMomentoTipo, schemas |
| lib/pagbankClient.ts | ✅ Concluído | 2026-05-24 | PAGBANK_ENV + re-exports de pagbank.ts |
| /api/auth/profile | ✅ Concluído | 2026-05-24 | GET + PATCH com rate limit |
| Register com nome+tel | ✅ Concluído | 2026-05-24 | full_name + telefone opcionais |
| fotoUrl() helper | ✅ Concluído | 2026-05-24 | lib/fotoUrl.ts com transform Supabase |
| Redefinir-senha theme | ✅ Concluído | 2026-05-24 | wizard-theme CSS vars |
| Webhook idempotência | ✅ Concluído | 2026-05-24 | status_pagamento=PAID + PLANO_NOMES |
| POST /api/presentes v2 | ✅ Concluído | 2026-05-24 | presenteCreateSchema, campos v2 |
| GET /resumo | ✅ Concluído | 2026-05-24 | /api/presentes/[id]/resumo/route.ts |
| tsc sem erros | ✅ Concluído | 2026-05-24 | zero erros |
| next build ok | ✅ Concluído | 2026-05-24 | build passou |
| Auditoria B+D+E+F+H | ✅ Concluído | 2026-05-24 | todos os itens verificados |

---

*Fase 1 concluída quando todos os itens estiverem ✅*

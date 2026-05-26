# AUDITORIA DE COERÊNCIA — Ori SaaS
## Data: 2026-05-24 | Auditor: Arquiteto Sênior (Claude Sonnet 4.6)
## Documentos auditados:
- `SKILL_Ori_SaaS.md` — regras arquiteturais e decisões fixas
- `notas/UI-UX/plano-melhoria-tela-criador.md` — Plano Técnico v2.0
- `notas/UI-UX/plano-dashboard-criador.md` — Plano Dashboard v2
- `notas/UI-UX/REGRAS-templates-presentes.md` — Contrato dos templates

---

## SUMÁRIO EXECUTIVO

**Status geral: CRÍTICO**

O redesign v2.0 está totalmente documentado e aprovado, mas **não implementado**. Os commits recentes (f2a5a88 a b40fa9d) são mudanças visuais (tema light romantic) — nenhuma alteração arquitetural v2 foi feita. O codebase inteiro é v1.

**Distância da v2:** 16 bloqueantes críticos, 14 itens de alta prioridade, 7 médios.

---

## SEÇÃO A — ESTRUTURA DO PROJETO

### COERENTE ✅
- Estrutura de pastas `app/`, `components/`, `lib/`, `hooks/`, `supabase/` existe e segue o Skill
- TypeScript passa sem erros (`tsc --noEmit` exit 0)
- Nenhum import quebrado dos componentes deletados
- Arquivo `lib/dateCalculations.ts` existe

### BLOQUEANTE 🔴
**B-01 — Migration 009 inexistente**
- Pastas: `supabase/migrations/001` a `008` existem; `009` não existe
- O Plano Técnico seção 3.1 define 25 colunas novas + 3 tabelas novas + 5 índices
- Sem 009: nenhuma feature v2 funciona no banco
- **Impacto:** Bloqueia B-02, B-03, B-04, B-05, B-06, B-07 e toda a onda B do dashboard

**B-02 — `useWizard.ts` ainda é v1**
- Interface `WizardData` contém campos removidos: `email_destinatario`, `layout_galeria`, `textos_abertos.*`, `modulos_ativos`, `proposta`, `addon_jogo`, `tipo_presente`
- `TOTAL_STEPS = 8` (deve ser 10)
- Sem `migrarWizardDataV1paraV2()` — localStorage de usuários v1 vai corromper estado
- Draft key `'amori:rascunho'` sem TTL (drafts nunca expiram)
- `loadDraft()` usa spread raso `{ ...DEFAULT_WIZARD, ...saved.data }` — objetos aninhados não são mergeados corretamente

**B-03 — Draft criado no Step 2 (deve ser Step 0)**
- `app/criar/page.tsx`: `handleStep2Next` chama a API para criar o draft
- Quando upload de foto acontece no Step 4, `presenteId` pode não existir
- Plano Técnico seção 2.1 exige criação no Step 0 (estado inicial)

**B-04 — Componentes do wizard v2 não existem**
- Plano Técnico define: `StepInicio`, `StepDestino`, `StepUniverso`, `StepHistoria`, `StepConstrucaoCartas`, `StepGaleria`, `StepPlaylist`, `StepExtras`, `StepResumo`, `StepCheckout`
- Existem: `Step1Criador`, `Step2Destinatario`, `Step3Memorias`, etc. (10 steps v1)
- `TOTAL_STEPS = 8` confirma que é v1

**B-05 — Sem `templateRouter` nem `PresenteContext`**
- `ExperienciaAmOri.tsx` é monolítico: importa diretamente os 12 `Tela*` components
- Sem `normalizarParaContexto()`, sem `templateRouter.tsx`, sem `components/experiencia/templates/`
- O sistema de templates definido no REGRAS doc não existe

**B-06 — Preços errados em `lib/presenteConfig.ts`**
- **PERDA DE RECEITA EM PRODUÇÃO**
- Atual: `{ 1: 47, 2: 79, 3: 97 }` (centavos? R$?)
- Correto: Plano Básico R$79, Plano Completo R$109
- Faltam: `ADDON_PRECOS`, `PLANO_LIMITE_FOTOS`, `PLANO_LIMITE_PLAYLIST`, `PLANO_INCLUI_ADDONS`, `PLANO_NOMES`, `PLANO_PERMANENTE`

**B-07 — Upload de fotos via API (bug de corrupção)**
- `app/api/presentes/[id]/fotos/route.ts` usa `supabaseAdmin().storage.upload(path, bytes, ...)`
- **supabase/storage Issue #86:** upload de arquivo via API route Node.js corrompe o arquivo para 15 bytes
- Deve ser upload client-side direto para o Supabase Storage
- `MAX_SIZE = 10MB` (Skill exige 5MB)
- Limites de fotos: plano 1 = 5, plano 2 = 12 (Skill exige 8/15)

**B-08 — `GET /api/dashboard` não retorna dados suficientes para v2**
- Não expõe: `status_ativo`, `plano_tipo`, `expira_em`, `codigo_protecao`, `foto_capa`, `total_musicas`, `total_fotos`
- `PresenteCard` exibe apenas "Ver" e "Compartilhar" — sem "Personalizar"

**B-09 — Webhook PagBank não dispara auto-geração**
- Após pagamento aprovado, não chama `/api/gerar-linha-do-tempo` nem `/api/gerar-conquistas`
- Essas rotas não existem

**B-10 — Sem rotas de IA**
- Não existem: `/api/sugestao-carta`, `/api/gerar-linha-do-tempo`, `/api/gerar-conquistas`
- O Plano define todas como obrigatórias para v2

**B-11 — Sem `/api/auth/profile` (GET/PATCH)**
- Plano seção 1.4 define perfil com `full_name`, `telefone`, `nascimento`
- `app/api/auth/register/route.ts`: RegisterSchema só tem `email` e `password`

**B-12 — Sem `/api/presentes/[id]/resumo`**
- Plano define rota para buscar `PresenteSummary` expandido para o dashboard
- Não existe

**B-13 — Conflito de detecção v1/v2 nos documentos**
- Três abordagens diferentes:
  - Skill seção 3.2: `schema_version === 2` ← autoridade
  - Plano seções 7.1 e 7.5 + Dashboard: `momento_tipo !== null`
  - REGRAS doc: `meta.versao`
- Código deve sempre usar `schema_version`

**B-14 — Idempotência do webhook usa campo errado**
- `webhook/route.ts`: verifica `pagamento.status === 'aprovado'`
- Deve verificar `presente.status_pagamento === 'aprovado'` para idempotência real

**B-15 — Sem hooks `oriReacoes`, `astrologia`, `useProfile`**
- Plano define: `useOriReacoes`, `useAstrologia`, `useProfile`
- Nenhum existe

**B-16 — `app/api/presentes/route.ts` CreateSchema é v1**
- Campos ausentes: `schema_version`, `momento_tipo`, `data_entrega`, `apelido_destinatario`, `signo_criador`, `signo_destinatario`, `personalidades`, `hobbies`
- Ainda aceita `email_destinatario` (removido em v2)

---

## SEÇÃO B — BANCO DE DADOS / MIGRATIONS

### COERENTE ✅
- Migrations `001` a `008` seguem padrão incremental correto
- RLS ativo em todas as tabelas existentes
- `unit_amount` em centavos: `Math.round(totalBrl * 100)` ✅
- `reference_id` e `notification_urls` presentes no checkout

### ALTA PRIORIDADE 🟠
**A-01 — `storage.objects` sem políticas RLS**
- Tabelas de dados têm RLS, mas `storage.objects` (bucket `fotos`) não tem policies de row-level
- Qualquer usuário autenticado pode ler/deletar fotos de outro usuário
- Skill seção 5.2 define 4 policies obrigatórias

**A-02 — Migration 009 com risco de ADD CONSTRAINT**
- O plano usa `DROP CONSTRAINT IF EXISTS` + `ADD CONSTRAINT` para enum `tipo_presente`
- Se houver dados com valores fora do novo enum, o ALTER vai falhar em produção
- Precisa de bloco DO para migrar outliers antes do ADD CONSTRAINT

---

## SEÇÃO C — ESTADO DO WIZARD

*(Ver B-02, B-03, B-04 acima — todos bloqueantes)*

### ALTA PRIORIDADE 🟠
**A-03 — `wizardData.ts` não separado**
- Interface `WizardData` está em `useWizard.ts` (hook)
- Skill exige arquivo separado `lib/wizardData.ts` exportando a interface + `DEFAULT_WIZARD`
- Impede importação em rotas API sem importar o hook

**A-04 — Sem validação Zod centralizada**
- Skill define `lib/validations.ts` com schemas reutilizáveis (`zDiaMes`, `zDataISO`, `zTelefone`, `zNome`, `zUniversoId`, `zMomentoTipo`)
- Schemas estão duplicados inline em cada rota

---

## SEÇÃO D — ROTAS DE API

### COERENTE ✅
- Todas as rotas usam Zod para validação de input
- `withApi` handler wrapper presente
- Ownership checks em todas as rotas (`userId` verificado)
- Rate limiting em `/api/auth/register`

### ALTA PRIORIDADE 🟠
**A-05 — Rota de fotos com limites errados**
- `MAX_SIZE = 10MB` → deve ser 5MB (Skill seção 5.1)
- Limite plano 1 = 5 fotos → deve ser 8
- Limite plano 2 = 12 fotos → deve ser 15
- Sem compressão client-side antes do upload

**A-06 — Checkout usa preços v1**
- `app/api/pagbank/checkout/route.ts` importa `PLANO_PRECOS` desatualizado
- Schema aceita `addJogo: boolean` mas não `addJornada`, `addCeuEstelar`, `addMomentoFinal`

**A-07 — Sem Zod nos responses do PagBank**
- `pagbankFetch<T>` usa `res.json() as Promise<T>` sem validação
- Response inesperado do PagBank silencia erro em vez de falhar ruidosamente

---

## SEÇÃO E — SUPABASE STORAGE

*(Ver B-07 para o bug de corrupção, A-01 para RLS)*

### ALTA PRIORIDADE 🟠
**A-08 — Transforms de imagem nunca usados**
- `getPublicUrl` com parâmetro `transform` definido no Skill seção 5.3 — não usado em nenhum arquivo
- Fotos servidas em tamanho original (4-8MB cada)
- `fotoUrl()` helper definido no REGRAS doc mas não implementado

---

## SEÇÃO F — PAGBANK

### COERENTE ✅
- HMAC SHA-256 para verificação de assinatura do webhook ✅
- Idempotência básica presente (mesmo que via campo errado — ver B-14)
- Interfaces TypeScript `PagBankOrder`, `PagBankCharge`, `PagBankQrCode` existem

### MÉDIA PRIORIDADE 🟡
**M-01 — URL PagBank por `NODE_ENV` (frágil)**
- `lib/pagbank.ts`: `process.env.NODE_ENV === 'production'` para escolher sandbox vs produção
- Frágil para ambientes staging (que são `NODE_ENV=production` no Vercel)
- Deve usar variável de ambiente explícita `PAGBANK_ENV=sandbox|production`

---

## SEÇÃO G — TEMPLATES

*(Ver B-05 para ausência do templateRouter)*

### CONFLITO DE DOCUMENTOS ⚠️
**CONFLITO-001 — `React.lazy` vs `next/dynamic`**
- `REGRAS-templates-presentes.md` exemplo de código usa `React.lazy`
- No Next.js 15 App Router, `React.lazy` com `ssr: false` não funciona — usar `next/dynamic`
- Skill é a autoridade; REGRAS doc tem código de exemplo errado

**CONFLITO-002 — Dois contratos de `PresenteContext`**
- Skill seção 7.2: define `PresenteContext` com estrutura mais enxuta
- `REGRAS-templates-presentes.md`: define `PresenteContext` mais completo (com `criador`, `destinatario`, `universo`, `historia`, `carta`, `cartaFinal`, `galeria`, `playlist`, `flipCards`, `linhaTempo`, `conquistas`, `extras`, `meta`)
- Skill seção 7.2 deve ser atualizado para referenciar o REGRAS doc como fonte de verdade

---

## SEÇÃO H — UX / UI

### COERENTE ✅
- Tema `wizard-theme` (light romantic) aplicado em wizard, dashboard, checkout
- `WizardShell.tsx` funcional com OriPanel e TornEdge
- Nenhum import quebrado dos componentes deletados

### ALTA PRIORIDADE 🟠
**A-09 — `app/auth/redefinir-senha/page.tsx` usa tema dark**
- `className="glass rounded-2xl"`, `text-white`, `text-white/50`
- Plano seção 1.4 exige `wizard-theme` (light romantic) em todas as telas de auth

**A-10 — `app/api/auth/register` sem nome e telefone**
- RegisterSchema só tem `email` e `password`
- Plano seção 1.4 exige `full_name` e `telefone` no cadastro

**A-11 — Sem seção de perfil em AccountSettings**
- Plano define tela de perfil com edição de `full_name`, `telefone`, `nascimento`
- Não existe

### MÉDIA PRIORIDADE 🟡
**M-02 — `prefers-reduced-motion` zero ocorrências**
- Grep confirma: nenhum arquivo respeita a preferência de acessibilidade
- Templates e animações Framer Motion sem `useReducedMotion()`

**M-03 — Fuso horário no countdown**
- Countdown de relacionamento usa data local sem `Intl.DateTimeFormat` com timezone explícito
- Pode mostrar datas erradas para usuários em outros fusos

**M-04 — `app/create` duplicado**
- Existe tanto `/app/criar/` quanto `/app/create/` — um deles é legacy

**M-05 — Nomes de plano hardcoded**
- `"Básico"`, `"Completo"`, `"Premium"` duplicados em wizard e checkout
- Deve vir de `PLANO_NOMES` em `presenteConfig.ts`

---

## SEÇÃO I — CONFLITOS ENTRE DOCUMENTOS

| ID | Conflito | Documentos envolvidos | Resolução |
|---|---|---|---|
| C-001 | `React.lazy` vs `next/dynamic` no templateRouter | REGRAS doc (errado) vs Skill | Usar `next/dynamic` com `ssr: false`; Skill é autoridade |
| C-002 | Dois contratos de `PresenteContext` | Skill seção 7.2 vs REGRAS doc | REGRAS doc é mais completo; atualizar Skill para referenciar REGRAS |
| C-003 | Três formas de detectar v1/v2 | Skill (`schema_version`), Plano (`momento_tipo`), REGRAS (`meta.versao`) | Sempre `schema_version` (Skill seção 3.2) |
| C-004 | Preços em `presenteConfig.ts` | Código (R$47/R$79) vs Plano (R$79/R$109) | Plano é correto; código tem bug de receita |
| C-005 | Migration 009 ADD CONSTRAINT sem safety | Plano (ALTER direto) vs Skill seção 3.3 (sem CHECK) | Adicionar bloco DO para migrar outliers, ou remover CHECK |

---

## SEÇÃO J — PRIORIDADE DE IMPLEMENTAÇÃO

### IMEDIATO (antes do próximo deploy)

1. **Corrigir preços** em `lib/presenteConfig.ts` — R$47 → R$79, R$79 → R$109 (perda de receita ativa)
2. **Corrigir upload** para client-side — arquivos corrompidos em produção (B-07)
3. **Criar migration 009** com safety (bloco DO para outliers)

### PARALELO IMEDIATO — Dashboard Onda A (sem migration 009)

- Expandir `GET /api/dashboard` com `status_ativo`, `plano_tipo`, `expira_em`, `foto_capa`, `total_fotos`, `total_musicas`
- Atualizar `PresenteCard` para exibir essas infos + botão "Personalizar"
- Criar `PersonalizarDrawer` para edição de carta + flip cards
- Criar PATCH `/api/presentes/[hash]/personalizar`

### FASE 1 — Fundação v2 (7–10 dias)

- Migration 009 (com safety)
- `lib/wizardData.ts` separado com WizardData v2
- `migrarWizardDataV1paraV2()` + localStorage TTL 30 dias
- `lib/validations.ts` centralizado
- `lib/presenteConfig.ts` correto com todos os exports
- `app/api/auth/profile` (GET/PATCH)
- RegisterSchema com `full_name` + `telefone`
- `storage.objects` RLS policies
- Upload client-side + compressImage (5MB, WebP)
- Transforms de imagem (`fotoUrl()` helper)
- Corrigir `redefinir-senha` para wizard-theme

### FASE 2 — Wizard v2 (10–14 dias)

- Draft criado no Step 0
- 10 novos componentes de step
- `useWizard.ts` com TOTAL_STEPS = 10 e WizardData v2
- Rotas IA: `sugestao-carta`, `gerar-linha-do-tempo`, `gerar-conquistas`
- Checkout v2 com novos add-ons

### FASE 3 — Templates (5–7 dias)

- `components/experiencia/templates/_base/index.tsx`
- `components/experiencia/templateRouter.tsx` com `next/dynamic`
- `normalizarParaContexto()` em `context.ts`
- `fotoUrl()` helper
- Template `romantico` inicial

### FASE 4 — Refinamentos (3–5 dias)

- `motionTokens.ts` com MOTION tokens + `useMotion()` hook
- `prefers-reduced-motion` em todos os componentes animados
- `pagbankFetch` com Zod em responses
- `PAGBANK_ENV` variável de ambiente
- Rotas IA adicionais (oriReacoes, astrologia)

---

## ITENS COERENTES (12)

1. TypeScript sem erros (`tsc --noEmit` exit 0)
2. Migrations `001–008` incrementais, sem conflitos
3. `unit_amount` em centavos: `Math.round(totalBrl * 100)` ✅
4. Zod em todas as rotas de API para validação de input
5. `reference_id` e `notification_urls` presentes no checkout PagBank
6. Idempotência básica presente no webhook
7. RLS ativo em todas as tabelas do banco de dados
8. Rate limiting em `/api/auth/register`
9. Ownership checks (`userId`) em todas as rotas
10. `withApi` handler wrapper presente e consistente
11. Nenhum import quebrado dos componentes deletados (D-*) — refactored cleanly
12. `lib/dateCalculations.ts` existe e é importado corretamente

---

*Auditoria realizada em 2026-05-24. Codebase em commit f2a5a88.*

# FASE 3 — Templates e Experiência do Destinatário
## Pré-requisito: FASE 2 concluída ✅
## Estimativa: 5–7 dias | Auditoria: Seções G + I

---

## Objetivo

Criar o sistema de templates que transforma os dados do presente em uma experiência visual para o destinatário. Substituir o `ExperienciaAmOri.tsx` monolítico por um roteador de templates modular, com o contrato `PresenteContext` e o template `romantico` como primeiro universo funcional.

---

## CHECKLIST DE IMPLEMENTAÇÃO

### 🗂️ ESTRUTURA — Pastas e arquivos base

- [x] Criar `components/experiencia/templates/`
- [x] Criar `components/experiencia/templates/_base/`
- [x] Criar `components/experiencia/templates/romantico/`
- [x] Criar `components/experiencia/templates/context.ts`
- [x] Criar `components/experiencia/templateRouter.tsx`

---

### 📦 CONTEXTO — `context.ts`

- [x] Criar `components/experiencia/templates/context.ts`
- [x] Exportar interface `PresenteContext`
- [x] Exportar interface `TemplateCallbacks`
- [x] Exportar função `fotoUrl(url, width, quality?)`
- [x] Exportar função `normalizarParaContexto()`:
  - Detecta v1/v2 via `schema_version`
  - Presentes v2: usa todos os campos novos
  - Presentes v1: mapeia campos legados, `modulos_ativos` respeitado

---

### 🧩 TEMPLATE BASE — `_base/index.tsx`

- [x] Criar `components/experiencia/templates/_base/index.tsx`
- [x] Template de referência anotado
- [x] REGRA 1: Proposta via callbacks
- [x] REGRA 2: Imagens usam `fotoUrl()`
- [x] REGRA 3: Layout em 320px

---

### 🌹 TEMPLATE ROMANTICO — `romantico/index.tsx`

- [x] Criar `components/experiencia/templates/romantico/index.tsx`
- [x] Migrar lógica de `ExperienciaAmOri.tsx`
- [x] Assinatura obrigatória `{ ctx, callbacks }`
- [x] Presentes v2: módulos sempre ativos
- [x] Presentes v1: respeita `modulos_ativos`

---

### 🔀 ROTEADOR — `templateRouter.tsx`

- [x] Criar `components/experiencia/templateRouter.tsx`
- [x] `'use client'` no topo
- [x] Usar `next/dynamic` com `ssr: false`
- [x] `TemplateSkeleton` como fallback
- [x] Fallback para `romantico`

---

### 🔗 INTEGRAÇÃO — `app/p/[slug]/page.tsx`

- [x] `TelaDesbloqueioPage.tsx` converte dados do unlock para `ctx`
- [x] Monta `TemplateCallbacks` com handlers reais
- [x] Passa `ctx` e `callbacks` para `<TemplateRouter />`
- [x] Tela de desbloqueio gerenciada fora do template
- [x] Simulador admin integrado com `TemplateRouter`

---

### 🔒 PROPOSTA — Callbacks de resposta

- [x] `app/api/acceptance/route.ts` preserva pergunta existente (v2)
- [x] `callbacks.onAcceitar()` → chama `/api/acceptance` com `answer: 'yes'`
- [x] `callbacks.onRecusar()` → chama `/api/acceptance` com `answer: 'no'`
- [x] `callbacks.onResponderPergunta()` → chama `/api/respostas`

---

## CHECKLIST DE VERIFICAÇÃO

### TypeScript + Build
- [x] `npx tsc --noEmit` — zero erros
- [x] `npx next build` — zero erros

### Auditoria — Seção G (Templates)
- [x] `templateRouter.tsx` usa `next/dynamic` com `ssr: false`
- [x] `PresenteContext` existe em `context.ts`
- [x] `normalizarParaContexto()` detecta v1/v2 via `schema_version`
- [x] Template romantico usa `ctx`
- [x] Módulos sempre ativos para v2, respeitam `modulos_ativos` para v1
- [x] Fallback para `romantico`
- [x] `fotoUrl()` disponível

### Auditoria — Seção I (Polimento)
- [x] Build passa sem erros
- [x] Sem imports de componentes removidos
- [x] Template funciona com `ctx` mínimo

### Testes manuais
- [ ] Abrir presente v1 existente — requer deploy + teste manual
- [ ] Abrir presente v2 de teste — requer deploy + teste manual
- [ ] Testar em 320px — requer deploy + teste manual
- [ ] Testar proposta SIM → `jaRespondeu` true — requer deploy + teste manual

---

## Status

| Item | Status | Data | Observação |
|------|--------|------|------------|
| Estrutura de pastas | ✅ Concluída | 2026-05-24 | — |
| context.ts (PresenteContext) | ✅ Concluída | 2026-05-24 | — |
| normalizarParaContexto() | ✅ Concluída | 2026-05-24 | — |
| fotoUrl() em context.ts | ✅ Concluída | 2026-05-24 | — |
| _base/index.tsx | ✅ Concluída | 2026-05-24 | — |
| romantico/index.tsx | ✅ Concluída | 2026-05-24 | — |
| templateRouter.tsx | ✅ Concluída | 2026-05-24 | — |
| app/p/[slug] integrado | ✅ Concluída | 2026-05-24 | Via TelaDesbloqueioPage |
| Callbacks de proposta | ✅ Concluída | 2026-05-24 | — |
| tsc sem erros | ✅ Concluída | 2026-05-24 | — |
| next build ok | ✅ Concluída | 2026-05-24 | — |
| Auditoria G+I | ✅ Concluída | 2026-05-24 | — |
| Teste v1 compatível | ⏳ Pendente | — | Requer deploy + teste manual |
| Teste 320px | ⏳ Pendente | — | Requer deploy + teste manual |

---

*Fase 3 concluída quando todos os itens estiverem ✅*

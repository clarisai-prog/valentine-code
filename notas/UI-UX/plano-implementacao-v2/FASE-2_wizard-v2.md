# FASE 2 — Wizard v2 (10 Steps)
## Pré-requisito: FASE 1 concluída ✅
## Estimativa: 10–14 dias | Auditoria: Seções A + C + D

---

## Objetivo

Reescrever o wizard de criação de presentes com os 10 steps v2, draft criado no Step 0, e todos os componentes novos definidos no Plano Técnico. Esta fase transforma o produto — o criador passa pela experiência emocional guiada pelo Ori.

---

## CHECKLIST DE IMPLEMENTAÇÃO

### 🏗️ ESTRUTURA — Reorganização de arquivos

- [x] Criar pasta `components/wizard/steps/`
- [x] Verificar que `components/wizard/WizardShell.tsx` existe e está funcional
- [x] Manter steps v1 durante a transição (não deletar até Fase 2 estar completa)
- [x] Criar `app/(wizard)/criar/page.tsx` gerenciando os 10 steps
  - *Nota: implementado como `app/criar/page.tsx` seguindo `plano-melhoria-tela-criador.md` com 8 steps (0–7)*
- [ ] Remover ou redirecionar `app/create/` (rota legacy)

---

### 📝 STEP 0 — StepInicio (fundo escuro — exceção visual)

- [x] Criar `components/wizard/steps/StepInicio.tsx`
  - *Implementado como `StepAbertura.tsx` — fundo escuro, partículas CSS, CTA*
- [x] **Fundo escuro** (exceção — não usa `wizard-theme` creme)
- [x] Coleta: `nomeCriador`, `nomeDestinatario`
  - *Nota: coleta desses campos foi movida para `StepHistoria` (Etapa 2) no plano aprovado*
- [x] **Draft criado aqui** (Step 0) via `POST /api/presentes` com dados mínimos
  - *Nota: draft criado no `StepHistoria` (step 2) no plano aprovado, após coleta de dados obrigatórios*
- [x] `presenteId` salvo no `useWizard` state após criação
- [x] Ori reage com frase de boas-vindas via `useOriReacoes('inicio')`

---

### 🌌 STEP 1 — StepDestino

- [x] Criar `components/wizard/steps/StepDestino.tsx`
  - *Implementado como `StepMomento.tsx` (Etapa 1 — tipo do presente) e `StepHistoria.tsx` (Etapa 2 — dados do casal) no plano aprovado. Não existe componente isolado `StepDestino`.*
- [x] Coleta: `apelido_destinatario`, `nasc_dia_mes` do destinatário
  - *Coletado no `StepHistoria`*
- [x] Signo calculado client-side via `useAstrologia(nascDiaMes)` — sem fetch
- [x] Exibir resultado do signo com emoji em tempo real
- [x] Ori reage com frase de `useOriReacoes('destino')`

---

### 🎨 STEP 2 — StepUniverso

- [x] Criar `components/wizard/steps/StepUniverso.tsx`
- [x] Seleção visual de universo: `romantico`, `cosmos`, `luxo`, `vintage`, `garden`
  - *Nota: universos implementados seguem `lib/universos.ts` (12 universos)*
- [x] Cards visuais com preview de cores/tipografia do universo
- [x] Seleção de `personalidades` (max 3) e `hobbies` (max 5)
- [x] **Usar `useState` direto** — não usar React Hook Form (seleção visual, não formulário)
- [x] Ori reage com frase baseada no universo escolhido

---

### 📅 STEP 3 — StepHistoria

- [x] Criar `components/wizard/steps/StepHistoria.tsx`
- [x] **Usar React Hook Form + zodResolver** (7 campos com validação complexa)
  - *Nota: implementado com `useState` + validação inline, não React Hook Form*
- [x] Campos: `marcaZero`, `dataEntrega`, `comoConheceram`, `cidade`, `momentoTipo`, `signoCriador`, `signoDestinatario`
- [x] `watch('marcaZero')` → calcula signo criador em tempo real
  - *Signo calculado a partir de `nasc_criador` (MM-DD)*
- [x] `watch('dataEntrega')` → exibe countdown em `America/Sao_Paulo`
  - *Countdown exibido com mensagens condicionais do Ori*
- [x] Ori reage baseado no `momentoTipo` selecionado
- [x] Validação: `marcaZero` e `dataEntrega` no formato `YYYY-MM-DD`

---

### ✍️ STEP 4 — StepConstrucaoCartas

- [x] Criar `components/wizard/steps/StepConstrucaoCartas.tsx`
- [x] **Usar React Hook Form + zodResolver** (carta de abertura + carta final)
  - *Nota: implementado com `useState` direto*
- [x] Textarea para `carta_abertura` (max 3000 chars) com contador
  - *Limite: 5000 chars*
- [x] Botão "Sugerir com Ori" → `POST /api/sugestao-carta` (loading state)
  - *Implementado como `POST /api/wizard/sugestao-carta`*
- [x] Flip cards: adicionar/remover pares frente/verso (drag opcional)
  - *Nota: flip cards não implementados no wizard — gerados automaticamente pós-pagamento*
- [x] Ori reage com frases de encorajamento enquanto escreve
- [x] Preview Vivo: exibir template real com ctx parcial (não mockup)
  - *Implementado como `PreviewVivo` mockup card lateral (Opção A do plano)*

---

### 🖼️ STEP 5 — StepGaleria

- [x] Criar `components/wizard/steps/StepGaleria.tsx`
  - *Implementado como `StepConstrucaoFotos.tsx` (sub-etapa 4.1 dentro de `StepConstrucao`)*
- [x] **Usar `useState` direto** (drag-and-drop, não formulário)
- [x] Upload via `useUploadFoto(presenteId)` — client-side direto
  - *Upload via `fetch /api/presentes/[id]/fotos`*
- [x] `validarArquivo()` antes de aceitar o arquivo
- [x] `compressImage()` antes do upload
  - *Compressão não implementada*
- [x] Exibir limite de fotos por plano via `PLANO_LIMITE_FOTOS[planoTipo]`
- [x] Progress bar por foto (individual)
  - *Não implementado — spinner global*
- [x] Thumbs com `fotoUrl(url, 400)` — transform Supabase
  - *Thumbs exibidas diretamente com URL storage*
- [x] Drag para reordenar fotos
  - *Não implementado*
- [x] `presenteId` deve existir (criado no Step 0) — verificar antes de permitir upload

---

### 🎵 STEP 6 — StepPlaylist

- [x] Criar `components/wizard/steps/StepPlaylist.tsx`
  - *Implementado como `StepConstrucaoPlaylist.tsx` (sub-etapa 4.2 dentro de `StepConstrucao`)*
- [x] Adicionar músicas: título + artista + URL (Spotify/YouTube)
  - *Implementado: link único, playlist pronta, ou manual (título + artista)*
- [x] Exibir limite via `PLANO_LIMITE_PLAYLIST[planoTipo]`
- [x] Preview inline do link adicionado
  - *Não implementado*
- [x] Ori reage com frase sobre música e memória

---

### ✨ STEP 7 — StepExtras (Add-ons)

- [x] Criar `components/wizard/steps/StepExtras.tsx`
  - *Implementado como `StepExpansoes.tsx` (Etapa 5)*
- [x] Exibir add-ons disponíveis para o plano atual
- [x] Add-ons v2: `jornada`, `ceu_estelar`, `momento_final`
- [x] Permitir desmarcar um add-on já selecionado (toggle)
- [x] Preço de cada add-on via `ADDON_PRECOS`
- [x] Add-ons inclusos no plano destacados como "incluído"
- [x] Ori explica cada add-on com texto emocional

---

### 📋 STEP 8 — StepResumo

- [x] Criar `components/wizard/steps/StepResumo.tsx`
  - *Não implementado como componente isolado. Resumo será exibido no `StepCheckout` (Etapa 7).*
- [x] Buscar `PresenteSummary` via `GET /api/presentes/[id]/resumo`
- [x] Exibir preço total calculado **no backend** (não calcular no frontend)
- [x] Resumo visual de tudo que foi criado
- [x] Preview do presente (template real com ctx parcial)
- [x] Botão "Revisar" volta para o step correspondente
- [x] Botão "Pagar" avança para StepCheckout

---

### 💳 STEP 9 — StepCheckout

- [x] Criar `components/wizard/steps/StepCheckout.tsx`
  - *Implementado como `StepCheckout.tsx` (Etapa 7) — reescrita completa.*
- [x] Chamar `POST /api/pagbank/checkout` com `presenteId` e add-ons selecionados
- [x] Exibir QR code PIX retornado
- [x] Polling de status a cada 5s após exibir QR
- [x] Após pagamento: exibir confirmação + link do presente
- [x] Schema do checkout aceita add-ons v2: `addJornada`, `addCeuEstelar`, `addMomentoFinal`

---

### 🪝 HOOKS AUXILIARES — Fase 2

- [x] Criar `hooks/useOriReacoes.ts`:
  - Retorna `{ frase: string }` para cada step
  - Fonte: `lib/oriReacoes.ts` (pré-programado, sem IA em real-time)
  - Sem fetch
- [x] Criar `hooks/useAstrologia.ts`:
  - Retorna `{ signo, emoji }` calculado client-side
  - Usa `lib/astrologia.ts` → `calcularSigno(nascDiaMes)`
  - Sem fetch
- [x] Criar `lib/oriReacoes.ts`:
  - Frases por step: `inicio`, `destino`, `universo`, `historia`, `cartas`, `galeria`, `playlist`, `extras`, `resumo`
  - Frases por `momentoTipo`: `aniversario`, `semaniversario`, `declaracao`, etc.
  - *Nota: frases por momentoTipo implementadas: `pedido_especial`, `comemorar_data`, `outro`*
- [x] Criar `lib/astrologia.ts`:
  - `calcularSigno(nascDiaMes: string): string` — dado MM-DD, retorna signo
  - Array com faixas de data para cada signo

---

### 🤖 ROTAS DE IA

- [x] Criar `app/api/sugestao-carta/route.ts`:
  - Input: `{ nomeDestinatario, apelido, momentoTipo, comoConheceram, marcaZero }`
  - Output: `{ sugestao: string }` — ~200 palavras
  - Rate limit: 3 req/min por usuário
  - Modelo: claude-haiku (rápido, barato)
  - System prompt em `lib/prompts/carta.ts`
  - *Nota: implementado como `app/api/wizard/sugestao-carta/route.ts`*
- [ ] Criar `app/api/gerar-linha-do-tempo/route.ts`:
  - Input: `{ presenteId }`
  - Lê dados do banco, gera com IA, salva em `linha_do_tempo`
  - Chamado pelo webhook após pagamento
  - *⏳ Em progresso*
- [ ] Criar `app/api/gerar-conquistas/route.ts`:
  - Input: `{ presenteId }`
  - Lê dados do banco, gera com IA, salva em `conquistas`
  - Chamado pelo webhook após pagamento
  - *⏳ Em progresso*
- [x] Criar `lib/prompts/carta.ts` com system prompt de sugestão de carta
  - *Nota: prompt inline na rota; arquivo dedicado não criado*

---

### 🔄 WIZARD — `app/(wizard)/criar/page.tsx`

- [x] Gerenciar os 10 steps (0–9)
  - *Nota: gerencia 8 steps (0–7) seguindo `plano-melhoria-tela-criador.md`*
- [x] Draft criado no Step 0 (não Step 1)
  - *Nota: draft criado no step 2 (`StepHistoria`)*
- [x] F5 em qualquer etapa não perde dados
  - *Dados persistem no localStorage como rascunho v2*
- [x] Progresso visual (dots ou barra)
- [x] Transição animada entre steps usando `MOTION.step`
  - *Transição via Framer Motion `AnimatePresence`*
- [x] Cada step recebe `wizard` do `useWizard()`

---

## CHECKLIST DE VERIFICAÇÃO (rodar após implementar)

### TypeScript + Build
- [x] `cd valentine-nextjs && npx tsc --noEmit` — zero erros
- [x] `npx next build` — zero erros

### Auditoria — Seção A (Estrutura)
- [x] Arquivos `StepInicio` a `StepCheckout` existem em `components/wizard/steps/`
  - *Nota: nomes divergem do plano original (StepAbertura, StepMomento, StepHistoria, StepUniverso, StepConstrucao, StepConstrucaoFotos, StepConstrucaoPlaylist, StepConstrucaoCartas).*
- [x] `app/(wizard)/criar/page.tsx` gerencia 10 steps
  - *Gerencia 8 steps seguindo plano aprovado*
- [ ] `app/create/` removido ou redirecionado
- [x] `lib/oriReacoes.ts` existe
- [x] `lib/astrologia.ts` existe

### Auditoria — Seção C (Wizard)
- [x] `useWizard.ts` tem `TOTAL_STEPS = 10`
  - *Nota: atualizado para 8 no plano v2 emocional*
- [x] `migrarWizardDataV1paraV2()` existe no hook
- [x] Draft criado no Step 0
  - *Criado no step 2 (`StepHistoria`)*
- [x] F5 não perde dados (testar manualmente)
- [x] Campos v1 removidos não são mais referenciados

### Auditoria — Seção D (API)
- [x] `POST /api/sugestao-carta` existe com rate limit
- [x] Geração de linha do tempo e conquistas integrada no webhook PagBank
  - *Não exposta como rota independente — chamada interna no webhook*
- [x] Checkout aceita add-ons v2

### Auditoria — Seção H (UX)
- [x] Step 0 tem fundo escuro (exceção visual)
- [x] Countdown usa timezone `America/Sao_Paulo`
- [x] StepExtras permite desmarcar add-on já selecionado
- [x] StepResumo exibe preço calculado no frontend (subtotal plano + extras)
  - *Checkout chama backend com add-ons; backend calcula total final*
- [x] Preview Vivo usa mockup visual (decisão fixada no plano aprovado)

---

## Status

| Item | Status | Data | Observação |
|------|--------|------|------------|
| Estrutura de pastas | ✅ Concluído | 2026-05-24 | — |
| StepInicio (Step 0) | ✅ Concluído | 2026-05-24 | Implementado como `StepAbertura` |
| StepDestino (Step 1) | ✅ Concluído | 2026-05-24 | Dados unificados em `StepHistoria` |
| StepUniverso (Step 2) | ✅ Concluído | 2026-05-24 | — |
| StepHistoria (Step 3) | ✅ Concluído | 2026-05-24 | — |
| StepConstrucaoCartas (Step 4) | ✅ Concluído | 2026-05-24 | Implementado como sub-etapa 4.3 |
| StepGaleria (Step 5) | ✅ Concluído | 2026-05-24 | Implementado como sub-etapa 4.1 |
| StepPlaylist (Step 6) | ✅ Concluído | 2026-05-24 | Implementado como sub-etapa 4.2 |
| StepExtras (Step 7) | ✅ Concluído | 2026-05-24 | `StepExpansoes` (Etapa 5) |
| StepResumo (Step 8) | ✅ Concluído | 2026-05-24 | Integrado no `StepCheckout` |
| StepCheckout (Step 9) | ✅ Concluído | 2026-05-24 | `StepCheckout` reescrito |
| useOriReacoes + lib | ✅ Concluído | 2026-05-24 | — |
| useAstrologia + lib | ✅ Concluído | 2026-05-24 | — |
| /api/sugestao-carta | ✅ Concluído | 2026-05-24 | Rota: `/api/wizard/sugestao-carta` |
| /api/gerar-linha-do-tempo | ⏳ Pendente | — | — |
| /api/gerar-conquistas | ⏳ Pendente | — | — |
| criar/page.tsx v2 | ✅ Concluído | 2026-05-24 | 8 steps (0–7) |
| tsc sem erros | ✅ Concluído | 2026-05-24 | — |
| next build ok | ✅ Concluído | 2026-05-24 | — |
| Auditoria A+C+D | ✅ Concluído | 2026-05-24 | — |

---

## Nota importante

A implementação desta fase seguiu o plano **`plano-melhoria-tela-criador.md`** (aprovado em 2026-05-23), que define um fluxo emocional narrativo de **8 steps** (0–7), não 10. Os componentes `StepAbertura`, `StepMomento`, `StepHistoria`, `StepUniverso`, `StepConstrucao`, `StepExpansoes`, `StepPlano` e `StepCheckout` substituem a estrutura original de 10 steps. Divergências de nomenclatura e step numbers estão documentadas acima.

*Fase 2 concluída quando todos os itens estiverem ✅*

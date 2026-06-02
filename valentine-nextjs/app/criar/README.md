# /criar — Wizard de Criação

## O que é
Fluxo guiado onde o **criador** (dono da conta, logado) monta o presente personalizado.
O **Ori** (mascote/apresentador) conduz as telas de coleta como uma conversa.
A **pessoa especial** é quem recebe o presente — nunca é quem preenche aqui.

> Provedor de pagamento: **Mercado Pago é o único** (Brick em `/checkout`). Não há PagBank.

## Fluxo de telas (`TOTAL_STEPS = 5` → 6 telas, 0–5)
`0 Abertura` → `1 Momento` → `2 História` *(1º save no DB via `createDraft`)* → `3 Universo`
→ `4 Construção` *(Fotos · Playlist · Cartas)* → `5 Expansões` → **`/checkout`** (rota separada, **escolha do plano + pagamento**).

- Steps **0–3** são import *eager*; **4–5** são `dynamic()` (reduz bundle inicial).
- Telas **conversacionais** (Momento, História, Universo) usam o chat do Ori; as de **ferramenta** (Construção, Expansões) são formulário.
- O **checkout NÃO é um step** — é a rota `/checkout`, para onde o wizard redireciona ao final (`/checkout?presenteId=…`). **O plano é escolhido lá**, não mais no wizard (Fase 3).

> ⚠️ **Refactor em andamento** (`notas/PLANOS/refactor-wizard-criar.md`): ✅ chat estilo WhatsApp (Fase 2) e ✅ Plano migrado pro `/checkout` (Fase 3). Pendente: distribuir os 3 upsells de Expansões pelas etapas (Fase 4). Este README descreve o estado **atual**; será atualizado ao fim do refactor.

## Arquivos desta pasta

| Arquivo | O que faz |
|---|---|
| `page.tsx` | Orquestrador — decide o step ativo, recuperação de rascunho, persistência por etapa |
| `_hooks/useWizard.ts` | Estado do wizard: etapa, `WizardData`, rascunho em localStorage (TTL 30d), `createDraft`/`autosave`/`saveStep` |
| `_components/WizardShell.tsx` | Layout de cada step: header, padding, botões de navegação |
| `_components/WizardHeader.tsx` | Barra de progresso e título da etapa |
| `_components/OriPanel.tsx` | Painel do Ori e suas mensagens |
| `_components/OriChatBubble.tsx` · `OriTypingIndicator.tsx` · `UserChatBubble.tsx` | Bolhas de chat e indicador "digitando" |
| `_components/UniverseCard.tsx` | Card clicável de cada universo |
| `_components/steps/StepAbertura.tsx` | Step 0 — boas-vindas (sem coleta) |
| `_components/steps/StepMomento.tsx` | Step 1 — tipo de momento (pedido especial / data / outro) |
| `_components/steps/StepHistoria.tsx` | Step 2 — história do casal; primeiro save no banco |
| `_components/steps/StepUniverso.tsx` | Step 3 — universo temático + metadados do casal |
| `_components/steps/StepConstrucao.tsx` | Step 4 — orquestrador de fotos/cartas/playlist |
| `_components/steps/StepConstrucaoFotos.tsx` · `...Playlist.tsx` · `...Cartas.tsx` | Sub-steps da Construção |
| `_components/steps/StepExpansoes.tsx` | Step 5 — add-ons (Jornada Jogável, Céu do Primeiro Encontro, Momento Final); última etapa antes do checkout |
| `_components/steps/PreviewVivo.tsx` | Preview em tempo real durante a Construção |

> O **plano (1/2/3)** é escolhido no `/checkout` (`app/checkout/CheckoutClient.tsx`), não há mais `StepPlano` no wizard.

## Depende de
- `lib/presente/wizardtypes.ts` — `WizardData` + `DEFAULT_WIZARD` + migração v1→v2 (fonte dos tipos do wizard)
- `lib/universos/universos-dados.ts` — lista e metadados dos universos
- `lib/presente/presenteConfig.ts` — preços e limites por plano
- `hooks/useProfile.ts` — dados do criador para pré-preencher a conversa
- `hooks/useAstrologia.ts` — cálculo de signo a partir do aniversário (chip; o signo autoritativo é materializado no server)
- `hooks/useOriReacoes.ts` — frases dinâmicas do Ori por contexto
- `hooks/useConversationFlow.ts` — motor linear de conversa (Q&A)
- `POST /api/presentes` — cria o rascunho · `PATCH /api/presentes/[id]` — autosave/saveStep
- `POST /api/wizard/etapa-1-5/playlist` — persiste a playlist
- `POST /api/gerar-linha-do-tempo` (na História) — geração IA idempotente · `POST /api/gerar-destino` (gate plano 2+) disparado no **checkout**, após a escolha do plano
- `PATCH /api/auth/profile` — sincroniza nome/aniversário do criador no perfil
- `/checkout` — rota de pagamento (Mercado Pago Brick + cupom); o wizard redireciona para lá ao final

## Fluxo interno
1. `/criar` → `page.tsx` checa rascunho no localStorage → oferece **retomar** ou **começar do zero**.
2. `page.tsx` lê `useWizard` → renderiza o step ativo com `AnimatePresence`.
3. Step 2 (História) faz o `createDraft()` no Supabase e salva os dados do casal.
4. Steps seguintes persistem por etapa (autosave/saveStep) ao avançar.
5. Step 5 (Expansões) persiste os add-ons e redireciona para `/checkout?presenteId=…`.
6. No `/checkout`: **escolhe o plano** (grava `plano_tipo` no DB), aplica cupom se houver, paga via Mercado Pago Brick → webhook confirma → redirect. O `gerar-destino` dispara aqui, após a escolha do plano. O total é **recalculado no server a partir do DB** (ignora o body — B2).

## Pendências conhecidas
- [ ] Preview de embed da música em `StepConstrucaoPlaylist`.
- [ ] Preview ao vivo com fotos reais (hoje placeholder).
- [ ] Recuperação de rascunho a partir do Supabase (hoje só localStorage).

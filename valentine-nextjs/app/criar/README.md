# /criar — Wizard de Criação

## O que é
Fluxo guiado em 8 etapas (steps 0–7) onde o criador configura o presente personalizado.
O Ori (mascote) acompanha cada etapa com mensagens e reações contextuais.

## Status
🟢 Funcional — todas as etapas persistem via API. PagBank PIX em produção. Cupons de desconto ativos.

## Arquivos desta pasta

| Arquivo | O que faz | Status |
|---|---|---|
| `page.tsx` | Entry point do wizard — controla qual step renderizar e recuperação de rascunho | 🟢 |
| `_components/WizardShell.tsx` | Layout visual de cada step: header, padding, slot do Ori, botões de navegação | 🟢 |
| `_components/WizardHeader.tsx` | Barra de progresso e título da etapa atual | 🟢 |
| `_components/OriPanel.tsx` | Painel lateral com o Ori e suas mensagens | 🟢 |
| `_components/OriChatBubble.tsx` | Bolha de fala do Ori | 🟢 |
| `_components/OriTypingIndicator.tsx` | Animação de "Ori está digitando..." | 🟢 |
| `_components/UniverseCard.tsx` | Card clicável de cada universo na seleção | 🟢 |
| `_components/UserChatBubble.tsx` | Bolha de resposta do usuário | 🟢 |
| `_components/steps/StepAbertura.tsx` | Step 0 — tela de boas-vindas (sem coleta de dados) | 🟢 |
| `_components/steps/StepMomento.tsx` | Step 1 — tipo de momento (namoro, amizade, etc.) | 🟢 |
| `_components/steps/StepHistoria.tsx` | Step 2 — história do casal; primeiro save no banco | 🟢 |
| `_components/steps/StepUniverso.tsx` | Step 3 — escolha do universo temático | 🟢 |
| `_components/steps/StepConstrucao.tsx` | Step 4 — orquestrador de fotos/cartas/playlist | 🟢 |
| `_components/steps/StepConstrucaoCartas.tsx` | Sub-step — edição das cartas (abertura + final) | 🟢 |
| `_components/steps/StepConstrucaoFotos.tsx` | Sub-step — upload de fotos | 🟢 |
| `_components/steps/StepConstrucaoPlaylist.tsx` | Sub-step — adição de músicas | 🟢 |
| `_components/steps/StepExpansoes.tsx` | Step 5 — add-ons opcionais (jogo, mapa estelar, etc.) | 🟢 |
| `_components/steps/StepPlano.tsx` | Step 6 — escolha de plano (Básico/Completo) | 🟢 |
| `_components/steps/StepCheckout.tsx` | Step 7 — pagamento PIX/cartão via PagBank + cupom | 🟢 |
| `_components/steps/PreviewVivo.tsx` | Preview em tempo real enquanto preenche | 🟢 |
| `_hooks/useWizard.ts` | Estado global do wizard — etapa atual, dados, rascunho em localStorage | 🟢 |

## Depende de
- `lib/presente/wizardData.ts` — schema e tipos de cada etapa
- `lib/universos/index.ts` — lista de universos disponíveis
- `lib/ori/oriReacoes.ts` — mensagens do Ori por etapa
- `lib/presente/presenteConfig.ts` — preços e limites por plano
- `lib/pagamento/cupomService.ts` — validação de cupons de desconto
- `hooks/useProfile.ts` — dados do criador para personalizar a conversa
- `hooks/useAstrologia.ts` — cálculo de signos para StepHistoria
- `hooks/useOriReacoes.ts` — frases dinâmicas do Ori por contexto
- `hooks/useConversationFlow.ts` — lógica do fluxo de conversa com o Ori
- `app/api/wizard/etapa-1-5/` — salva progresso de cada etapa no banco
- `app/api/pagbank/checkout` — inicia sessão de pagamento (aceita cupom)

## Fluxo interno
1. Usuário acessa `/criar` → `page.tsx` verifica rascunho no localStorage → oferece retomar ou começar novo
2. `page.tsx` lê `useWizard` → renderiza o Step ativo com `AnimatePresence`
3. Step 2 (História) faz o primeiro `createDraft()` no Supabase e salva dados do casal
4. Steps 3–4 fazem autosave via API ao avançar
5. `WizardShell` envolve steps 1–7 com o layout padrão (header, Ori panel, botões)
6. Step 7 (Checkout) coleta **nome completo + CPF/CNPJ**, aplica cupom se houver, inicia pagamento via PagBank → webhook confirma → redirect para `/dashboard`

## O que falta
- [ ] Tokenização de cartão via PagBank.js (hoje backend rejeita dados raw de cartão)
- [ ] Validação de orientação de foto em StepConstrucaoFotos
- [ ] Preview de embed da música em StepConstrucaoPlaylist
- [ ] Preview ao vivo com fotos reais (hoje exibe placeholder)
- [ ] Feedback visual quando IA termina de gerar (pós-checkout)
- [ ] Recuperação de rascunho do Supabase (hoje só localStorage)

# Criar — Wizard de Criação de Presentes

## O que é
Fluxo conversacional guiado pelo Ori para o criador configurar e publicar um presente digital personalizado.

## Status
🟢 Funcional — wizard completo com 8 steps. Integração com PagBank em testes.

## Arquivos desta pasta
| Arquivo | O que faz | Status |
|---------|-----------|--------|
| `page.tsx` | Entry point do wizard; controla qual step renderizar e recuperação de rascunho | 🟢 |
| `_components/WizardShell.tsx` | Container visual de cada step: fundo, padding, progress bar | 🟢 |
| `_components/WizardHeader.tsx` | Cabeçalho com logo e botão voltar | 🟢 |
| `_components/OriPanel.tsx` | Painel lateral com avatar e fala do Ori | 🟢 |
| `_components/OriChatBubble.tsx` | Balão de fala do Ori (chat-style) | 🟢 |
| `_components/OriTypingIndicator.tsx` | Animação de "Ori digitando..." | 🟢 |
| `_components/UniverseCard.tsx` | Card de seleção de universo (viagem, gamer, etc.) | 🟢 |
| `_components/UserChatBubble.tsx` | Balão de resposta do usuário no chat | 🟢 |
| `_components/steps/StepAbertura.tsx` | Step 0: boas-vindas e apresentação do Ori | 🟢 |
| `_components/steps/StepMomento.tsx` | Step 1: tipo de momento (namoro, amizade, etc.) | 🟢 |
| `_components/steps/StepHistoria.tsx` | Step 2: história do casal (chat conversacional) | 🟢 |
| `_components/steps/StepUniverso.tsx` | Step 3: escolha do universo temático | 🟢 |
| `_components/steps/StepConstrucao.tsx` | Step 4: construção do conteúdo (carta, fotos, etc.) | 🟢 |
| `_components/steps/StepConstrucaoCartas.tsx` | Sub-step: edição da carta personalizada | 🟢 |
| `_components/steps/StepConstrucaoFotos.tsx` | Sub-step: upload de fotos da galeria | 🟢 |
| `_components/steps/StepConstrucaoPlaylist.tsx` | Sub-step: adição de músicas à playlist | 🟢 |
| `_components/steps/StepExpansoes.tsx` | Step 5: módulos extras (jogo, mapa estrelas, proposta) | 🟢 |
| `_components/steps/StepPlano.tsx` | Step 6: escolha do plano (Básico/Completo) | 🟢 |
| `_components/steps/StepCheckout.tsx` | Step 7: pagamento via PagBank | 🟡 Em testes |
| `_components/steps/PreviewVivo.tsx` | Preview ao vivo do presente enquanto o criador edita | 🟢 |
| `_hooks/useWizard.ts` | Estado global do wizard: steps, dados, rascunho em localStorage | 🟢 |

## Depende de
- `lib/supabase/client` — persistência de rascunho no Supabase
- `lib/universos.ts` — configuração dos universos temáticos
- `lib/presente/presenteConfig.ts` — limites por plano
- `hooks/useProfile.ts` — dados do criador para personalizar a conversa
- `hooks/useAstrologia.ts` — cálculo de signos para StepHistoria
- `hooks/useOriReacoes.ts` — frases dinâmicas do Ori por contexto
- `hooks/useConversationFlow.ts` — máquina de estados do chat conversacional
- `app/api/wizard/` — endpoints de geração de conteúdo (carta, linha do tempo, etc.)
- `app/api/pagbank/` — checkout e webhooks de pagamento

## Fluxo
1. Usuário acessa `/criar`
2. Wizard verifica rascunho salvo em localStorage → oferece retomar ou começar novo
3. Step 0 (Abertura) → Step 1 (Momento) → Step 2 (História) → Step 3 (Universo)
4. Step 4 (Construção): carta, fotos, playlist em sub-steps
5. Step 5 (Expansões): módulos opcionais
6. Step 6 (Plano): escolha do tier
7. Step 7 (Checkout): pagamento → webhook PagBank → criação do presente no Supabase
8. Redirect para `/dashboard` após confirmação

## O que falta
- [ ] Integração PagBank em produção (webhook testado só em sandbox)
- [ ] Preview ao vivo com fotos reais (hoje exibe placeholder)
- [ ] Tradução/i18n da interface do wizard
- [ ] Recuperação de rascunho do Supabase (hoje só localStorage)

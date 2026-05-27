# /criar — Wizard de Criação

## O que é
Fluxo guiado em 8 etapas (steps 0–7) onde o criador configura o presente personalizado.
O Ori (mascote) acompanha cada etapa com mensagens e reações contextuais.

> ⚠ **Nota:** O conteúdo original dizia "7 etapas", mas o fluxo real tem 8 steps (0–7).
> Step 0 é a tela de boas-vindas (StepAbertura), não coleta dados — por isso às vezes é
> contado separado. Os steps com dados reais são 1–7.

## Status
🟢 Funcional — todas as etapas persistem via API. PagBank integrado mas ainda em testes de sandbox.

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
| `_components/steps/StepConstrucaoCartas.tsx` | Sub-step — edição das cartas | 🟢 |
| `_components/steps/StepConstrucaoFotos.tsx` | Sub-step — upload de fotos | 🟢 |
| `_components/steps/StepConstrucaoPlaylist.tsx` | Sub-step — adição de músicas | 🟢 |
| `_components/steps/StepExpansoes.tsx` | Step 5 — add-ons opcionais (jogo, mapa estelar, etc.) | 🟢 |
| `_components/steps/StepPlano.tsx` | Step 6 — escolha de plano (Básico/Completo) | 🟢 |
| `_components/steps/StepCheckout.tsx` | Step 7 — pagamento PIX/cartão via PagBank | 🟡 Em testes |
| `_components/steps/PreviewVivo.tsx` | Preview em tempo real enquanto preenche | 🟢 |
| `_hooks/useWizard.ts` | Estado global do wizard — etapa atual, dados, rascunho em localStorage | 🟢 |

> ⚠ **Notas sobre a tabela acima:**
> - `page.tsx` é `'use client'`, não Server Component — não verifica sessão no servidor;
>   a autenticação é feita via middleware global do Next.js.
> - `WizardShell` é o layout visual (wrapper UI), não o controlador de etapas.
>   Quem controla o step ativo e a navegação é `page.tsx` usando `useWizard`.
> - `StepAbertura` (step 0) exibe tela de boas-vindas cinematográfica; NÃO coleta
>   nomes nem datas — apenas avança para o step 1.
> - A ordem dos steps no conteúdo original estava incorreta (Universo como etapa 2,
>   Momento como etapa 4). A ordem real é: Abertura → Momento → História → Universo.

## Depende de
- `lib/presente/wizardData.ts` — schema e tipos de cada etapa
- `lib/universos/index.ts` — lista de universos disponíveis
- `lib/ori/oriReacoes.ts` — mensagens do Ori por etapa
- `lib/presente/presenteConfig.ts` — preços e limites por plano
- `hooks/useProfile.ts` — dados do criador para personalizar a conversa
- `hooks/useAstrologia.ts` — cálculo de signos para StepHistoria
- `hooks/useOriReacoes.ts` — frases dinâmicas do Ori por contexto
- `hooks/useConversationFlow.ts` — lógica do fluxo de conversa com o Ori
- `app/api/wizard/etapa-1-5/` — salva progresso de cada etapa no banco
- `app/api/pagbank/checkout` — inicia sessão de pagamento

## Fluxo interno
1. Usuário acessa `/criar` → `page.tsx` verifica rascunho no localStorage → oferece retomar ou começar novo
2. `page.tsx` lê `useWizard` → renderiza o Step ativo com `AnimatePresence`
3. Step 2 (História) faz o primeiro `createDraft()` no Supabase e salva dados do casal
4. Steps 3–4 fazem autosave via API ao avançar
5. `WizardShell` envolve steps 1–7 com o layout padrão (header, Ori panel, botões)
6. Step 7 (Checkout) finaliza pagamento via PagBank → webhook confirma → redirect para `/dashboard`

> ⚠ **Nota:** O conteúdo original descrevia o fluxo com `WizardShell` lendo `useWizard`
> e controlando steps — isso não acontece. `WizardShell` é passivo (recebe props);
> `page.tsx` é quem orquestra toda a navegação.

## O que falta
- [ ] Integração PagBank em produção (webhook testado só em sandbox)
- [ ] Validação de orientação de foto em StepConstrucaoFotos
- [ ] Preview de embed da música em StepConstrucaoPlaylist
- [ ] Preview ao vivo com fotos reais (hoje exibe placeholder)
- [ ] Feedback visual quando IA termina de gerar (pós-checkout)
- [ ] Recuperação de rascunho do Supabase (hoje só localStorage)

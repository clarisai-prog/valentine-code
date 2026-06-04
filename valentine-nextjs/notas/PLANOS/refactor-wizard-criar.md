# Plano: refatorar o Wizard `/criar` — arquitetura + chat WhatsApp + fluxo + correções

**Data:** 2026-06-02 · **Papel:** criador · **Auditoria do plano:** `notas/PLANOS/AUDITORIA/refactor-wizard-criar.md`

## Context

O wizard de criação (`app/criar`, ~4.574 linhas, 21 arquivos, papel **criador**) cresceu sem disciplina e está estruturalmente bagunçado. A auditoria de estrutura (`notas/PLANOS/AUDITORIA/auditoria-wizard-criar.md`) mapeou: persistência espalhada em 6 lugares com 4 padrões diferentes, dois motores de chat, `StepHistoria` com 783L/11 useEffect, transcript de chat triplicado, tabelas de dados e sub-componentes inline em cada step, números de step mágicos, tipo `WizardData` com dívida v1, um componente órfão e uma README que descreve um produto que não existe mais (cita PagBank — **o provedor é Mercado Pago, único**).

A Carolina quer refatorar **seguindo a lógica de programação** e, ao testar, pediu também: (a) as telas de coleta de dados devem **parecer uma conversa de WhatsApp** (mantendo o Ori como interlocutor, trocando os cards grandes por respostas-rápidas no chat); (b) mover a escolha de **Plano** para o **checkout** (pagamento); (c) **distribuir os 3 upsells** pelas etapas em vez de concentrá-los numa tela; e (d) corrigir 7 bugs/pontos achados no teste.

**Resultado esperado:** um wizard com arquitetura clara (registry de etapas + persistência centralizada + chat unificado + primitivos reutilizáveis), tipos limpos, fluxo reorganizado e os 7 problemas resolvidos — preservando os dados e o contrato de API (URLs Mercado Pago e `/api/presentes` intactos).

## Decisões já fechadas (com a Carolina)
- **Profundidade:** arquitetura completa (registry-driven).
- **Chat:** estilo WhatsApp **mantendo o Ori como interlocutor** (avatar + "digitando"); escolhas viram **quick-replies** dentro do chat (sem os cards-formulário).
- **Alcance do chat:** só as telas de coleta (**Momento, História, Universo**). Construção e pagamento continuam telas de ferramenta.
- **Provedor:** **Mercado Pago é único** — qualquer referência a PagBank é lixo (README).

---

## Arquitetura-alvo

```
app/criar/
  page.tsx                     → router fino: lê o registry e renderiza o step ativo
  _config/steps.ts             → REGISTRY: ordem, componente, persist(), efeitos IA, validação, upsell
  _hooks/
    useWizard.ts               → estado + navegação + rascunho (com correção do delete)
    useWizardPersistence.ts    → TODAS as chamadas que salvam WizardData (createDraft/save/perfil/playlist/cartas/gerar-*)
    useWizardChat.ts           → embrulha useConversationFlow + scroll + persistência de chat_estado + edição/voltar
  _components/
    WizardShell.tsx · WizardHeader.tsx
    ori/    → OriPanel · OriChatBubble · OriTypingIndicator · UserChatBubble
    chat/   → ChatTranscript · ChatComposer · QuickReplies
    fields/ → BirthdayPicker(MM-DD) · DateField · CityField · TextFieldComSkip · Chip · MoodChip · SectionLabel
    steps/
      conversa/   → StepMomento · StepHistoria · StepUniverso  (consomem chat/ + fields/)
      construcao/ → StepConstrucao + Fotos/Playlist/Cartas
  _data/  → tabelas (universos, opções de momento, planos) — hoje inline nos steps
```
- **Plano sai do wizard** (vai pro `/checkout`). **StepExpansoes deixa de existir** como tela única — os 3 upsells passam a aparecer contextualmente (ver Fase 4).
- **Reutilizar o que já existe:** `hooks/useConversationFlow.ts` (motor único), `DELETE /api/presentes/[id]` (recém-criado — para a correção de rascunho), constantes de `lib/presente/presenteConfig.ts`, lógica de preço/cupom já existente em `app/checkout/CheckoutClient.tsx`, hooks `useProfile`/`useAstrologia`/`useOriReacoes`.

---

## Fases de execução (cada uma em commit próprio, typecheck + 97 testes verdes)

### Fase 0 — Quick wins (risco nulo)
- Remover órfão `app/criar/_components/MpBrickContainer.tsx` (150L; vivo é `app/checkout/_components/MpBrickContainer.tsx`).
- Reescrever `app/criar/README.md`: refletir a realidade (Mercado Pago único, sem StepCheckout, `wizardtypes.ts`, plano no checkout). Será atualizada de novo ao fim, mas já paramos de enganar.

### Fase 1 — Fundação: registry + persistência + tipos + correções de estado
- **`_config/steps.ts`**: registry declarativo das etapas (`id`, `Component`, `persist(data, ctx)`, `sideEffects` p/ `gerar-*`, `validate`, `upsell?`). Mata os números mágicos (`step={1..6}`) e os nomes off-by-one dos handlers.
- **`useWizardPersistence.ts`**: centraliza TODA gravação de `WizardData` — absorve os `fetch` crus do `page.tsx` (cartas PATCH, `wizard/etapa-1-5/playlist`, `gerar-linha-do-tempo`, `gerar-destino`) e o `PATCH /api/auth/profile` escondido no `StepHistoria`. `page.tsx` vira router puro. **Preservar mapeamentos:** `addon_jornada`→coluna `addon_jogo`; materialização de signo; upsert da proposta na tabela `propostas` quando há `momento_final_pergunta` (já no PATCH de `presentes/[id]`).
- **Surface de erro:** `wizard.error` passa a ser exibido (hoje é setado e nunca renderizado).
- **Correção #5 (rascunhos múltiplos):** "Começar do zero" passa a **deletar o rascunho antigo** via `DELETE /api/presentes/[id]` (o envelope no localStorage tem o `presenteId`); salvar continua sobrescrevendo o mesmo `id`. Regra: um criador = um rascunho ativo por vez. Órfãos já existentes seguem varridos pelos crons `rascunhos-abandonados`/`limpar-rascunhos`. **Dep.:** esse `DELETE` só existe na branch `refactor/api-remove-rotas-mortas` (ver Branch & rollout).
- **Tipos:** separar `WizardDataV2` (núcleo) de `WizardLegacyCompat` (leitura de presentes antigos); enxugar `DEFAULT_WIZARD` (parar de montar `modulos_ativos` legado); remover `'use client'` de `lib/presente/wizardtypes.ts`.

### Fase 2 — Chat unificado estilo WhatsApp (Momento · História · Universo)
- **`chat/ChatTranscript`**: o transcript hoje triplicado (messages.map → bolhas + `OriTypingIndicator` + bolha de erro) vira 1 componente. `chat/QuickReplies` para respostas rápidas; `chat/ChatComposer` para input de texto.
- **`useWizardChat(stepKey, conversationSteps, {data, update})`**: embrulha `useConversationFlow` + scroll + persistência de `chat_estado` + **edição de respostas anteriores e navegação** (corrige #1). *(`chat_estado` só existe no envelope do localStorage — nenhum schema de API — então reconstruir o chat é seguro p/ o DB; o que importa persistir é `WizardData`, não o transcript.)*
- **`fields/`**: extrair `BirthdayPicker` (MM-DD, elimina os ~120L duplicados do StepHistoria), `DateField`, `CityField` (#7), `TextFieldComSkip`, `Chip`/`MoodChip`/`SectionLabel` (do StepUniverso).
- **Migrar os 3 steps de conversa** para `chat/` + `fields/`: Ori como interlocutor, escolhas como quick-replies. `StepMomento` adota o motor único (`useConversationFlow`); os cards grandes viram quick-replies. **Nota:** o Momento tem ramificação (tipo → subtipo → texto p/ "outro"), então os `conversationSteps` dele são **computados do estado atual** (via `useMemo`, como o StepHistoria já faz) — o motor é linear, a lista é que é condicional.
- **Mover tabelas inline → `_data/`** (universos, opções de momento).
- **Correções de conteúdo/validação embutidas aqui:**
  - **#1 botões/voltar:** ao voltar, a resposta fica **editável** e sempre há ação de avançar/pular (resolve o travamento de hoje).
  - **#2 papéis/voz:** Ori = apresentador/narrador; "você" = criador (dono da conta); "pessoa especial" = destinatário. Padronizar a copy e as frases do Ori.
  - **#3 apelido carinhoso:** decidir destino — **proposta: manter + microcopy explicando** (o apelido aparece para o destinatário na experiência). *Ajustável.*
  - **#4 obrigatórios:** marcar claramente os campos obrigatórios e adicionar microcopy do "por que preencher".
  - **#6 marco zero:** data **não pode ser futura**, exceto quando `momento = pedido_especial/namoro`. Validação no `DateField` da História (o `momento_subtipo` já é conhecido nesse ponto).
  - **#7 cidade:** `CityField` com autocomplete via `datalist` de cidades BR comuns; **texto livre permitido e o valor continua sendo o nome da cidade em string** (a geração do Mapa das Estrelas geocodifica `cidade_encontro` via Nominatim/OSM — não pode virar id opaco). Continua gravando na coluna flat `cidade_encontro`.

### Fase 3 — Plano migra para o checkout
- Tirar `StepPlano` do wizard. Adicionar **seleção de plano** ao `app/checkout/CheckoutClient.tsx` (reusar a tabela `PLANOS` e o resumo de preço — o checkout já calcula subtotal/cupom/total e já lê `plano_tipo`/addons do presente). O seletor faz `PATCH /api/presentes/[id]` do `plano_tipo` antes do pagamento. (Criação do rascunho não exige `plano_tipo` — `presenteCreateSchema` não o pede; fica no default do DB até o checkout.)
- O wizard termina na última etapa de dados e redireciona para `/checkout?presenteId=…` (já é assim; só muda **onde** o plano é escolhido).
- **⚠️ Sequência do `gerar-destino` (auditoria):** hoje dispara em `page.tsx:97` no fim do wizard, mas tem **gate `plano < 2`**. Com o plano indo pro checkout, o disparo precisa **migrar para depois da escolha do plano no checkout** (senão roda com o default 2 e, sendo idempotente, gera destino mesmo se o criador escolher plano 1). `gerar-linha-do-tempo` (sem gate de plano, disparado na História) permanece como está.

### Fase 4 — Distribuir os 3 upsells (dissolver StepExpansoes)
Hoje `StepExpansoes` mostra os 3 em sequência. Distribuir contextualmente (DB cols: `addon_jogo`/`ceu_estelar`/`momento_final`):
- **Jornada Jogável (🎮)** → oferta dentro/ao fim da **Construção** (é feature de experiência).
- **Céu do Primeiro Encontro (🌠)** → junto da **História/Universo** (usa `cidade_encontro` + `marco_zero_data`).
- **Momento Final (💍)** → mini-passo curto após a **História** (usa `momento_tipo` para sugerir a pergunta — reusar `gerarPerguntaDefault`).
- Reaproveitar `PreviewMockup` e os textos do Ori já existentes em `StepExpansoes`. *Mapeamento de posições ajustável.*

---

## Arquivos principais afetados
- **Novos:** `app/criar/_config/steps.ts`; `_hooks/useWizardPersistence.ts`, `_hooks/useWizardChat.ts`; `_components/chat/*`, `_components/fields/*`, `_components/ori/*` (movidos); `_data/*`.
- **Reescritos:** `app/criar/page.tsx` (router fino); `steps/conversa/Step{Momento,Historia,Universo}.tsx`; `lib/presente/wizardtypes.ts` (split de tipos).
- **Movido p/ checkout:** lógica de `StepPlano.tsx` → `app/checkout/CheckoutClient.tsx`.
- **Removidos:** `_components/MpBrickContainer.tsx` (órfão); `steps/StepExpansoes.tsx` (dissolvido); `steps/StepPlano.tsx` (migrado).
- **Inalterados (contrato):** rotas `/api/presentes/*`, `/api/mercadopago/*`, `/api/wizard/etapa-1-5/*`, `/api/gerar-*` — só mudam os **chamadores**, não as URLs.

## Verificação (ponta a ponta)
1. **Tipos/lint:** `tsc --noEmit` e `eslint` — limpos para os arquivos do wizard. (Os 2 erros pré-existentes de `app/p/[slug]` são alheios; **fechar aquele WIP é pré-requisito do `next build` completo**.)
2. **Testes:** `vitest run` — 97 verdes; adicionar testes de unidade para `useWizardPersistence` (mapeamento de campos) e para a validação do marco-zero (#6). **⚠️ `tests/e2e/create.spec.ts` dirige exatamente o fluxo do `/criar` e VAI quebrar** (chat novo, sem StepPlano/StepExpansoes, plano no checkout) → **reescrever** esse e2e para o fluxo novo é parte do escopo. Nenhum teste unitário referencia `wizardtypes`/`useWizard` diretamente, então o split de tipos não deve mexer no vitest.
3. **Smoke manual `npm run dev` em `/criar`:** percorrer Momento→História→Universo→Construção→checkout; **voltar e editar** uma resposta em cada step de conversa (#1); "Começar do zero" e confirmar que **não** sobra rascunho órfão no banco (#5); marco-zero futuro bloqueado fora de pedido de namoro (#6); cidade com autocomplete (#7); escolher plano **no checkout** e pagar (Mercado Pago sandbox).
4. **Dados:** confirmar que um presente criado no fluxo novo grava os mesmos campos de antes (sem regressão grava≠lê — ver preview-inspecao).

## Branch & rollout
- **⚠️ Base da branch:** NÃO partir de `main` — a `main` ainda não tem o `DELETE /api/presentes/[id]` de que a correção #5 depende (vive em `refactor/api-remove-rotas-mortas`, ainda não mergeada). Opções: (a) **mergear os 2 PRs da API primeiro** e então partir de `main` (preferível — histórico limpo), ou (b) criar `refactor/wizard-criar` **a partir de `refactor/api-remove-rotas-mortas`** (stacked). O resto do wizard não depende do refactor de `app/api` (URLs estáveis).
- Commits por fase. PR único ao final, ou PRs por fase se preferir revisar incremental.

## Em aberto (ajustável, não bloqueia)
- **#3**: manter o campo "apelido carinhoso" (com microcopy) ou remover.
- **Fase 4**: posições exatas de cada upsell.
- Granularidade de PR: um PR grande × um por fase.

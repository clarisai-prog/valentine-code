# Auditoria — Wizard de criação (`app/criar`)

**Data:** 2026-06-02 · **Objetivo:** entender a estrutura para **refatorar e organizar**. Papel: **criador** (login próprio → preenche o wizard → gera o presente). Ver [[project_papeis_usuario]]. **Esta auditoria não move nem remove nada** — só mapeia e prioriza.

**Método:** inventário com contagem de linhas; leitura dos arquivos de orquestração (`page.tsx`, `useWizard.ts`, `WizardShell.tsx`, `wizardtypes.ts`); grep de wiring (quem importa o quê, quem usa o chat, quem persiste como); checagem de órfãos e de duplicatas; verificação cruzada da `README.md` contra o código real.

---

## 0. Inventário

**21 arquivos / ~4.574 linhas** em `app/criar`.

| Camada | Arquivos | Linhas |
|---|---|---|
| Orquestração | `page.tsx` (324) · `_hooks/useWizard.ts` (216) | 540 |
| Layout/UI | `WizardShell` (141) · `WizardHeader` (98) · `UniverseCard` (85) | 324 |
| Chat Ori (UI) | `OriPanel` (63) · `OriTypingIndicator` (58) · `OriChatBubble` (54) · `UserChatBubble` (35) | 210 |
| **Steps** | 11 steps + `PreviewVivo` (227) | ~3.350 |
| **Órfão** | `MpBrickContainer` (150) | 150 |

**Tipo central:** `lib/presente/wizardtypes.ts` (`WizardData` + `DEFAULT_WIZARD` + migração v1→v2).
**Hooks compartilhados (em `hooks/`):** `useConversationFlow` (motor de conversa), `useProfile`, `useAstrologia`, `useOriReacoes`.

### Fluxo de telas (TOTAL_STEPS = 6 → 7 telas, 0–6)
`0 Abertura` → `1 Momento` → `2 História` *(primeiro save no DB: `createDraft`)* → `3 Universo` → `4 Construção` *(Fotos · Playlist · Cartas)* → `5 Expansões` → `6 Plano` → **`/checkout`** (rota separada, fora do wizard).

Steps 0–3 são import **eager**; 4–6 são `dynamic()` (reduz bundle inicial). Os steps **conversacionais** (Momento, História, Universo) têm o chat do Ori; os de **formulário** (Construção, Expansões, Plano) não.

---

## A. Código morto / duplicado 🔴

### A1. `_components/MpBrickContainer.tsx` (150L) — **órfão**
- **0 imports** dentro de `app/criar`. O Brick do Mercado Pago vive hoje em `app/checkout/_components/MpBrickContainer.tsx`, importado por `app/checkout/CheckoutClient.tsx`.
- As duas cópias **divergiram** (`diff` ≠) → a do `criar/` é um **fork morto** deixado quando o checkout virou rota própria.
- **Recomendação:** remover. Risco nulo (ninguém no wizard importa).

> Demais componentes verificados estão **vivos**: `PreviewVivo` (usado por `StepConstrucao`), `UniverseCard`, todas as bolhas de chat, `WizardHeader`, `OriPanel`.

---

## B. Documentação podre — `README.md` engana ativamente 🔴

A `app/criar/README.md` descreve um wizard que **não é mais este**. Discrepâncias confirmadas contra o código:

| README diz | Realidade |
|---|---|
| "8 etapas (steps 0–7)" | **7 telas (0–6)**; `TOTAL_STEPS=6` |
| `_components/steps/StepCheckout.tsx` (Step 7) | **não existe** — checkout é a rota `/checkout` |
| "PagBank PIX em produção", "PagBank.js", `app/api/pagbank/checkout` | provedor é **Mercado Pago** (`MpBrickContainer`); **não há** `pagbank` no código |
| depende de `lib/presente/wizardData.ts` | o arquivo é **`wizardtypes.ts`** |
| `app/api/wizard/etapa-1-5/` | URL ok, mas a pasta hoje é `app/api/(criador)/wizard/etapa-1-5/` (route group) |

- **Recomendação:** reescrever a README **como parte do refactor** (ou remover até reescrever) — hoje ela é fonte de erro para quem (humano ou IA) for mexer aqui. É o item de **maior risco/menor esforço**.

---

## C. Persistência espalhada e inconsistente — **alvo principal do refactor** 🟡

`useWizard` expõe 3 caminhos de persistência (`createDraft` POST, `autosave` PATCH debounced 3s, `saveStep` PATCH imediato) — bons. **Mas o `page.tsx` fura o hook** e mistura padrões por handler:

| Handler | Tela | Como persiste |
|---|---|---|
| `handleStep2Next` | 2 História | `createDraft` + `saveStep` + `void fetch('/api/gerar-linha-do-tempo')` |
| `handleStep4Next` ⚠️ | **3 Universo** | `wizard.autosave(...)` |
| `handleStep4ConstrucaoNext` | 4 Construção | **`fetch` cru** PATCH `/api/presentes/${id}` (cartas) + **`fetch` cru** POST `/api/wizard/etapa-1-5/playlist` |
| `handleStep5ExpansoesNext` | 5 Expansões | `saveStep` |
| `handleGoToCheckout` | 6 Plano | `saveStep` + `void fetch('/api/gerar-destino')` |
| `handleForceSave` | qualquer | `saveStep` com um saco grande de campos |

Problemas:
1. **Três estilos** para a mesma coisa (`saveStep` × `autosave` × `fetch` cru). As cartas e a playlist no Step 4 ignoram o hook.
2. **Geração IA embutida** como `void fetch(...).catch(()=>{})` no meio da navegação (engole erro silenciosamente).
3. **Nomes dos handlers desalinhados dos índices:** `handleStep4Next` é da **tela 3**; `handleStep4ConstrucaoNext` é da tela 4. Off-by-one que confunde.
4. **`wizard.error` é setado mas nunca renderizado** — `page.tsx` é o único consumidor do hook e não lê `error` (só passa `saving` aos steps) → falhas de save podem passar silenciosas.

- **Recomendação:** centralizar a persistência por etapa. Ex.: um mapa `stepConfig[n] = { persist(data, ctx), sideEffects }` ou métodos `wizard.persistStep(n)`, deixando o `page.tsx` como **router puro** (renderiza step + chama `persist`/`next`). Mover os `fetch` crus (cartas/playlist) e as gerações IA para esse lugar único. Exibir `error` na UI.

---

## D. Dois motores de conversa (duplicação) 🟡

- `StepHistoria` e `StepUniverso` usam o hook compartilhado **`useConversationFlow`** (`hooks/`, 142L).
- **`StepMomento` tem o seu próprio chat inline** — gerencia `messages`/`isTyping`/`persistChat` na unha (não importa o hook), persistindo em `chat_estado.momento`.
- **Recomendação:** unificar `StepMomento` em `useConversationFlow` (ou extrair o que ele tem de especial pro hook). Hoje há duas implementações do mesmo conceito divergindo.

---

## E. `StepHistoria.tsx` grande demais (783L) 🟡

Concentra responsabilidades demais: parsing de data em sub-estado (`criMes`/`criDia`/`destMes`/`destDia`), pré-preenchimento via `useProfile`, signos via `useAstrologia`, o fluxo de conversa, persistência de `chat_estado`, e **8 `useEffect`** (incluindo auto-avanço). É o arquivo mais difícil de manter do wizard.

- **Recomendação:** extrair (a) um componente de campo de data MM-DD reutilizável (criador + destinatário repetem a lógica), (b) o efeito de persistência de chat, (c) o pré-preenchimento de perfil para um hook. Meta: trazer pra ~300–400L.

---

## F. Dívida de tipos em `WizardData` 🟡

- O tipo mistura **v2 ativo (ETAPA 1–6)** com um bloco grande de **compat v1** (`tipo_presente`, `email_destinatario`, `textos_abertos`, `addon_jogo`, `carta_texto/assinatura`, `proposta`, `modulos_ativos`, `linha_tempo`, `conquistas_personalizadas`). O `DEFAULT_WIZARD` ainda **monta o `modulos_ativos` legado inteiro** que o wizard v2 não usa.
- **`'use client'` no topo de `lib/presente/wizardtypes.ts`** — incomum para um módulo de tipos/constantes em `lib/`; empurra o arquivo pro bundle client. Verificar se é necessário (provavelmente removível).
- **Recomendação:** separar `WizardDataV2` (núcleo) de um `WizardLegacyCompat` (leitura de presentes antigos), enxugar o `DEFAULT_WIZARD`, e avaliar remover o `'use client'`.

---

## G. Reorganização estrutural — veredito: **leve, opcional**

Diferente do `app/api`, aqui **não há route group** e a estrutura (`steps/`, `_components/`, `_hooks/`) já é razoável. Sugestões de baixa prioridade (puro tidy):
- Agrupar a UI de chat em `_components/ori/` (`OriPanel`, `OriChatBubble`, `OriTypingIndicator`, `UserChatBubble`).
- Agrupar os sub-steps de construção em `steps/construcao/` (`StepConstrucao` + `...Fotos/Playlist/Cartas`).

Ganho cosmético; **não** é o que destrava manutenção. O valor real está em **C, D, E, F** (persistência, chat, StepHistoria, tipos) e em **B** (README).

---

## Resumo executivo & ordem sugerida de refactor

| # | Item | Esforço | Risco | Prioridade |
|---|---|---|---|---|
| A1 | Remover `MpBrickContainer` órfão (150L) | trivial | nulo | quick win |
| B | Reescrever/atualizar `README.md` (PagBank→MP, steps 0–6, sem StepCheckout, wizardtypes) | baixo | nulo | **alta** |
| C | Centralizar persistência por etapa + exibir `error` + tirar `fetch` crus de `page.tsx` | médio | médio | **alta** |
| D | Unificar `StepMomento` no `useConversationFlow` | médio | médio | média |
| E | Quebrar `StepHistoria` (783L) em campo-de-data + hooks | médio | baixo | média |
| F | Separar `WizardData` v2 × compat v1; revisar `'use client'` | médio | médio | média |
| G | Reorg leve (`_components/ori/`, `steps/construcao/`) | baixo | baixo | baixa |

**Sequência recomendada:** A1 + B (quick wins, sem risco) → C (maior payoff de manutenção) → E → D → F → (G se sobrar). Cada um em commit próprio, com `typecheck` + 97 testes verdes. **Pré-condição p/ `next build` completo:** fechar o WIP de `app/p/[slug]` (rename pendente, alheio ao wizard).

> Nenhuma ação executada nesta rodada. Relacionado: [[project_api_route_groups]] (mesma metodologia de auditoria), [[project_preview_inspecao]] (o que o wizard gera passa pelo gate de aprovação admin).

# Auditoria full-stack — Wizard `/criar` (código + back + front + plano)

**Data:** 2026-06-02 · **Alvo:** `app/criar` + rotas `/api/(criador|presente|conta)/*` que ele chama + `/checkout`.
**Lentes:** arquitetura/manutenção · segurança · funcionalidade/dados · performance/a11y.
**Método:** leitura do código real (page, useWizard, 3 steps de conversa, useConversationFlow, wizardtypes, apiHandler, auth, presentes POST/PATCH/DELETE, gerar-destino, gerar-linha-do-tempo, auth/profile, rateLimit) **+ validação contra fontes oficiais** (React.dev, Next.js docs v16, W3C WAI). **Só auditoria — nada alterado.**

> Confirma e aprofunda `auditoria-wizard-criar.md` (estrutura) e `refactor-wizard-criar.md` (plano). Severidade: 🔴 corrigir · 🟡 importante · 🟢 ok/confirmado.

---

## Fontes oficiais consultadas
- **React — "You Might Not Need an Effect"** (react.dev/learn/you-might-not-need-an-effect): proíbe (a) estado derivável calculado em Effect, (b) **cadeias de Effects que disparam uns aos outros**, (c) Effect para lógica que é de **evento do usuário**, (d) sincronizar estado com o pai via Effect.
- **React — "Choosing the State Structure"** (react.dev/learn/choosing-the-state-structure): *"If you can calculate some information from props or existing state during rendering, you **should not** put that information into state."* + **"Don't mirror props in state"** (o estado só inicializa no 1º render; mudanças posteriores do pai são ignoradas) + evitar duplicação (uma fonte da verdade).
- **W3C WAI — Forms / Labels** (w3.org/WAI/tutorials/forms/labels): `<label for>` explícito é o requisito; `aria-label`/`aria-labelledby` aceitáveis quando o rótulo é claro pelo contexto; **placeholder não substitui label**.
- **Next.js — Server & Client Components** (nextjs.org/docs, v16.2): *"Once a file is marked with `use client`, **all of its imports and the components it directly renders are included in the client bundle**."*

---

## A. Arquitetura & manutenção

### A1 🟡 `'use client'` em `lib/presente/wizardtypes.ts` (arquivo de tipos)
Confirmado pela doc do Next: a diretiva força o módulo **e tudo que ele importa** para o bundle client e cria uma fronteira server/client num arquivo que é só tipos + `DEFAULT_WIZARD` (constante grande, com bloco legado `modulos_ativos`). Tipos não precisam de runtime; a diretiva é desnecessária e contamina a fronteira.
**Ação:** remover `'use client'`; separar `WizardDataV2` (núcleo) de `WizardLegacyCompat`. → já no plano **Fase 1**. ✅

### A2 🔴 Estado-espelho (controlled inputs com duas fontes da verdade) — **raiz do bug #1**
Padrão repetido nos steps de conversa: existe um `useState` local **além** do campo canônico em `WizardData`, sincronizados na mão no `onKeyDown`/`onBlur`:
- `StepHistoria`: `criMes/criDia/destMes/destDia` inicializados via `useState(() => data.nasc_*.split('-'))` (`StepHistoria.tsx:73-76`) — **exatamente o anti-padrão "Don't mirror props in state"**: o `useState` só lê `data` no 1º render. Ao **voltar** e o `useConversationFlow` restaurar `chat_estado`, os selects de mês/dia **não refletem** o dado restaurado.
- `textInput` (nome, apelido, cidade, como_conheceram) idem: o valor real está em `data.*`, mas a UI lê de `textInput`.

Isso é o que produz "volta mas não edita as respostas". A correção arquitetural é a regra do React: **fonte única = `WizardData`**, inputs derivam dela (`value={data.x}` direto), zero espelho local.
**Ação:** ao extrair `fields/` (Fase 2), banir estado-espelho. Tornar "single source of truth = WizardData" princípio explícito da **Fase 1**.

### A3 🔴 Cadeia de Effects fazendo trabalho de evento — **raiz do bug "trava sem botão"**
`StepMomento` tem 4 Effects em cascata (`StepMomento.tsx:104,117,134,153`): intro → reação ao `tipo` → encerramento ao `isComplete` → `onNext()` após 1200 ms. React proíbe **as duas coisas ao mesmo tempo**: cadeia de Effects que disparam uns aos outros **e** usar Effect para o que é evento (`selecionarTipo` é clique do usuário). `StepHistoria` (3 Effects de auto-avanço, `:225,235,245`) e `StepUniverso` (auto-advance 3s, `:231`) repetem o padrão. A própria base teve que ser "defendida" com `initialSavedChat = useRef(...)` (`StepHistoria.tsx:185`) p/ quebrar o loop — sintoma de arquitetura que briga consigo mesma.
**Ação:** reações/avanço da Ori saem dos Effects e vão para os **event handlers** (clicar opção → empurra mensagem + avança). Effect só para "rodar porque a tela apareceu". → casa com `useWizardChat` da **Fase 2**.

### A4 🟢 Confirmados (já no plano)
Dois motores de chat (StepMomento bespoke × `useConversationFlow`) → unificar (Fase 2). `page.tsx` com 4 padrões de persistência + `fetch` cru + nomes de handler off-by-one + `wizard.error` setado e **nunca renderizado** (`useWizard.ts:213` exposto, `page.tsx` não lê) → centralizar (Fase 1). Órfão `MpBrickContainer` + README citando PagBank → Fase 0.

---

## B. Segurança

### B1 🟢 Autorização (ownership) — correta e consistente
Toda rota de presente faz `getPresenteById` → `if (presente.usuario_id !== user.id) throw errors.forbidden()` (POST/GET/PATCH/DELETE em `presentes/[id]/route.ts`; gerar-destino `:29`; gerar-linha-do-tempo `:39`). `requireUser` usa `auth.getUser()` que **valida o JWT** no servidor Supabase, não `getSession()` (comentário `auth.ts:7-9`). PATCH bloqueia presente já ativado (`:65`). **Server-authoritative:** signo materializado no server (`presentes/route.ts:21-22`, `[id]:74-79`), `plano_tipo` travado em `1|2|3`, gate de `gerar-destino` (plano<2 / módulo / 2 signos) no server (`gerar-destino:39`). Bom padrão.

### B2 🟡 Checkout — amount precisa ser server-authoritative (pré-condição da Fase 3)
Quando o Plano migrar para o `/checkout` (Fase 3), o **valor enviado ao Mercado Pago tem que ser calculado no servidor a partir do `plano_tipo`+addons lidos do DB**, nunca confiado no que o cliente manda. Não é regressão (hoje o plano é salvo via PATCH validado), mas é o ponto onde um erro de design vira fraude de preço. **Tornar critério de aceite da Fase 3.**

### B3 🟡 Rate limit em memória (o próprio arquivo admite)
`lib/helpers/rateLimit.ts:1-10` documenta que em serverless cada lambda tem store próprio → atacante distribuído multiplica o limite. `presentes:create` é 10/min/usuário — combinado com o bug de rascunhos múltiplos (#5), um usuário cria várias linhas dentro do limite. **Não é buraco**, mas reforça que a regra "1 rascunho ativo por criador" deveria ser **server-side** (constraint/checagem), não só `DELETE` client-side.

### B4 🟡 Injeção de prompt + saída de LLM sem sanitização (baixo/médio)
`como_conheceram` (texto livre, até 2000 no schema PATCH) entra **cru** no prompt do Ollama (`gerar-linha-do-tempo:66-77`, `gerar-destino:51-55`). A saída é `JSON.parse` e inserida em `linha_tempo` (`titulo_evento`), depois renderizada na experiência. Não escapa para código, mas texto criado de propósito pode dirigir o LLM a emitir `titulo_evento` arbitrário que fica gravado e exibido. Impacto baixo (o criador só prejudica o próprio presente), mas: **(a)** delimitar o texto do usuário como dado no prompt; **(b)** escapar/validar a saída do LLM na renderização.

### B5 🟢/🟡 PII em localStorage
O envelope `amori:rascunho:v2` guarda **o transcript inteiro** (nomes, cidade, como se conheceram, aniversários) por 30 dias no `localStorage`. Em device compartilhado → exposição. Auditoria confirma que `chat_estado` é **só localStorage** (não vai a schema de API) — então a Fase 2 pode reconstruir o chat sem tocar o DB **e** aproveitar para **não persistir o transcript em texto**, só os campos estruturados. Nota LGPD leve.

### B6 🟢 Nominatim — sem SSRF
`mapa-estrelas:138-140`: host fixo, `cidade` via `encodeURIComponent` na query, `User-Agent` presente conforme política OSM. Sem vetor de SSRF. (O e-mail no UA é intencional pela política do Nominatim.)

---

## C. Funcionalidade & dados

### C1 🔴 #6 confirmado — marco zero aceita data futura
`StepHistoria.tsx:375` é `<input type="date">` **sem `max` e sem validação**. Qualquer data futura passa. Plano #6 cobre (bloquear futuro exceto pedido de namoro) — e o dado de exceção (`momento_subtipo === 'namoro'`) já foi coletado no step anterior, disponível no `WizardData`. ✅

### C2 🔴 #5 confirmado — rascunhos órfãos
`handleNovo` (`page.tsx:34`) só faz `clearDraft()` (localStorage); **nunca apaga a linha no DB**. `createDraft` faz `POST /api/presentes` com nomes placeholder `'_rascunho_'` toda vez que `presenteId` é null (`useWizard.ts:140-144`). Resultado: "começar do zero" deixa lixo. Plano #5 (DELETE no "começar do zero" + varredura por crons) cobre. ✅

### C3 🟡 Corrida de auto-avanço × persistência debounced (risco de perda)
`handleStep4Next` (Universo→Construção, `page.tsx:128`) usa `wizard.autosave` (**debounce 3s**, `useWizard.ts:163`), enquanto o `StepUniverso` **auto-avança em 3s** (`:233`). Janela real onde `config_universo`/`metadados_casal` ainda não chegaram ao DB (ficam no localStorage). Os outros steps usam `saveStep` (imediato). **Ação:** ao centralizar persistência (Fase 1), usar **save imediato na saída do step**, não o debounce, para os dados que o auto-advance pode atropelar.

### C4 🟢 #1 (back-nav travado) — causa-raiz isolada
Ao voltar para a História, `useConversationFlow` restaura `savedChat` com `isComplete=true`; o guard `justCompletedRef` (`StepHistoria.tsx:244`) **suprime** o auto-avanço (correto), mas como o único caminho à frente era esse auto-avanço, **não sobra nenhuma ação visível de "seguir"** → "volta mas trava sem botão". Plano #1 (resposta editável + ação de avançar/pular sempre presente) é a correção certa. Reforça A2/A3.

### C5 🟢 grava≠lê (regressões antigas) — hoje consistentes
`como_conheceram` grava na coluna flat (`handleStep2Next`, `page.tsx:64`) e é lida com fallback duplo em `gerar-linha-do-tempo:52`. `apelido_destinatario` grava no step 2. `cidade_encontro` grava flat e `mapa-estrelas:131` lê flat com fallback jsonb. Sem regressão detectada — manter esses contratos ao migrar os campos para `fields/`.

---

## D. Performance & a11y

### D1 🔴 a11y — inputs de texto/data sem `<label>` (W3C WAI)
Os `<select>` de mês/dia têm `aria-label` ✅, mas os `<input type=text|date>` e `<textarea>` (nome, apelido, cidade, como_conheceram, momento_outro, datas) usam **só `placeholder`** — que **não é label** (WAI Forms). **Ação:** ao extrair `fields/` (Fase 2), todo campo recebe `aria-label` (mínimo aceitável quando o rótulo é claro pelo contexto) ou `<label>` visualmente oculto. Corrige tudo num lugar só.

### D2 🟡 a11y — chat sem live region
As mensagens da Ori aparecem após delay de digitação via `setState`; leitor de tela **não anuncia**. Falta `aria-live="polite"` / `role="log"` na área de mensagens (`StepMomento:326`, `StepHistoria:688`, `StepUniverso:259`). **Ação:** `ChatTranscript` (Fase 2) embrulha a lista num live region.

### D3 🟡 a11y — `prefers-reduced-motion` parcial
`page.tsx` respeita `useReducedMotion` na transição de página ✅, mas as animações `motion.div` por-step (initial/animate em Momento/Historia/Universo) **ignoram** reduced-motion. WCAG 2.3.3 / sintomas vestibulares. **Ação:** as primitivas de `chat/`+`fields/` checam `useReducedMotion`.

### D4 🟡 a11y — contraste a verificar
Texto `--wiz-muted` em `--wiz-input-bg` e os links `text-xs` "pular"/"continuar agora" precisam de ≥4.5:1 (WCAG 1.4.3). Não dá para confirmar sem os hex das CSS vars — **flag para checar** no design tokens (`lib/brand.ts` / globals). Botões desabilitados (opacity-40) são isentos.

### D5 🟢 Perf — bundle razoável
Steps 0–3 eager, 4–6 `dynamic()` ✅. lucide importado por ícone (tree-shake) ✅. framer-motion em todo step é o peso principal; o `'use client'` em wizardtypes (A1) puxa `DEFAULT_WIZARD`+legado p/ o client — o split de tipos da Fase 1 alivia. Escrita do envelope no localStorage a cada update (debounce 50ms, `useWizard.ts:86`) faz `JSON.stringify` de objeto crescente — desprezível nesta escala.

---

## Veredito sobre o plano de refactor

O plano (`refactor-wizard-criar.md`) **está alinhado com as fontes oficiais** — os 4 anti-padrões React/Next que confirmei são exatamente o que o registry + `useWizardChat` + extração de `fields/`/`chat/` dissolvem. Acréscimos a **absorver explicitamente** (não contradizem nada):

| # | Lente | Acréscimo ao plano | Fase |
|---|---|---|---|
| A2 | arquitetura | Banir estado-espelho; **fonte única = WizardData** (inputs derivam de `data.*`) | 1 |
| A3 | arquitetura | Reações/avanço da Ori em **event handlers**, não em cadeia de Effects | 2 |
| B2 | segurança | **Amount server-authoritative** no checkout (calc. do `plano_tipo` no DB) | 3 |
| B4 | segurança | Delimitar texto do usuário no prompt LLM + escapar saída renderizada | 1/4 |
| C3 | dados | **Save imediato** na saída do step (não debounce) p/ não perder Universo no auto-advance | 1 |
| D1–D3 | a11y | `aria-label`/`<label>` em todo campo · `aria-live` no ChatTranscript · `reduced-motion` nas animações de step | 2 |

As restrições de sequência da auditoria anterior continuam valendo: **base da branch ≠ `main`** (precisa do `DELETE /api/presentes/[id]` de `refactor/api-remove-rotas-mortas`) e **`gerar-destino` dispara depois do plano no checkout**. Nenhum achado invalida a arquitetura proposta.

> Relacionado: `auditoria-wizard-criar.md`, `refactor-wizard-criar.md`, `refactor-wizard-criar.md` (auditoria do plano).

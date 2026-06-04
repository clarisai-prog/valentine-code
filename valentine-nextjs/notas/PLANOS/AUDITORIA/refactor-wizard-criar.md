# Auditoria do plano — refatorar o Wizard `/criar`

**Data:** 2026-06-02 · **Plano auditado:** `notas/PLANOS/refactor-wizard-criar.md` · **Objetivo:** garantir que o plano não deixou passar dependências, sequências quebradas ou regressões antes de executar.

**Método:** confronto do plano contra o código real — leitura dos handlers (`page.tsx`, `useWizard`, `presentes/[id]` PATCH, `gerar-destino`, `mapa-estrelas`, `CheckoutClient`), grep de testes, e verificação de em qual branch vivem as rotas das quais o plano depende.

---

## Achados

### 1. 🔴 Base da branch: `main` não tem o `DELETE /api/presentes/[id]`
- A correção #5 (apagar rascunho antigo ao "começar do zero") usa `DELETE /api/presentes/[id]`. Esse handler **não existe na `main`** (`git show main:…` → 0 ocorrências de `export const DELETE`); foi criado agora em `refactor/api-remove-rotas-mortas` (não mergeada).
- **Risco:** plano dizia "branch a partir de `main`" → a correção #5 não compilaria/funcionaria.
- **Correção no plano:** branch parte de `refactor/api-remove-rotas-mortas` (stacked) **ou** mergear os 2 PRs da API antes de iniciar.

### 2. 🔴 Sequência do `gerar-destino` quebra com o Plano indo pro checkout
- `gerar-destino` tem **gate `plano < 2`** (`route.ts:36-40`) e hoje é disparado em `app/criar/page.tsx:97` no fim do wizard, **depois** de o plano ser salvo.
- Com o Plano migrando para o checkout, no fim do wizard o `plano_tipo` ainda é o **default (2)**. O disparo rodaria cedo demais e, como é **idempotente** (`if (presente.destino_resultado) return ja_existe`), geraria o destino mesmo que o criador depois escolha plano 1.
- **Correção no plano:** mover o disparo do `gerar-destino` para **depois da escolha do plano no checkout**. `gerar-linha-do-tempo` (sem gate de plano) fica onde está (História).

### 3. 🟡 `#7` cidade: a geocodificação é Nominatim/OSM, não há dataset local
- `mapa-estrelas/route.ts:131-139` lê `cidade_encontro` e **geocodifica via `nominatim.openstreetmap.org`** em runtime (fallback São Paulo). Não existe dataset local de cidades no repo.
- **Risco:** se o `CityField` passar a gravar um id/opção em vez do nome da cidade, quebra a geração do Mapa das Estrelas.
- **Correção no plano:** `CityField` = `datalist` (sugestões) com **texto livre permitido**; o valor persistido continua o **nome da cidade em string**, na coluna flat `cidade_encontro`.

### 4. 🟡 Existe `tests/e2e/create.spec.ts` dirigindo o fluxo do `/criar`
- O grep de testes achou `tests/e2e/create.spec.ts` — e2e que percorre exatamente as telas que serão reescritas (chat novo, sem StepPlano/StepExpansoes, plano no checkout).
- **Risco:** o plano só falava em "adicionar testes"; esse e2e **vai quebrar**.
- **Correção no plano:** **reescrever `create.spec.ts`** para o fluxo novo entra no escopo da verificação.

### 5. ✅ `chat_estado` é só localStorage — reconstruir o chat é seguro p/ o DB
- `chat_estado` aparece **apenas** em `lib/presente/wizardtypes.ts` (tipo + `DEFAULT_WIZARD`); **não** está em `presenteCreateSchema` nem no `PatchSchema` de `presentes/[id]`. Vive só no envelope do rascunho em localStorage.
- **Implicação:** mudar a estrutura do chat não toca o banco. O que precisa ser persistido no DB são os campos de `WizardData`, não o transcript.

### 6. ✅ Criação do rascunho não exige `plano_tipo`; Momento é ramificado
- `presentes` POST usa `presenteCreateSchema.parse` e o `createDraft` atual manda só `nome_criador`/`nome_destinatario`/`schema_version` — logo **mover o Plano pro checkout não quebra a criação** (o `plano_tipo` fica no default do DB até o checkout).
- O `StepMomento` tem ramificação (tipo → subtipo → texto p/ "outro"); como `useConversationFlow` é linear, os `conversationSteps` dele devem ser **computados do estado** via `useMemo` (padrão que o `StepHistoria` já usa). Não é bloqueio, é nota de implementação.

---

## Veredito
Plano **aprovável após incorporar 1–4** (já incorporados no `notas/PLANOS/refactor-wizard-criar.md`, marcados ⚠️). 5 e 6 são confirmações que **reduzem risco** (chat rebuild é DB-safe; criação não regride). Nenhum achado invalida a arquitetura proposta — todos são dependências de ordem/sequência e pontos de fidelidade de dados.

> Relacionado: `auditoria-wizard-criar.md` (auditoria de estrutura que originou o plano), `auditoria-api-duplicadas.md` (origem do `DELETE /api/presentes/[id]`), preview-inspecao (regressão grava≠lê).

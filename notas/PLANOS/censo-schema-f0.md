# Censo F0 — Readers/Writers por campo (refatoração de schema)

> Saída da **F0** do plano `refatoracao-schema-fonte-unica.md`. Mapeamento real
> (grep no código) de quem **lê** e quem **escreve** cada família de campo.
> Base para os Migrate/Drop não quebrarem consumidores esquecidos.
> Data: 2026-06-02 · Verificado contra o código.

## 0. Correções de premissas (vs. plano/auditoria)

- ✅ **Admin route NÃO é writer amplo.** `app/api/admin/projetos/[id]/route.ts` tem `patchSchema = z.object({ status_ativo }).strict()` — o PATCH só muda `status_ativo`. O `select` da L18 (~50 colunas, inclui legado v1) é **read-only** (exibição no inspetor admin). → Corrige o Gap G4. Impacto: admin é **reader de F10** (drop quebraria o select), **não** writer de F1/F2/F4/F5.
- ✅ **Whitelist: 4 lugares = 3 contratos.** `unlock.select` ↔ `loadPresenteData` = mesmo contrato (unificado em `lib/presente/colunasUnlock.ts`). `unlockSchema` = espelho Zod (agora com guard de drift em compile-time). Admin `select` = superset proposital (não compartilha).
- ✅ **`loadPresenteRaw` divergia do unlock:** retornava `respostas_pergunta: null` fixo → inspetor nunca via a resposta. **Corrigido na F0** (passa a carregar a tabela como o unlock).

## 1. Whitelist do contrato (FEITO na F0)

| Lugar | Antes | Depois |
|---|---|---|
| `unlock/route.ts` | select literal (30 col) | `SELECT_UNLOCK` (contrato + `expira_em`) |
| `loadPresenteData.ts` | `PRESENTE_COLUMNS` literal (31 col) | `SELECT_INSPECAO` (contrato + `link_hash`/`created_at`) |
| `unlockSchema.ts` | chaves manuais | + guard `_CoberturaContrato` (drift = erro tsc) |
| `admin/projetos/[id]` select | ~50 col (superset) | inalterado (consumidor de F10) |

Fonte única: `lib/presente/colunasUnlock.ts` (`COLUNAS_CONTRATO` = 29 colunas).

## 2. Famílias — writers e readers reais

### B — Cartas (F1) · canônico = v2 `carta_abertura_texto`/`carta_final_texto` (+assinatura)
- **Semântica confirmada:** v1 `carta_texto` = *abertura*; v2 separou abertura+final. (`wizardtypes.ts:183` migra `carta_texto → carta_abertura_texto`.)
- **Writers que JÁ gravam v2 (ok):** wizard `StepConstrucaoCartas.tsx`, `useWizardPersistence.ts`, `ReviewEditor.tsx`, rotas `presentes/[id]/route.ts` + `revisar/route.ts` (aceitam v2 no Zod).
- **⚠️ Writers que ainda gravam v1 (consertar em F1):**
  - `app/dashboard/_components/PersonalizarDrawer.tsx:101` → grava abertura em **`carta_texto`** (v1!) e final em `carta_final_texto` (v2). Split bug.
  - `app/api/(presente)/presentes/[id]/personalizar/route.ts` → Zod aceita `carta_texto`+`carta_assinatura` (v1) e `carta_final_texto` (v2), mas **NÃO** `carta_abertura_texto`. Precisa aceitar v2.
  - `presentes/[id]/route.ts` aceita ambos (v1+v2) — remover v1.
- **Readers:** `normalize.ts:170/351` (`carta_abertura_texto || carta_texto`); admin select (display).

### A — História escalar (F2) · canônico = colunas flat `como_conheceram`/`cidade_encontro`
- **Writers:** wizard `StepHistoria.tsx`/`CityField.tsx` → `useWizardPersistence.ts`; rotas `presentes/[id]/route.ts`, `revisar/route.ts`.
- **Readers (cidade tem fonte dupla própria):** `normalize.ts:206-226` (flat com fallback jsonb); `mapa-estrelas/route.ts` (lê `cidade_encontro`); `gerar-linha-do-tempo`/`sugestao-carta` (lêem `como_conheceram` com fallback jsonb); `StepUniverso`, `UpsellPreview` (display).
- **Nota:** wizard já grava flat; o jsonb (`textos_abertos.como_conheceram`, `metadados_casal.cidade_encontro`) é resíduo a parar de escrever + dropar (F10).

### D — Perfil do casal (F3) · canônico = `metadados_casal.{hobbies,personalidades,estilo_ambiente}`
- **Writer:** `app/criar/_components/steps/StepUniverso.tsx:66-75` (wizard grava personalidades/hobbies/[key]). **O perfil É coletado.**
- **Bug (R3/família D):** `normalize.ts:342` **hardcoda** `personalidades:[], hobbies:[]` → o perfil **nunca** chega ao ctx nem aos prompts. F3 = mapear + `track()` + injetar nos prompts (`gerar-linha-do-tempo`, `sugestao-carta`, `gerar-conquistas`, `gerar-destino` — hoje só `como_conheceram`).

### C — Add-ons/módulos (F4, pós-router) · canônico = `addon_jogo` (coluna); toggles → `modulos_ativos`
- **`addon_jogo` (coluna real):** lida em `checkout/page.tsx`, `dashboard/route.ts`, `usePresentes.ts`. Setada na compra do add-on (fluxo pagamento).
- **`modulos_ativos` (writers):** `wizard/etapa-1-5/modulos/route.ts:90`, `carta-final/route.ts:37` (via `updatePresente`).
- **Backfill:** `addon_jogo = addon_jogo OR (modulos_ativos->>'jogo')::bool`.
- **⚠️ Risco E2:** `normalize.ts:377` hardcoda `jogo.ativo:false`; calcular de verdade LIGA a `TelaJogo` no router — só após router estável.
- **Fantasma:** `/api/jogo/estado` lê `meta.jogo_favorito` (inexistente) — remover.

### E — Datas/momento (F5) · canônico = v2 `momento_tipo/subtipo/outro_texto` + `marco_zero_data`
- **Create grava v2:** `presentes/route.ts:25` (`momento_tipo`), `StepMomento.tsx`.
- **Edit aceita v1+v2:** `presentes/[id]/route.ts` Zod tem `data_especial`+`data_especial_tipo` (enum v1) **e** `momento_tipo/subtipo`.
- **⚠️ G3 — acoplamento crítico:** `lib/presente/contador.ts` é keyed pelo **vocabulário v1** (`tornamos_casal`/`aniversario_casamento`/…) e alimenta a TelaContador. F5 precisa **traduzir momento_* → vocabulário do contador** antes de aposentar `data_especial`.

### F — Linha do tempo (F6) · FEITO ✅
- `data_marco` `date → text` (migration 029); gerador checa erro de delete/insert (era falha silenciosa). Writers: `gerar-linha-do-tempo`, `wizard/etapa-1-5/linha-do-tempo`, `personalizar`.

### H — Resposta da pessoa (F7) · canônico = **decidir** (`propostas` vs `respostas_pergunta`)
- **Writer A:** `proposta/[id]/route.ts:48` → `propostas.{resposta,respondida_em,foi_respondida}` (sim/não).
- **Writer B:** `respostas/route.ts` → `respostas_pergunta` (genérica sim_nao/texto_livre/multipla_escolha).
- **Reader:** `unlock` lê as DUAS (`proposta` + `respostas_pergunta`). Recomendação: canônica = `propostas` (escopo atual é sim/não).

## 3. Sites de escrita em `presentes` (referência)
Wizard/edição (relevantes ao schema): `wizard/etapa-1-5/{carta-final,modulos,linha-do-tempo,conquistas,playlist,proposta}`, `presentes/[id]/{route,personalizar,revisar}`, `presentes/route.ts`, `presenteRepository.ts`.
Operacionais (não tocam as famílias): `jogo/progresso`, `mapa-estrelas`, `mercadopago/checkout`, `pagamentos/*`, `mensagens`, `email-destinatario`, `crons/aniversario`, `admin/{pagamentos,users}`, `proposta/[id]`, `respostas`.

## 4. Ordem segura (sem acesso ao DB nesta sessão)
Para cada família: **(1)** writer canonicaliza (forward-safe) + **(2)** migration de backfill [usuária aplica] → só **(3)** estreitar a leitura (remover fallback) **depois** do backfill confirmado. Golden-master (`normalize.golden.test.ts`) pega regressão de shape; o fixture *legado v1* congela o fallback que será removido (diff intencional).

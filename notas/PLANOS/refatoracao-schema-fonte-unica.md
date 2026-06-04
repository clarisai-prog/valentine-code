# Plano: Refatoração de Schema — Fonte Única por Campo + Contrato Canônico

> Aprovado 2026-06-02 · **Revisado pós-auditoria** (`AUDITORIA/refatoracao-schema-fonte-unica.md`) · Relacionado: `AUDITORIA/inspecao-dados-musica.md`, [[project_preview_inspecao]]

## Context

Os dados do `/criar` estão espalhados em **3 padrões** (colunas flat + jsonb + tabelas-filhas), acumulados numa evolução v1→v2, com **duplicação** (mesma info em flat E jsonb), **colunas legadas** (v1+v2), **flags em dois lugares**, **info enterrada em jsonb** e **um tipo de coluna incompatível com a feature**. Daí a família de bugs "grava ≠ lê" que o inspecionar pegou (R3/R4/R5) e o bug confirmado da linha do tempo.

Esses dados precisam **conversar** com vários consumidores (3 codebases):
- **valentine-nextjs** — wizard, DB, **geração por IA** (cartas/linha do tempo/conquistas/destino) e a **experiência atual** (`app/p/[slug]/_components/Templates_Universos/*`).
- **love-game** (iframe, início) — Phaser; conteúdo **estático por universo** (`public/assets/temas/<u>/conteudo.json`).
- **/app** (scroll/GSAP, depois do jogo) — hoje **100% estático**.

**O contrato canônico já existe:** `POST /api/presente/unlock` → `{ presente, fotos, playlist, linha_tempo, conquistas, proposta, respostas_pergunta }` → `normalizePresente` → `PresenteContext`. É o que o inspecionar valida. **Mas a whitelist de colunas está duplicada em ≥4 lugares** (`unlock`, `loadPresenteData.ts`, `unlockSchema.ts` **e o `select` gigante do admin route**) + `/api/jogo/estado` lê um campo fantasma (`meta.jogo_favorito`).

**Decisões fechadas:** `/app` = protótipo (não wira agora) e jogo = tema-por-universo (sem gerador agora). Ambos são **consumidores FUTUROS do mesmo contrato** → deixar a fonte de verdade e o contrato impecáveis pra eles plugarem depois.

**Objetivo:** uma única fonte de verdade por campo; um contrato canônico; prompts da IA enriquecidos com o perfil (hobbies/personalidades/estilo); corrigir os bugs — via migração segura, **sem quebrar nada**.

## ⛔ Pré-requisitos / Blockers (P0 — antes de QUALQUER migration)
- **B1 — o repo não typecheck.** 2 erros de WIP: `TemplateRouter_universo.tsx:4` (`./templates/MvpExperience`) e `Fechadura_slug.tsx:4` (`TelaDesbloqueioPage`) — módulos deletados no move de `app/p/[slug]`. Religar os imports pro novo `Templates_Universos/` **antes** (senão tsc/testes/golden-master não rodam).
- **B2 — golden-master ≠ seed.** O `seed-presente-teste.mjs` escreve em PROD e exige service key → não é fixture. Golden-master = **JSON estático offline** (payloads capturados do `unlock`) alimentando `normalizePresente`.
- **B3 — pipeline de ops.** Migrations + `supabase gen types` + baseline do inspecionar dependem de acesso ao banco; `.env.local` é placeholder e `db-types` foi editada à mão. Definir: a usuária aplica as migrations e como regenerar `db-types`.
- **Exceção:** **F6 (linha do tempo)** não depende dos blockers → pode ser a 1ª entrega.

## Princípios (como garantimos que NADA quebra)

1. **Expand → Migrate → Contract.** **Modelo de deploy aqui = atômico (Vercel), sem versões concorrentes.** Logo o que importa: **backfill SEMPRE antes de trocar a leitura; manter colunas/chaves antigas até confirmar; o dual-write serve só pra sobreviver a rollback.** (refs: [Prisma Data Guide](https://www.prisma.io/dataguide/types/relational/expand-and-contract-pattern), [Xata/pgroll](https://xata.io/blog/pgroll-expand-contract))
2. **Canônico por tipo:** escalar → coluna flat; lista/aberto → jsonb **rastreado**; add-on pago → `addon_*`; toggle → `modulos_ativos`.
3. **Inspecionar = rede de regressão.** Report de TODOS os presentes antes/depois de cada fase. **Regra de ouro: nenhum campo regride OK → Ausente.**
4. **Golden-master = fixtures JSON estáticas offline** (não o seed) → `normalizePresente` (snapshot de `ctx`+`report`).
5. **Contrato (`PresenteContext` + payload do unlock) NÃO muda de shape.** Exceção isolada: F8 (galeria).
6. **Backfill com DESEMPATE (não `coalesce` cego).** Auditar divergências reais primeiro; quando v1 e v2 (ou flat e jsonb) estiverem ambos preenchidos e divergentes, desempatar por `updated_at`/`schema_version`.
7. **Migrations aditivas primeiro; drops por último e isolados.** `db-types` regenerado após cada uma. Ops = a usuária aplica.

## Decisões de canônico (recomendadas — CONFIRMAR)

| Família | Fonte única recomendada | Aposenta |
|---|---|---|
| Cartas (B) | v2: `carta_abertura_texto/assinatura` + `carta_final_texto/assinatura` | v1: `carta_texto`, `carta_assinatura` |
| História escalar (A) | colunas flat `como_conheceram`, `cidade_encontro` | chaves homônimas em `textos_abertos`/`metadados_casal` |
| Perfil do casal (D) | jsonb `metadados_casal` (`hobbies`/`personalidades`/`estilo_ambiente`) — **rastreado + injetado nos prompts** | — |
| Add-ons pagos (C) | colunas `addon_jogo`, `addon_ceu_estelar`, `addon_momento_final` | `modulos_ativos.jogo` |
| Toggles livres | jsonb `modulos_ativos` (`modo_destino`) | — |
| Datas/momento (E) | v2 `momento_tipo/subtipo/outro_texto` + `marco_zero_data` — **com mapa p/ o vocabulário do contador** | v1 `data_especial*` |
| Linha do tempo (F) | `linha_tempo.data_marco` → **`text`** | tipo `date` |
| **Resposta da pessoa (H)** | ✅ **RECLASSIFICADO: não é duplicação.** `propostas` (Momento Final sim/não) e `respostas_pergunta` (pergunta_personalizada) são features DISTINTAS e mutuamente exclusivas. `normalize` usa `propostas`. | — (nenhuma; não dropar) |

## Progresso (2026-06-02)
- ✅ **B1** — imports do `app/p/[slug]` religados (`TemplateRouter`→`Templates_Universos/MvpExperience`; `Fechadura`→`TelaDesbloqueio_client`); `tsc` verde.
- ✅ **F6** — migration `029` (data_marco date→text) escrita [aplicar no DB] + gerador checa erro de delete/insert + count real.
- ✅ **F0** — whitelist única `lib/presente/colunasUnlock.ts` (unlock+loadPresenteData), guard de drift no Zod, `loadPresenteRaw` agora carrega `respostas_pergunta`, golden-master `__tests__/lib/normalize.golden.test.ts` (4 fixtures), censo em `censo-schema-f0.md`. Suíte: 126 testes verdes.
- ✅ **F1 (writers + backfill)** — migration `030` (backfill `carta_abertura_texto/assinatura ← carta_texto/assinatura`, não-destrutivo + diagnóstico de divergência) [aplicar no DB]; writers canonicalizados p/ v2: `PersonalizarDrawer` (lê v2 c/ fallback v1, grava `carta_abertura_texto`), `personalizar/route.ts` (aceita v2+legado, grava só v2), `presentes/[id]/route.ts` (mapeia v1→v2, nunca persiste v1). **Read-switch (remover `|| carta_texto` no normalize) ADIADO** até você aplicar a 030 + auditar divergências (princípio #6).
- ✅ **F2 (flat-first + backfill)** — migration `031` (backfill `como_conheceram`/`cidade_encontro` flat ← jsonb, não-destrutivo) [aplicar no DB]; `normalize` lê flat-first (mantém fallback jsonb); leitores alinhados: `gerar-linha-do-tempo`, `mapa-estrelas`, e **fix do `sugestao-carta`** (lia só jsonb → vinha vazio p/ presentes do wizard). Snapshots golden atualizados (só rótulos). Remoção do fallback jsonb = F10.
- ✅ **F3 (expor perfil + IA)** — SEM migration (o perfil já era gravado certo em `metadados_casal`). `normalize` mapeia `personalidades`/`hobbies`/`estiloAmbiente` no ctx (era hardcoded `[]`) + `track('universo.perfil')`; `context.tsx` ganhou `estiloAmbiente?`; novo helper `lib/presente/perfilCasal.ts` (id→label) injeta o perfil nos prompts de `gerar-linha-do-tempo`, `sugestao-carta`, `gerar-destino`. (Não há rota `gerar-conquistas` de IA — conquistas são CRUD.) +5 testes (`perfilCasal.test.ts`). Snapshots aditivos.
- ✅ **F5 (data_especial morto)** — investigação reclassificou a G3: o `data_especial*` (v1) é **legado morto** — wizard usa `momento_*` (v2); a experiência **não lê** `data_especial` (o `TelaContador` hardcoda `'tornamos_casal'`, não lê o tipo do presente). Removida a aceitação morta de `data_especial/_tipo/_motivo` no `presentes/[id]/route.ts`. SEM backfill (mapa v1→v2 é semântico/ambíguo e nada lê `momento_tipo` de presente antigo). Drop das colunas = F10. **Pendência de FEATURE (fora do schema):** fazer o `TelaContador` ler `momento_tipo` do presente (hoje hardcoded).
- ✅ **F4 (jogo — gate canônico, sem ligar tela)** — investigação: `modulos_ativos.jogo` **nunca é escrito** (phantom) → `addon_jogo` já é fonte única; SEM migration. `/jogo/estado` está correto (`jogo_favorito` é campo real de `MetadadosCasal`, não phantom). `normalize` agora **rastreia `extras.jogo`** (via `addon_jogo`, inspecionável) mantendo `ativo:false`; comentário stale do `TelaJogo` corrigido (`modulos_ativos.jogo`→`addon_jogo`). **Ativar a TelaJogo = Etapa 3 da integração iframe** (love-game PENDENCIAS) — adiado p/ não gerar retrabalho.
- ✅ **F7 (família H — RECLASSIFICADA)** — não é duplicação: `propostas` (Momento Final sim/não, usado pelo `normalize`) e `respostas_pergunta` (feature `pergunta_personalizada`, formatos genéricos) são DISTINTAS e mutuamente exclusivas (`modulos/route.ts:80`). `/api/respostas` **sem chamador** → `pergunta_personalizada` está meio-cabeada (gap de FEATURE, não schema). SEM drop/unificação; só comentário-guarda no `normalize`. **Nada a dropar na F10 pela família H.**
- ✅ **F9 (guarda de prontidão)** — `obrigatoriosPara(universo)` (base + `musica→playlist.items`); `statusGeral` agora rebaixa p/ `parcial` com **obrigatório ausente** (R1: presente vazio era `valido`); novo `report.prontoParaPublicar` (selo separado de `contratoOk`); `ValidationBadge` mostra o selo. +4 testes. **Sem gate de publicação dependente de `statusGeral`** (só display) → nada quebra. SEM migration.
- ✅ **Migrations 029/030/031 APLICADAS** no banco de produção (2026-06-02). Diagnóstico de divergências: **0/0/0** (cartas/como/cidade) → backfill limpo e completo.
- ✅ **Read-switches** — fallbacks removidos no `normalize` (carta lê só `carta_abertura_texto`; história lê só as colunas flat). Fixtures/testes atualizados p/ o estado pós-migração. 135 testes verdes.
- ✅ **F10 (código)** — legado removido dos selects/schemas: `colunasUnlock` (tira `carta_texto`), `unlock/route` (interface+safePresente), `unlockSchema`, `admin/projetos/[id]` select (tira `carta_texto/carta_assinatura/data_especial*`). Migration **`032`** de drop escrita (colunas v1 + chaves jsonb de história). ⛔ **Rodar a 032 SÓ depois do deploy do código** (senão selects antigos quebram).

## Fases

> Ordem de execução: **P0 (B1) → F6 → F0 → F1/F2/F3 → F5 → F4 → F7 → F9 → (F8 opcional) → F10.**

### F0 — Censo completo + contrato único + rede de segurança (sem mudar dado)
- **Censo de TODOS os readers/writers por campo** (não só 4 writers). Inclui obrigatoriamente: `admin/projetos/[id]/route.ts` (editor amplo), `dashboard/_components/PersonalizarDrawer.tsx`, `dashboard/revisar/[id]/_components/ReviewEditor.tsx`, `mapa-estrelas/route.ts`, `lib/presente/contador.ts`, `wizard/etapa-1-5/{modulos,carta-final,proposta}`, `loadPresenteData.ts`, `sugestao-carta`, `gerar-*`. Saída = planilha "campo → todos os writers → leitor".
- **Whitelist única** (`lib/presente/colunasUnlock.ts`) cobrindo os **≥4 lugares** (`unlock`, `loadPresenteData`, `unlockSchema`, `select` do admin route).
- **Golden-master** = fixtures JSON estáticas (vazio, completo, legado v1, com add-ons) → snapshot `ctx`/`report`.
- **Baseline** read-only do report do inspecionar em todos os presentes (quando houver acesso ao DB).

### F1 — Cartas → v2 (família B / R4)
- Expand: backfill `carta_abertura_texto` ← `carta_texto` (com desempate `updated_at`, não coalesce cego) + assinatura.
- Migrate: `normalize` lê só v2; **TODOS** os writers gravam v2 → `personalizar` (escreve v1 `carta_texto`, L51), **`PersonalizarDrawer`** (dashboard) e **`admin/projetos/[id]/route`**.

### F2 — História escalar → flat (família A / R5)
- Expand: backfill `como_conheceram`/`cidade_encontro` flat ← jsonb (com desempate).
- Migrate: `normalize` lê só flat (remove fallback jsonb, `normalize.ts:206-226`); alinhar **todos** os leitores/escritores: wizard (`StepHistoria`, `useWizardPersistence`), **`ReviewEditor`**, **`mapa-estrelas`** (lê cidade), **admin route**, `revisar`.

### F3 — Perfil do casal: expor + ALIMENTAR a IA (família D / R3 + pedido)
- `normalize` mapeia `metadados_casal` → `ctx.universo.personalidades/hobbies` (hoje hardcoded `[]`, `normalize.ts:342`) + `estilo_ambiente`; adiciona `track()` na matriz.
- **Injetar o perfil nos prompts**: `gerar-linha-do-tempo`, `wizard/sugestao-carta`, `gerar-conquistas`, `gerar-destino` passam a incluir hobbies/personalidades/estilo (hoje só `como_conheceram`). Esses lêem `metadados_casal` **direto da row** (independe do ctx).

### F4 — Add-ons/módulos padronizados (família C) — ⚠️ pós-router estável
- Expand: backfill `addon_jogo = addon_jogo OR (modulos_ativos->>'jogo')::bool`.
- Migrate: gate lê `addon_jogo`; writers `wizard/etapa-1-5/{modulos,carta-final}` e admin alinhados; `modulos_ativos` fica só p/ `modo_destino`.
- **Corrigir `/api/jogo/estado`**: remover o fantasma `meta.jogo_favorito`; ler campos reais.
- ⚠️ **`normalize` calcular `extras.jogo.ativo` de verdade (hoje hardcoded `false`, `:377`) LIGA a `TelaJogo`** — só fazer **depois** do router (`MvpExperience`) estável (ver B1), senão expõe tela meio-pronta.

### F5 — Datas/momento → v2 + CONTADOR (família E) — ⚠️ data_especial NÃO é puro legado
- **`lib/presente/contador.ts` é keyed pelo vocabulário v1** (`tornamos_casal`/`aniversario_casamento`/`data_especial`/`pedido_namoro`/`pedido_casamento`/`pos_sim`) e alimenta a TelaContador.
- Expand: backfill `momento_*` ← `data_especial*`. Migrate: writers/leitores usam v2 + `marco_zero_data`; **criar o mapa `momento_* → vocabulário do contador`** e migrar `contador.ts`/TelaContador junto (senão o texto do contador quebra).

### F6 — Linha do tempo: tipo + bug do gerador (família F) — ✅ 1ª entrega (independe dos blockers)
- **Migration `029`:** `alter table linha_tempo alter column data_marco type text using to_char(data_marco,'YYYY-MM-DD')` (preserva dados; tabela minúscula → lock irrelevante). (ref: [USING clause](https://echobind.com/post/safely-alter-postgres-columns-with-using))
- **`gerar-linha-do-tempo`:** checar `error` do `delete`/`insert` (hoje L113-114 ignoram → falha silenciosa); não logar sucesso/`gerado:true` sem inserir; reportar count real.

### F7 — Resposta da pessoa (família H — NOVA)
- A resposta vive em 2 tabelas: `propostas.resposta`/`foi_respondida` (sim/não) **e** `respostas_pergunta` (genérica `sim_nao`/`texto_livre`/`multipla_escolha`, escrita por `respostas/route.ts`). `unlock` lê as duas.
- Escolher a canônica + alinhar `unlock`, `normalize`, `user/export`, `proposta/[id]`, `respostas/route`. (Decisão de produto: sim/não é o escopo atual → provável canônica = `propostas`.)

### F8 — Galeria preserva legenda/ordem (família G / R6) — CAUTELOSA (muda contrato)
- `normalize` ordena por `ordem` + carrega `legenda` → muda `ctx.galeria.fotos` de `string[]` → `{url,legenda,ordem}[]`. Afeta telas + futuros consumidores. **Default: adiar** (sub-fase isolada e aprovada).

### F9 — Inspecionar vira "guarda de prontidão" (R1/R2)
- `statusGeral` reprova com **obrigatório ausente** (hoje só `vazio`/`descartado`, `:401`). **Obrigatórios por universo** (ex.: `musica` exige `playlist.items`). Selos "Contrato OK" × "Pronto para publicar". Matriz completa (campos da F3).

### F10 — Contract: dropar legado (só após produção estável)
- Drops: `carta_texto`/`carta_assinatura`, `data_especial*` (só após F5+contador), chaves jsonb duplicadas, `modulos_ativos.jogo`, e a tabela perdedora da família H. Migration separada/reversível, após N dias estável + backfill confirmado.

## Arquivos (núcleo) — pegada real
- **Banco:** `supabase/migrations/029_*…` (029=F6; demais por fase; drops na F10); `lib/db-types.ts` regenerado.
- **Contrato/motor:** `lib/presente/normalize.ts`, `inspection.ts`, `unlockSchema.ts`, `loadPresenteData.ts`, novo `lib/presente/colunasUnlock.ts`; `app/api/(presente)/presente/unlock/route.ts`.
- **Editores (writers descobertos):** `app/api/admin/projetos/[id]/route.ts` (amplo), `app/dashboard/_components/PersonalizarDrawer.tsx`, `app/dashboard/revisar/[id]/_components/ReviewEditor.tsx`, `presentes/[id]/{personalizar,revisar}`, `wizard/etapa-1-5/{modulos,carta-final,proposta,linha-do-tempo}`, `app/criar/.../page.tsx` + hooks.
- **IA (F3):** `gerar-linha-do-tempo`, `wizard/sugestao-carta`, `gerar-conquistas`, `gerar-destino`.
- **Datas (F5):** `lib/presente/contador.ts` + TelaContador; `app/criar/_data/momento.ts`.
- **Jogo (F4):** `app/api/(criador)/jogo/estado/route.ts`.
- **Resposta (F7):** `respostas/route.ts`, `proposta/[id]/route.ts`, `user/export`.
- **Cidade (F2):** `mapa-estrelas/route.ts`.
- **Inalterado:** telas `Templates_Universos/*` (exceto F8); love-game e /app.

## Verificação (por fase)
1. `tsc --noEmit` + `eslint . --max-warnings 0` + `vitest` (golden-master JSON) — verdes. **(Depende de B1.)**
2. **Diff do report do inspecionar** em todos os presentes: zero regressão OK→Ausente.
3. **Auditar divergências antes do backfill** (quantos presentes têm v1≠v2 / flat≠jsonb) e conferir o desempate.
4. Smoke: criar presente novo no `/criar` → inspecionar → cada campo na fonte canônica.
5. F3: confirmar que o prompt recebe hobbies/personalidades/estilo. **F5: TelaContador renderiza o texto certo após o mapa de vocabulário.** F6: regerar linha do tempo via IA e confirmar que **persiste** (4–12) + Tela.

## Riscos / mitigação
- **Censo incompleto = quebra no drop** (risco #1): F0 mapeia TODOS os readers/writers; cada Migrate ajusta todos de uma vez.
- **Backfill stale** (E1): auditar divergências + desempatar por `updated_at`/`schema_version` (usar a coluna `schema_version`).
- **F4 liga a TelaJogo** (E2): só após o router estável.
- **Contador acoplado ao vocabulário v1** (G3): F5 traduz antes de aposentar `data_especial`.
- **Presentes pagos/ativos:** backfill cobre todos; nunca dropar antes de confirmar.
- **Shape do contrato:** só F8 mexe — isolada/opcional.

## Pendências / decisões para a usuária

### ✅ Decisões já resolvidas (por investigação, nesta execução)
- Canônicos confirmados: cartas=v2, história=flat, perfil=`metadados_casal`, jogo=`addon_jogo`, datas=`momento_*`. **Família H reclassificada** (não é duplicação). **B1/F6** entregues.

### ⛔ Ações de OPS suas (destravam o restante)
1. **Aplicar as migrations** no banco, na ordem: `029` (linha do tempo date→text), `030` (backfill carta v2), `031` (backfill história flat). Depois **regenerar `lib/db-types.ts`**.
2. **Auditar divergências** antes/depois (queries de diagnóstico estão nos comentários de `030`/`031`): quantos presentes têm v1≠v2 / flat≠jsonb. Se houver, decidir caso a caso (em geral o mais recente vence).
3. **Confirmar estável** em produção (alguns dias) com as leituras canônicas.

### 🔜 O que destrava com isso (próximas entregas)
- **Read-switches** (remover os fallbacks `|| carta_texto` e jsonb no `normalize`) — hoje ADIADOS por segurança; entram após (1)+(2)+(3).
- **F10 (drops)** — migration separada/reversível: `carta_texto`/`carta_assinatura` (v1), `data_especial*`, chaves jsonb de história (`textos_abertos.como_conheceram`, `metadados_casal.cidade_encontro`). Atualizar também o `select` largo do `admin/projetos/[id]/route.ts`. (Família H: nada a dropar.)

### Decisões de PRODUTO ainda abertas (fora do schema)
- **F8 (galeria)** — preservar legenda/ordem muda o **shape do contrato** (`ctx.galeria.fotos: string[] → {url,legenda,ordem}[]`); fazer agora ou depois?
- **TelaContador** ler `momento_tipo` do presente (hoje hardcoda `'tornamos_casal'`).
- **TelaJogo Etapa 3** (integração iframe: `?u=` + bridge) → só então ligar `extras.jogo.ativo`.
- **pergunta_personalizada** está meio-cabeada (`/api/respostas` sem chamador) — completar ou remover.

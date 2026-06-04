# Auditoria — Plano "Refatoração de Schema — Fonte Única por Campo + Contrato Canônico"

> Auditoria rigorosa do plano `notas/PLANOS/refatoracao-schema-fonte-unica.md` · Data: 2026-06-02
> Método: cada premissa (file:line) verificada no código + censo de readers/writers de cada campo legado.

## Veredito
A **direção é correta** (expand→migrate→contract, fonte única, inspecionar como rede de regressão) e as premissas que checei **batem** (029 livre; line-refs; falha silenciosa do gerador; fonte dupla cidade/como_conheceram). **Mas o plano NÃO está pronto para executar:** ele **subconta os consumidores** (lista ~4 writers; a pegada real é muito maior — editor admin amplo, editores do dashboard, 2º loader, o **contador**, o mapa-estrelas), tem **3 blockers** que impedem começar limpo, e **deixou passar 2 famílias** (resposta da proposta duplicada; acoplamento contador↔tipo-de-data). Precisa de um **F0 mais profundo (censo completo)** + resolver os blockers antes de qualquer migration.

## 🔴 Blockers (resolver ANTES da F0)

| # | Blocker | Evidência | Correção |
|---|---|---|---|
| **B1** | **O repo não typecheck.** 2 erros de WIP. A verificação "tsc verde" (e os testes golden-master) é impossível até religar isso. | `TemplateRouter_universo.tsx:4` (`./templates/MvpExperience`) e `Fechadura_slug.tsx:4` (`TelaDesbloqueioPage`) — módulos deletados no move WIP de `app/p/[slug]` | Fechar o WIP de `app/p/[slug]` (religar os imports pro novo `Templates_Universos/`) **antes** de iniciar. |
| **B2** | **Golden-master via seed é inválido.** O plano usa `seed-presente-teste.mjs` como gerador de fixture — mas ele **escreve em PRODUÇÃO** e exige a service key. Não é mecanismo de teste. | Vimos: o seed faz `update`/`insert` no banco real; `.env.local` é placeholder. | Golden-master = **JSON estático offline** (payloads capturados do `unlock`) passados ao `normalizePresente`. Reescrever F0.3. |
| **B3** | **Ops/DB sem caminho confiável.** Migrations + `supabase gen types` + baseline do inspecionar + seed dependem de acesso ao banco/service key; `.env.local` é placeholder e a `db-types` foi editada à mão. | memória `project_preview_inspecao` + `.env.local` placeholder | Definir o pipeline: a usuária aplica as migrations; como regenerar `db-types` (CLI linkada?). Sem isso, F1+ travam. |

## 🟠 Gaps — consumidores/famílias NÃO mapeados (quebram no Migrate/Drop)

| # | Gap | Evidência | Impacto |
|---|---|---|---|
| **G1** | **Cartas — writers além do `personalizar`:** `PersonalizarDrawer.tsx` (dashboard) e `admin/projetos/[id]/route.ts` leem/escrevem `carta_texto` v1. | grep `carta_texto` | F1 incompleto → drop quebra esses editores |
| **G2** | **Whitelist não são 3 lugares, são ≥4:** `unlock`, `loadPresenteData.ts`, `unlockSchema.ts` **e o `select` gigante do admin route** (linha 18). | `admin/projetos/[id]/route.ts:18` | O helper único da F0 tem que cobrir os 4 |
| **G3** ⚠️ | **`data_especial*` NÃO é puro legado.** `lib/presente/contador.ts` é **keyed pelo vocabulário v1** (`tornamos_casal`/`aniversario_casamento`/`data_especial`/`pedido_namoro`/`pedido_casamento`/`pos_sim`) e alimenta a TelaContador. | `contador.ts:13-27,467` | F5 (v1→v2) tem que **traduzir o vocabulário**; senão o texto do contador quebra. Mapear o contador ANTES de aposentar `data_especial` |
| **G4** | **Editor admin amplo:** `admin/projetos/[id]/route.ts` faz PATCH de quase TODOS os campos legados (carta_texto, carta_assinatura, data_especial*, modulos_ativos, flip_cards_gerados, como_conheceram, cidade_encontro, momento_*). | `route.ts:18,50,63` (select + patchSchema + update) | Afeta F1/F2/F4/F5/F9 — não estava no plano |
| **G5** | **Cidade — mais leitores:** `mapa-estrelas/route.ts` lê `cidade_encontro` (fonte dupla própria) + `ReviewEditor`, `StepUniverso`, `UpsellPreview`. | grep `cidade_encontro` | F2 tem que alinhar todos, não só wizard |
| **G6** | **Módulos — writers:** `wizard/etapa-1-5/modulos` e `etapa-1-5/carta-final` escrevem `modulos_ativos`. | grep `modulos_ativos` | F4 |
| **G7** | **NOVA família H — resposta da proposta em 2 tabelas:** `propostas.resposta`/`foi_respondida` (sim/não v2) **e** `respostas_pergunta` (genérica `sim_nao`/`texto_livre`/`multipla_escolha`, escrita por `respostas/route.ts`). O `unlock` lê as duas. | `respostas/route.ts:33`; `unlock/route.ts:143-144` | Duplicação/ambiguidade não capturada. Definir a canônica |
| **G8** | **Loader único confirmado:** existe `loadPresenteData.ts` (o "loadPresenteRaw" do plano é função dele) — confirmar e unificar no helper. | grep loaders | Precisão do F0 |

## 🟡 Bugs / edge-cases de corretude (backfill)

| # | Risco | Detalhe | Correção |
|---|---|---|---|
| **E1** | **`coalesce` pode escolher dado STALE.** F1 `coalesce(v2,v1)` e F2 `coalesce(flat,jsonb)` assumem que só UMA fonte está populada. Se ambas estiverem e divergirem (ex.: criou v2, editou v1 depois via PersonalizarDrawer), o coalesce mantém a errada/velha. | — | **Auditar os dados reais** (quantos têm as duas divergentes) antes do backfill; desempatar por `updated_at`/`schema_version`. |
| **E2** | **F4 liga uma feature meio-pronta.** `normalize` hoje hardcoda `jogo.ativo:false`; calcular de `addon_jogo` faz a `TelaJogo` aparecer — num router (`MvpExperience`) em WIP/quebrado (B1). | `normalize.ts:377` | Sequenciar F4 **só depois** do router estável. |
| **E3** | **Lever ignorado:** existe coluna `schema_version` — usar pra distinguir v1/v2 no backfill (mais seguro que coalesce cego). | db-types `presentes.schema_version` | Incorporar ao critério de backfill. |
| **E4** | **Modelo de deploy mal-descrito.** "dual-write zero-downtime" pressupõe versões concorrentes; aqui é **deploy atômico na Vercel**. O risco real é (a) ler antes de backfillar e (b) perda em rollback. | — | Reescrever a narrativa: **backfill SEMPRE antes de trocar a leitura; manter colunas antigas até confirmar; dual-write só p/ sobreviver a rollback**. |

## ✅ Pontos positivos (o que está certo)
- Premissas verificadas batem: **029 livre** (última é 028); line-refs (`normalize.ts:206-226/342/377/401`); silent-fail do gerador (`gerar-linha-do-tempo:113-114`); fonte dupla cidade/como_conheceram; coluna `data_marco date`.
- Estratégia (expand-contract + inspecionar como rede + golden-master) é a abordagem certa.
- **F6 (linha do tempo `date→text` + fix do gerador)** é entrega **segura e isolada** — pode ir primeiro, independente dos blockers.

## Ajustes recomendados ao plano (antes de codar)
1. **Resolver B1/B2/B3** antes da F0.
2. **F0 vira censo COMPLETO** (todos os readers/writers, não 4): incluir `admin/projetos/[id]/route`, `PersonalizarDrawer`, `ReviewEditor`, `mapa-estrelas`, `contador`, `etapa-1-5/*`, `loadPresenteData`. Saída = planilha real.
3. **Adicionar Família H** (resposta da proposta: `propostas` vs `respostas_pergunta`).
4. **F5 ganha sub-passo:** traduzir o vocabulário do contador (enum v1 → `momento_*` v2) e migrar `contador.ts`/TelaContador junto.
5. **Backfill com desempate** (`updated_at`/`schema_version`), após auditar divergências reais nos dados.
6. **Reposicionar F4** para depois do router estável.
7. Manter **F6 como 1ª entrega** (não depende do resto).

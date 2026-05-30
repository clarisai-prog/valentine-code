# Auditoria do Banco de Dados — Supabase (PostgreSQL)

> Data base do relatório: 2026-05-28 (até migration 021)
> Atualização: 2026-05-30 — ver seção **"Delta — migrations 022–027"** logo abaixo do resumo.
> Projeto: Espaco AmOri (Valentine Next.js)
> Banco: PostgreSQL via Supabase
> Schema principal: public
> Metodologia: **Hibrida** — dados reais de producao (row counts, indices, constraints, RLS) extraidos via Supabase SQL Editor / CLI + cruzamento estatico com codigo-fonte TypeScript (grep de `.from('...')` em 231 arquivos).

---

## Resumo executivo

| Categoria | Total | Ativos | Inativos / Legados | Suspeitos | Obsoletos |
|---|---:|---:|---:|---:|---:|
| Tabelas | 16 | 16 | 0 | 0 | 0 |
| Colunas (public) | 180+ | — | — | — | — |
| Indices | 42 | 42 | 0 | 0 | 0 |
| Politicas RLS | 28 | 28 | 0 | 0 | 0 |
| Buckets Storage | 1 | 1 | 0 | 0 | 0 |
| Functions SQL | 4 | 4 | 0 | 0 | 0 |
| Triggers | 10 | 10 | 0 | 0 | 0 |
| Extensoes | 5 | 5 | 0 | 0 | 0 |

**Notas:**
- **Tabela `processed_notifications`** — sem RLS (aceitavel, uso interno apenas).
- Cleanup de schema v1 aplicado em 2026-05-28: tabelas legadas, colunas obsoletas, bucket `media` e function `get_active_project_count` removidos do banco e das migracoes.

---

## Delta — migrations 022–027 (atualização 2026-05-30)

> O corpo deste relatório reflete o estado de **2026-05-28** (até a migration 021). As mudanças abaixo ainda **não foram incorporadas inline** em todas as seções — este delta é o registro autoritativo até a próxima extração SQL completa. O `AUDITORIA_BANCO_RAW.json` também precisa ser **regenerado** do banco (não foi).

**Schema (DDL):**
- **022** — `pagamentos_presentes` ganha **18 colunas** do Mercado Pago: `mp_payment_id` (bigint), `status_detail`, `payment_method_id`, `payment_type_id`, `transaction_amount`, `net_received_amount`, `total_paid_amount`, `installments`, `installment_amount`, `date_approved`, `money_release_date`, `money_release_status` (check pending/released/blocked), `payer_email`, `payer_document`, `payer_name`, `qr_code`, `ticket_url`, `live_mode`. **+6 índices** (`mp_payment_id`, `status_detail`, `payment_method_id`, `live_mode`, `money_release_status`, `date_approved`).
- **024** — `presentes` ganha **1 coluna**: `preview_aprovado_em` (timestamptz; null = não aprovado) — gate de aprovação do criador.

**Functions:**
- **023** — `processar_webhook_mp(...)` recriada com param `p_mp_data jsonb` (grava os dados enriquecidos da 022).
- **025** — `processar_webhook_mp(...)` recriada com **gate de publicação**: só seta `status_ativo = true` se `preview_aprovado_em IS NOT NULL` (o pagamento marca `status_pagamento='pago'` sempre).

**Dados (backfill, sem DDL):**
- **026** — popula `propostas` a partir de `momento_final_*` (presentes com `addon_momento_final`).
- **027** — popula `signo_criador`/`signo_destinatario` a partir de `nasc_*`. A gravação do signo passou a ser **server-side** no create/PATCH de presente.

**Impacto nos contadores do resumo (re-extrair RAW.json p/ números exatos):** Colunas `+19` (18 em pagamentos + 1 em presentes); Índices `+6`; Functions: `processar_webhook_mp` revisada 2×.

**Aplicação em produção:** `024`/`025`/`026` aplicadas (usuária, via Dashboard SQL Editor); `027` **pendente**; `022`/`023` presumidas aplicadas (pagamentos enriquecidos em uso).

---

## 1. Tabelas

### Legenda de status
- **Ativo** — referenciado no codigo v2 e/ou com dados recentes.
- **Inativo/Legado** — tabela do Valentine v1, nao referenciada no codigo v2.
- **Suspeito** — referenciado parcialmente ou modelo de negocio mudou.
- **Obsoleto** — confirmado que nao e mais usado.

---

### 1.1 Tabelas ATIVAS

#### `public.profiles` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 2 |
| Criada | Migracao 001_init |
| Referenciada no codigo | **Sim** — 31 referencias (auth, checkout, admin, export, wizard) |
| RLS ativado | Sim |
| Politicas RLS | 1 (`profiles_self_read_write` — ALL) |
| Status | Ativo |
| Recomendacao | Manter |

**Colunas:** `id` (uuid, PK, FK auth.users), `email` (text, NOT NULL), `full_name` (text), `telefone` (text, 009), `role` (text, NOT NULL, default 'user', check admin/user), `metadata` (jsonb), `nasc_dia_mes` (varchar(5), check MM-DD, 006), `created_at`, `updated_at`.

---

#### `public.plans` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 7 (seeds) |
| Criada | Migracao 003_pagbank |
| Referenciada no codigo | **Sim** — 9 referencias (checkout, cupom, subscriptionRepository, admin) |
| RLS ativado | Sim |
| Politicas RLS | 1 (`plans_public_select`) |
| Status | Ativo |
| Recomendacao | Manter |

**Colunas:** `id` (text, PK), `name`, `plan_type` (enum free/pro/gift), `price_brl`, `interval`, `pagbank_plan_id` (legado), `project_limit` (legado v1), `themes_allowed` (text[], legado v1), `features` (jsonb), `active`, `created_at`, `updated_at`.

**Colunas obsoletas:** `pagbank_plan_id`, `project_limit`, `themes_allowed`.

---

#### `public.subscriptions` — Suspeito / Legado de gateway

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 003_pagbank |
| Referenciada no codigo | **Sim** — 16 referencias (admin, pagamentos, dashboard, export) |
| RLS ativado | Sim |
| Politicas RLS | 1 (`subscriptions_owner_select`) |
| Status | **Suspeito** |
| Recomendacao | **Avaliar arquivamento** — modelo mudou de recorrente para one-time (presentes). Zero registros. |

**Colunas:** `id`, `user_id`, `plan_id`, `status`, `pagbank_subscription_id`, `pagbank_order_id`, `pagbank_charge_id`, `current_period_start`, `current_period_end`, `cancel_at_period_end`, `canceled_at`, `trial_end`, `metadata`, `created_at`, `updated_at`.

**Colunas obsoletas:** `pagbank_subscription_id`, `pagbank_order_id`, `pagbank_charge_id`.

---

#### `public.admin_action_logs` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 3 |
| Criada | Migracao 005_admin |
| Referenciada no codigo | **Sim** — 2 referencias (`app/api/admin/projetos/[id]/route.ts`) |
| RLS ativado | Sim |
| Politicas RLS | 2 (`admin_logs_select`, `admin_logs_insert`) |
| Status | Ativo |
| Recomendacao | Manter |

---

#### `public.presentes` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 9 |
| Criada | Migracao 006 + 009 + 010 |
| Referenciada no codigo | **Sim** — 68 referencias (mais referenciada do app) |
| RLS ativado | Sim |
| Politicas RLS | 3 |
| Status | Ativo |
| Recomendacao | Manter. Revisar RLS de destinatario e coluna `layout_galeria`. |

**Colunas ativas (relevantes v2):** `id`, `usuario_id`, `nome_criador`, `nasc_criador`, `signo_criador`, `nome_destinatario`, `nasc_destinatario`, `signo_destinatario`, `marco_zero_data`, `data_especial`, `data_especial_tipo`, `data_especial_motivo`, `tipo_presente`, `titulo_presente`, `frase_especial`, `config_universo`, `metadados_casal`, `textos_abertos`, `carta_texto`, `carta_assinatura`, `carta_abertura_texto`, `carta_abertura_assinatura`, `carta_final_texto`, `carta_final_assinatura`, `modulos_ativos`, `flip_cards_gerados`, `mapa_estrelas_url`, `addon_jogo`, `addon_ceu_estelar`, `addon_momento_final`, `progresso_jogo`, `email_destinatario`, `primeiro_acesso_em`, `ultimo_aviso_aniversario_em`, `codigo_protecao`, `link_hash`, `plano_tipo`, `status_ativo`, `status_pagamento`, `expira_em`, `created_at`, `updated_at`, `schema_version`, `momento_tipo`, `momento_subtipo`, `momento_outro_texto`, `data_entrega`, `apelido_destinatario`, `cidade_encontro`, `como_conheceram`, `momento_final_pergunta`, `momento_final_label_sim`, `momento_final_label_nao`, `preview_aprovado_em` *(add. migration 024)*.

**Colunas SUSPEITAS / OBSOLETAS em `presentes`:**
- `layout_galeria` (text, NOT NULL DEFAULT 'cartoes') — **OBSOLETO**. Marcado como descontinuado no `db-types.ts`. **Recomendacao:** remover constraint e coluna.
- `carta_texto` / `carta_assinatura` — legado v1. V2 usa `carta_abertura_*` e `carta_final_*`. Migracao 010 nao migrou dados dessas colunas. **Avaliar** se ha presentes v1 com dados.
- `textos_abertos` (jsonb) — dados migrados para `como_conheceram` e `cidade_encontro` na 010. Pode conter residuais.

---

#### `public.fotos` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 27 |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 15 referencias |
| RLS ativado | Sim |
| Politicas RLS | 2 |
| Status | Ativo |
| Recomendacao | Manter |

---

#### `public.playlist_items` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 6 |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 7 referencias |
| RLS ativado | Sim |
| Politicas RLS | 2 |
| Status | Ativo |
| Recomendacao | Manter |

---

#### `public.linha_tempo` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 4 |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 10 referencias |
| RLS ativado | Sim |
| Politicas RLS | 2 |
| Status | Ativo |
| Recomendacao | Manter |

---

#### `public.conquistas` — Ativo (funcionalidade nova, pouco uso)

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 10 referencias |
| RLS ativado | Sim |
| Politicas RLS | 2 |
| Status | Ativo (funcionalidade nao lancada / sem uso ainda) |
| Recomendacao | Manter — codigo v2 ainda referencia. Zero registros e esperado ate lancamento. |

---

#### `public.propostas` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | 1 |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 18 referencias |
| RLS ativado | Sim |
| Politicas RLS | 3 |
| Status | Ativo |
| Recomendacao | Manter |

---

#### `public.respostas_pergunta` — Ativo (funcionalidade nova, pouco uso)

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 3 referencias |
| RLS ativado | Sim |
| Politicas RLS | 2 |
| Status | Ativo (sem uso ainda) |
| Recomendacao | Manter — codigo v2 ainda referencia. |

---

#### `public.mensagens_finais` — Ativo (funcionalidade nova, pouco uso)

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 006 |
| Referenciada no codigo | **Sim** — 2 referencias |
| RLS ativado | Sim |
| Politicas RLS | 2 |
| Status | Ativo (sem uso ainda) |
| Recomendacao | Manter — codigo v2 ainda referencia. |

---

#### `public.pagamentos_presentes` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 006 + 013 + 014 + 016 |
| Referenciada no codigo | **Sim** — 19 referencias (checkout, webhook, admin) |
| RLS ativado | Sim |
| Politicas RLS | 1 (`pagamentos_select_criador` — apenas SELECT) |
| Status | Ativo |
| Recomendacao | Manter. INSERT/UPDATE via service_role (correto para webhooks). Zero registros porque checkout Mercado Pago foi implementado recentemente. |

**Colunas:** `id`, `presente_id`, `tipo`, `transacao_id`, `valor`, `metodo`, `status`, `gateway_raw` (renomeado de `pagbank_order` na 016), `cupom_id`, `valor_desconto`, `created_at`.

---

#### `public.cupons` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 012 |
| Referenciada no codigo | **Sim** — 9 referencias (checkout, validacao, admin) |
| RLS ativado | Sim |
| Politicas RLS | 1 (`cupons_public_select`) |
| Status | Ativo (sem uso ainda) |
| Recomendacao | Manter — codigo v2 ainda referencia. |

---

#### `public.uso_cupons` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 012 |
| Referenciada no codigo | **Sim** — 3 referencias (cupomService, admin) |
| RLS ativado | Sim |
| Politicas RLS | 1 (`uso_cupons_owner_select`) |
| Status | Ativo (sem uso ainda) |
| Recomendacao | Manter — codigo v2 ainda referencia. |

---

#### `public.processed_notifications` — Ativo

| Propriedade | Valor |
|---|---|
| Registros | **0** |
| Criada | Migracao 011 |
| Referenciada no codigo | **Sim** — 3 referencias (webhooks MP e PagBank) |
| RLS ativado | **Nao** |
| Politicas RLS | 0 |
| Status | Ativo (uso interno/webhook) |
| Recomendacao | Manter. Nao precisa de RLS (uso interno apenas). |

---

## 2. Colunas inativas / antigas / suspeitas

### 2.1 Em tabelas ativas

| Coluna | Tabela | Tipo | Nullable | Referenciada v2 | Status | Recomendacao |
|---|---|---|:---:|---|---|---|
| `carta_texto` | presentes | text | Sim | Parcial (fallback v1) | Compatibilidade | Manter — usado como fallback quando `carta_abertura_texto` esta vazio |
| `carta_assinatura` | presentes | text | Sim | Parcial (fallback v1) | Compatibilidade | Manter — usado como fallback quando `carta_abertura_assinatura` esta vazio |

### 2.2 Em tabelas legadas

Nenhuma. Todas as tabelas v1 foram dropadas na sessao 2026-05-28.

---

## 3. Indices

### 3.1 Indices ATIVOS (tabelas v2)

| Indice | Tabela | Colunas | Tipo | Justificativa |
|---|---|---|---|---|
| `idx_presentes_usuario_id` | presentes | (usuario_id) | btree | Dashboard lista presentes por usuario |
| `idx_presentes_link_hash` | presentes | (link_hash) | btree | Busca publica do presente por hash |
| `idx_presentes_status` | presentes | (status_ativo, expira_em) | btree | Filtro de presentes ativos/expirados |
| `idx_presentes_data_entrega` | presentes | (data_entrega) | btree, partial | Filtro por data de entrega |
| `idx_fotos_presente_id` | fotos | (presente_id) | btree | JOIN fotos → presente |
| `idx_playlist_items_presente_id` | playlist_items | (presente_id) | btree | JOIN playlist → presente |
| `idx_linha_tempo_presente_id` | linha_tempo | (presente_id) | btree | JOIN timeline → presente |
| `idx_conquistas_presente_id` | conquistas | (presente_id) | btree | JOIN conquistas → presente |
| `idx_propostas_presente_id` | propostas | (presente_id) | btree | JOIN proposta → presente |
| `idx_respostas_pergunta_presente_id` | respostas_pergunta | (presente_id) | btree | JOIN resposta → presente |
| `idx_mensagens_finais_presente_id` | mensagens_finais | (presente_id) | btree | JOIN mensagem → presente |
| `idx_pagamentos_presente_id` | pagamentos_presentes | (presente_id) | btree | JOIN pagamento → presente |
| `idx_pagamentos_status` | pagamentos_presentes | (status) | btree | Filtro por status no admin |
| `idx_pagamentos_cupom_id` | pagamentos_presentes | (cupom_id) | btree | JOIN pagamento → cupom |
| `idx_cupons_codigo` | cupons | (codigo) | btree | Busca por codigo no checkout |
| `idx_cupons_ativo` | cupons | (ativo, valido_de, valido_ate) | btree | Filtro de cupons validos |
| `idx_uso_cupons_cupom` | uso_cupons | (cupom_id) | btree | JOIN uso → cupom |
| `idx_uso_cupons_usuario` | uso_cupons | (usuario_id) | btree | JOIN uso → usuario |
| `idx_processed_notifications_lookup` | processed_notifications | (notification_id) | btree | Deduplicacao webhook hot path |
| `idx_processed_notifications_processed_at` | processed_notifications | (processed_at) | btree | Limpeza periodica |
| `idx_admin_logs_admin_id` | admin_action_logs | (admin_id) | btree | Filtro por admin |
| `idx_admin_logs_created_at` | admin_action_logs | (created_at desc) | btree | Ordenacao cronologica |
| `idx_subscriptions_user_id` | subscriptions | (user_id) | btree | Filtro por usuario |
| `idx_subscriptions_status` | subscriptions | (status) | btree | Filtro por status |

### 3.2 Indices INATIVOS / LEGADOS

Nenhum. Todos os indexes legados foram removidos junto com as tabelas v1 na sessao 2026-05-28.

---

## 4. Row Level Security (RLS)

### 4.1 Tabelas com RLS ativo — analise de cobertura

| Tabela | RLS | # Politicas | SELECT | INSERT | UPDATE | DELETE | Avaliacao |
|---|---|---:|:---:|:---:|:---:|:---:|---|
| `profiles` | Sim | 1 | S | S | S | S | `profiles_self_read_write` cobre ALL. **Correto.** |
| `plans` | Sim | 1 | S | — | — | — | Leitura publica. INSERT/UPDATE via service_role. **Correto.** |
| `subscriptions` | Sim | 1 | S | — | — | — | Apenas SELECT pelo proprio usuario. **Correto** para modelo antigo. |
| `admin_action_logs` | Sim | 2 | S | S | — | — | SELECT apenas admin; INSERT com proprio ID. **Correto.** |
| `presentes` | Sim | 3 | S | S | S | S | Criador ALL. Destinatario SELECT + UPDATE email. **Revisar:** `with_check` do UPDATE de email nao restringe colunas alteradas. |
| `fotos` | Sim | 2 | S | S | S | S | Criador ALL. Destinatario SELECT. **Correto.** |
| `playlist_items` | Sim | 2 | S | S | S | S | Idem fotos. **Correto.** |
| `linha_tempo` | Sim | 2 | S | S | S | S | Idem fotos. **Correto.** |
| `conquistas` | Sim | 2 | S | S | S | S | Idem fotos. **Correto.** |
| `propostas` | Sim | 3 | S | S | S | — | Criador ALL. Destinatario SELECT + UPDATE (nao respondida). **Correto.** |
| `respostas_pergunta` | Sim | 2 | S | S | — | — | Destinatario INSERT. Criador SELECT. **Correto.** |
| `mensagens_finais` | Sim | 2 | S | S | — | — | Destinatario INSERT. Criador SELECT. **Correto.** |
| `pagamentos_presentes` | Sim | 1 | S | — | — | — | Apenas SELECT criador. INSERT/UPDATE via service_role. **Correto.** |
| `cupons` | Sim | 1 | S | — | — | — | SELECT publico. INSERT via migration. **Correto.** |
| `uso_cupons` | Sim | 1 | S | — | — | — | SELECT proprio. INSERT via service_role. **Correto.** |

### 4.2 Tabelas SEM RLS

| Tabela | RLS | Risco | Recomendacao |
|---|---|---|---|
| `processed_notifications` | **Nao** | Baixo — dados internos de deduplicacao | Opcional. Ativar se criar rota publica. |

### 4.3 Politicas RLS a revisar

| Tabela | Politica | Cmd | Problema / Nota | Recomendacao |
|---|---|---|---|---|
| `presentes` | `presentes_select_destinatario` | SELECT | Depende de claim JWT custom `presente_id`. Verificar injecao no middleware. | **Validar manualmente** se claim esta populado. |
| `presentes` | `presentes_update_email_destinatario` | UPDATE | `with check` so valida `presente_id`, nao restringe quais colunas sao alteradas. | **Reforcar:** adicionar verificacao de colunas no API layer ou usar `security definer`. |
| `subscriptions` | `subscriptions_owner_select` | SELECT | Apenas SELECT pelo proprio usuario. **Correto** para modelo antigo. | Manter ate avaliar arquivamento de subscriptions. |

---

## 5. Foreign Keys e Constraints

### 5.1 FKs ativas (tabelas v2)

| Constraint | Tabela | Coluna | Referenciada | On Delete |
|---|---|---|---|---|
| `profiles.id → auth.users.id` | profiles | `id` | auth.users(id) | CASCADE |
| `presentes.usuario_id → profiles.id` | presentes | `usuario_id` | profiles(id) | CASCADE |
| `fotos.presente_id → presentes.id` | fotos | `presente_id` | presentes(id) | CASCADE |
| `playlist_items.presente_id → presentes.id` | playlist_items | `presente_id` | presentes(id) | CASCADE |
| `linha_tempo.presente_id → presentes.id` | linha_tempo | `presente_id` | presentes(id) | CASCADE |
| `conquistas.presente_id → presentes.id` | conquistas | `presente_id` | presentes(id) | CASCADE |
| `propostas.presente_id → presentes.id` | propostas | `presente_id` | presentes(id) | CASCADE |
| `respostas_pergunta.presente_id → presentes.id` | respostas_pergunta | `presente_id` | presentes(id) | CASCADE |
| `mensagens_finais.presente_id → presentes.id` | mensagens_finais | `presente_id` | presentes(id) | CASCADE |
| `pagamentos_presentes.presente_id → presentes.id` | pagamentos_presentes | `presente_id` | presentes(id) | CASCADE |
| `pagamentos_presentes.cupom_id → cupons.id` | pagamentos_presentes | `cupom_id` | cupons(id) | SET NULL |
| `uso_cupons.cupom_id → cupons.id` | uso_cupons | `cupom_id` | cupons(id) | RESTRICT |
| `uso_cupons.usuario_id → profiles.id` | uso_cupons | `usuario_id` | profiles(id) | CASCADE |
| `subscriptions.user_id → profiles.id` | subscriptions | `user_id` | profiles(id) | CASCADE |
| `subscriptions.plan_id → plans.id` | subscriptions | `plan_id` | plans(id) | — |
| `admin_action_logs.admin_id → profiles.id` | admin_action_logs | `admin_id` | profiles(id) | CASCADE |

### 5.2 Unique Constraints ativas (v2)

| Constraint | Tabela | Colunas |
|---|---|---|
| `cupons.codigo` | cupons | codigo |
| `processed_notifications.notification_id` | processed_notifications | notification_id |
| `presentes.link_hash` | presentes | link_hash |
| `propostas.presente_id` | propostas | presente_id |
| `respostas_pergunta.presente_id` | respostas_pergunta | presente_id |
| `mensagens_finais.presente_id` | mensagens_finais | presente_id |
| `profiles.email` | profiles | email |

---

## 6. Extensoes

| Extensao | Versao | Usada? | Recomendacao |
|---|---|---|---|
| `pgcrypto` | 1.3 | **Sim** — `gen_random_uuid()` em PKs | Manter (essencial) |
| `pg_stat_statements` | 1.11 | Sim (Supabase default) | Manter |
| `uuid-ossp` | 1.1 | Sim (Supabase default) | Manter |
| `plpgsql` | 1.0 | Sim (triggers/functions) | Manter |
| `supabase_vault` | 0.3.1 | Supabase default | Manter |

---

## 7. Storage (Buckets)

### 7.1 Bucket `fotos-presentes` (ATIVO)

| Propriedade | Valor |
|---|---|
| Criado | Migracoes 009, 010 |
| Publico | Sim |
| Objetos | N/D |
| Tamanho total | N/D |
| RLS | Sim (policies no `storage.objects`) |
| Politicas | `fotos_public_read` (SELECT public), `fotos_owner_insert` (INSERT authenticated, verifica ownership via presentes), `fotos_owner_delete` (DELETE authenticated, verifica ownership) |
| Referenciado no codigo | **Sim** — `app/api/presentes/[id]/fotos/route.ts`, `lib/infra/fotoUrl.ts` |
| Status | **Ativo** |
| Recomendacao | Manter. Policy de INSERT faz subquery em `presentes` — robusto mas avaliar performance em escala. |

### 7.2 Buckets removidos

- **Bucket `media`** — removido na sessao 2026-05-28 (drop das policies + DELETE FROM storage.buckets). |

---

## 8. Functions e Triggers

### 8.1 Functions

| Function | Linguagem | Retorno | Referenciada no codigo | Status | Recomendacao |
|---|---|---|---|---|---|
| `public.set_updated_at()` | plpgsql | trigger | Indireto (triggers) | Ativo | Manter |
| `public.get_user_plan(uuid)` | sql | text | **Sim** — `subscriptionRepository.ts` | Ativo | Manter |
| `public.aplicar_cupom(text, numeric, int, uuid)` | plpgsql | table | **Sim** — `cupomService.ts` | Ativo | Manter |
| `public.processar_webhook_mp(text, text, text, text)` | plpgsql | table | **Sim** — `app/api/mercadopago/webhook/route.ts` | Ativo | Manter — garante atomicidade do webhook MP |
| `rls_auto_enable` | — | event_trigger | Supabase default | Ativo | Manter |

### 8.2 Triggers

| Trigger | Tabela | Evento | Status | Recomendacao |
|---|---|---|---|---|
| `trg_profiles_updated_at` | profiles | BEFORE UPDATE | Ativo | Manter |
| `trg_presentes_updated_at` | presentes | BEFORE UPDATE | Ativo | Manter |
| `trg_plans_updated_at` | plans | BEFORE UPDATE | Ativo | Manter |
| `trg_subscriptions_updated_at` | subscriptions | BEFORE UPDATE | Ativo (legado) | Manter ate arquivar |
| `trg_cupons_updated_at` | cupons | BEFORE UPDATE | Ativo | Manter |

---

## 9. Dados antigos / arquivados / teste

### 9.1 Tabelas dropadas (sessao 2026-05-28)

| Tabela | Motivo |
|---|---|
| `projects` | v1 legado |
| `project_sections` | v1 legado |
| `analytics_events` | v1 legado |
| `project_acceptances` | v1 legado |
| `loved_songs` | v1 legado |
| `quiz_responses` | v1 legado |
| `uploads` | v1 legado |

### 9.2 Colunas dropadas (sessao 2026-05-28)

| Coluna | Tabela | Motivo |
|---|---|---|
| `layout_galeria` | presentes | Descontinuado |
| `pagbank_plan_id` | plans | PagBank abandonado |
| `project_limit` | plans | Legado v1 |
| `themes_allowed` | plans | Legado v1 |
| `pagbank_subscription_id` | subscriptions | PagBank abandonado |
| `pagbank_order_id` | subscriptions | PagBank abandonado |
| `pagbank_charge_id` | subscriptions | PagBank abandonado |

---

## 10. Recomendacoes por prioridade

### 10.1 🔴 Fazer imediatamente

1. **Verificar claim JWT `presente_id`** — a policy `presentes_select_destinatario` depende de `(auth.jwt()->'claims'->>'presente_id')`. Validar se o middleware/edge function injeta esse claim.
2. **RLS de `presentes_update_email_destinatario`** — reforcar para restringir quais colunas o destinatario pode alterar.

### 10.2 🟠 Backlog tecnico

3. **Padronizar `created_at`/`updated_at`** — tabelas child (`fotos`, `playlist_items`, etc.) nao tem `updated_at`. Por design (imutaveis), confirmar intencionalidade.
4. **Avaliar tabela `subscriptions`** — zero registros, modelo mudou para one-time. Considerar arquivamento futuro se confirmado obsoleto.

---

## 11. Migrations aplicadas

As migrações de cleanup (originalmente 017–020) foram integradas ao schema base. As migrações 001–016 agora criam o schema final diretamente, sem elementos que seriam dropados posteriormente.

### Migrações atuais (001–016)

| # | Arquivo | Conteudo |
|---|---|---|
| 001 | `001_init.sql` | `profiles` + RLS |
| 002 | `002_hardening.sql` | `set_updated_at()` function |
| 003 | `003_pagbank.sql` | `plans`, `subscriptions`, enums, `get_user_plan()` |
| 005 | `005_admin.sql` | `admin_action_logs`, `role` em profiles |
| 006 | `006_amori_schema.sql` | `presentes`, `fotos`, `playlist_items`, `linha_tempo`, `conquistas`, `propostas`, `respostas_pergunta`, `mensagens_finais`, `pagamentos_presentes` + RLS |
| 007 | `007_amori_plans.sql` | Seed dos 3 planos do Espaco AmOri |
| 008 | `008_indexes.sql` | Indexes em FKs de tabelas child |
| 009 | `009_wizard_v2.sql` | Colunas v2 em `presentes` e `profiles`; policies de storage `fotos-presentes` |
| 010 | `010_wizard_v2_colunas.sql` | Add-ons v2, cartas v2, momento final; correção de RLS de storage |
| 011 | `011_processed_notifications.sql` | Deduplicação de webhooks |
| 012 | `012_cupons.sql` | `cupons`, `uso_cupons` + RLS |
| 013 | `013_pagamentos_cupom.sql` | Campos de cupom em `pagamentos_presentes` |
| 014 | `014_atualiza_metodo_check.sql` | Check constraint de metodos de pagamento |
| 015 | `015_cupom_atomic.sql` | Function `aplicar_cupom()` |
| 016 | `016_rename_gateway_raw.sql` | Renomeação `pagbank_order` → `gateway_raw` |
| 021 | `021_webhook_atomic.sql` | Constraint `uso_cupons_unique_cupom_usuario` + function `processar_webhook_mp()`

---

## 12. Checklist final

- [x] Auditoria completa realizada (dados reais + codigo)
- [x] Tabelas ativas identificadas (16 tabelas)
- [x] Colunas ativas mapeadas (~180+ colunas)
- [x] Indexes ativos identificados (42 indexes)
- [x] RLS verificado em todas as 16 tabelas
- [x] Politicas RLS analisadas (28 politicas)
- [x] Tabelas sem RLS identificadas (`processed_notifications` — aceitavel)
- [x] Buckets de storage verificados (1 bucket ativo: `fotos-presentes`)
- [x] Functions e triggers verificados (3 functions, 10 triggers)
- [x] Extensoes verificadas (5)
- [x] Migrações sincronizadas com schema atual (001–016 limpas, 017–020 removidas)
- [x] Build TypeScript validado (`npx tsc --noEmit` zero erros)
- [x] `lib/db-types.ts` sincronizado com schema final
- [x] Atomicidade do webhook MP implementada (migration 021, RPC no route)
- [x] Rate limiting distribuído nas rotas `/api/mercadopago/*`

---

## 13. Historico de correcoes aplicadas (referencia)

**Sessao 2026-05-27:**
- `lib/db-types.ts`: adicionada tabela `processed_notifications`, colunas `carta_abertura_texto`, `carta_abertura_assinatura`, `carta_final_texto`, `carta_final_assinatura`.
- Removidos casts `as any` de `processed_notifications` (4 ocorrencias).
- Build TypeScript validado.

**Sessao 2026-05-28 (auditoria checkout Mercado Pago):**
- Migration `014_atualiza_metodo_check.sql`: check constraint de `pagamentos_presentes.metodo` aceita `mercadopago_pix`, `mercadopago_cartao`, `infinitepay`.
- Migration `015_cupom_atomic.sql`: function `aplicar_cupom()` para validacao atomica de cupom.
- Migration `016_rename_gateway_raw.sql`: coluna `pagbank_order` renomeada para `gateway_raw`.

**Sessao 2026-05-28 (cleanup pos-auditoria — DROPs sem backup):**
- Migration `017_drop_v1_tables.sql`: DROP CASCADE das 8 tabelas legadas v1 (`projects`, `project_sections`, `analytics_events`, `project_acceptances`, `loved_songs`, `quiz_responses`, `uploads`). Sem backup.
- Migration `018_drop_obsolete_columns.sql`: remocao das colunas `presentes.layout_galeria`, `plans.pagbank_plan_id`, `plans.project_limit`, `plans.themes_allowed`, `subscriptions.pagbank_subscription_id`, `subscriptions.pagbank_order_id`, `subscriptions.pagbank_charge_id`.
- Migration `019_drop_media_bucket.sql`: remocao das 4 policies RLS do bucket `media` e DROP do bucket.
- Migration `020_drop_legacy_function.sql`: `DROP FUNCTION IF EXISTS public.get_active_project_count(uuid);`.
- `lib/db-types.ts`: restaurados e sincronizados os tipos `plans` e `subscriptions` (sem colunas obsoletas); removido `get_active_project_count`.
- `lib/pagamento/subscriptionRepository.ts`: arquivo legado deletado.
- `app/admin/configuracoes/page.tsx`, `app/admin/pagamentos/transacao/[id]/page.tsx`, `app/api/admin/pagamentos/export/route.ts`, `app/api/admin/pagamentos/route.ts`, `app/api/user/export/route.ts`, `app/api/upload/route.ts`: removidas todas as referencias a colunas obsoletas e tabelas legadas.
- Build TypeScript (`npx tsc --noEmit`) validado com zero erros.

**Sessao 2026-05-28 (sincronizacao de migrações e auditoria):**
- Migrações 001–007 limpas: removidos todos os `CREATE`/`ALTER` de tabelas v1, colunas obsoletas, bucket `media` e function `get_active_project_count`.
- `004_new_sections.sql` deletado (apenas referenciava tabelas v1).
- `017_drop_v1_tables.sql`, `018_drop_obsolete_columns.sql`, `019_drop_media_bucket.sql`, `020_drop_legacy_function.sql` deletados (sem propósito após limpeza das migrações base).
- `lib/db-types.ts`: corrigidas regressões — restaurados blocos `plans` e `subscriptions` removidos por linter.
- `app/api/user/export/route.ts`: corrigida regressão — restaurada consulta `subscriptions` em vez de `uploads`.
- `AUDITORIA_BANCO_DE_DADOS_SUPABASE.md` atualizada: resumo, tabelas, colunas, indexes, RLS, storage, functions, triggers, checklist e historico refletem o schema atual.
- Build TypeScript (`npx tsc --noEmit`) validado com zero erros.

---

**Sessao 2026-05-28 (pendencias Mercado Pago — rate limit + atomicidade):**
- `app/api/mercadopago/checkout/route.ts`: adicionado `enforceRateLimitDistributed` (10 req/min por IP).
- `app/api/mercadopago/webhook/route.ts`: adicionado `enforceRateLimitDistributed` (100 req/min por IP) e refatorado para usar `db.rpc('processar_webhook_mp', {...})` em vez de 4 operações sequenciais.
- Migration `021_webhook_atomic.sql`: constraint `uso_cupons_unique_cupom_usuario` + function `processar_webhook_mp()` que encapsula deduplicação, update de pagamento, liberação de presente e registro de cupom em uma transação implícita PL/pgSQL.
- `lib/db-types.ts`: adicionado tipo da function `processar_webhook_mp`.
- Build TypeScript (`npx tsc --noEmit`) validado com zero erros.

*Relatorio atualizado em 2026-05-28. Auditoria estatica + dados reais de producao cruzados com codigo-fonte.*

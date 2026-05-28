# Supabase — Índice do Projeto Espaço AmOri

> Última atualização: 2026-05-28  
> Responsável: Claude (Agente Autônomo de Sincronização)  
> Regra de ouro: **Toda mudança no banco = mudança neste README.** Nunca comitar schema sem refletir aqui.

---

## 1. Estrutura de Diretórios

```
supabase/
├── migrations/                 # Migrations versionadas (ordem cronológica)
│   ├── 001_init.sql
│   ├── 002_hardening.sql
│   ├── 003_pagbank.sql
│   ├── 005_admin.sql
│   ├── 006_amori_schema.sql
│   ├── 007_amori_plans.sql
│   ├── 008_indexes.sql
│   ├── 009_wizard_v2.sql
│   ├── 010_wizard_v2_colunas.sql
│   ├── 011_processed_notifications.sql
│   ├── 012_cupons.sql
│   ├── 013_pagamentos_cupom.sql
│   ├── 014_atualiza_metodo_check.sql
│   ├── 015_cupom_atomic.sql
│   ├── 016_rename_gateway_raw.sql
│   └── 021_webhook_atomic.sql
├── AUDITORIA_BANCO_DE_DADOS_SUPABASE.md   # Auditoria humana legível
├── AUDITORIA_BANCO_RAW.json               # Dump estruturado (JSON)
└── README.md                                # Este arquivo — índice vivo
```

---

## 2. O que cada arquivo faz

### Migrations (ordem de aplicação)

| # | Arquivo | O que faz | Quando tocar |
|---|---|---|---|
| 001 | `001_init.sql` | Cria `profiles` + RLS inicial | Ao mudar schema de usuário |
| 002 | `002_hardening.sql` | Function `set_updated_at()` para triggers automáticos | Ao mudar lógica de updated_at |
| 003 | `003_pagbank.sql` | `plans`, `subscriptions`, enum, `get_user_plan()` | Ao mudar planos ou subscriptions |
| 005 | `005_admin.sql` | `admin_action_logs` + role em profiles | Ao mudar auditoria de admin |
| 006 | `006_amori_schema.sql` | Tabelas v2: `presentes`, `fotos`, `playlist_items`, `linha_tempo`, `conquistas`, `propostas`, `respostas_pergunta`, `mensagens_finais`, `pagamentos_presentes` | **NUNCA** — base do app. Só editar com migração nova |
| 007 | `007_amori_plans.sql` | Seed dos 3 planos do Espaço AmOri | Ao alterar preços ou features dos planos |
| 008 | `008_indexes.sql` | Índices em FKs das tabelas child | Ao criar nova tabela child |
| 009 | `009_wizard_v2.sql` | Colunas v2 em `presentes` e `profiles`; políticas de storage `fotos-presentes` | Ao mudar campos do wizard ou storage |
| 010 | `010_wizard_v2_colunas.sql` | Add-ons v2, cartas v2, momento final; correção RLS storage | Ao mudar add-ons ou campos de carta |
| 011 | `011_processed_notifications.sql` | Tabela de deduplicação de webhooks (MP/PagBank) | Ao mudar lógica de webhook |
| 012 | `012_cupons.sql` | Tabelas `cupons` e `uso_cupons` + RLS | Ao mudar regras de cupom |
| 013 | `013_pagamentos_cupom.sql` | Adiciona `cupom_id` e `valor_desconto` em `pagamentos_presentes` | Ao mudar relação pagamento-cupom |
| 014 | `014_atualiza_metodo_check.sql` | Check constraint de métodos de pagamento | Ao adicionar novo gateway |
| 015 | `015_cupom_atomic.sql` | Function `aplicar_cupom()` — validação atômica | Ao mudar regras de aplicação de cupom |
| 016 | `016_rename_gateway_raw.sql` | Renomeia `pagbank_order` → `gateway_raw` | Não tocar — histórico |
| 021 | `021_webhook_atomic.sql` | Constraint `uso_cupons_unique_cupom_usuario` + function `processar_webhook_mp()` | Ao mudar fluxo de webhook MP |

### Auditoria

| Arquivo | Propósito | Quando atualizar |
|---|---|---|
| `AUDITORIA_BANCO_DE_DADOS_SUPABASE.md` | Relatório humano-legível do estado atual do banco (tabelas, colunas, índices, RLS, functions, triggers, storage) | **Após toda e qualquer migration aplicada em produção** |
| `AUDITORIA_BANCO_RAW.json` | Dump estruturado em JSON do schema real (extraído via SQL) | **Sempre junto com o .md** — é a fonte de verdade programática |

---

## 3. Convenções e Regras

### 3.1 Numeração de Migrations

- Use prefixo numérico sequencial: `001_`, `002_`, `005_` (gaps são aceitáveis quando uma migration é deletada).
- **Nunca renumere** migrations já aplicadas em produção.
- Nomeie com `snake_case` descritivo: `021_webhook_atomic.sql`.

### 3.2 Idempotência

- Toda migration deve ser **idempotente**: usar `IF NOT EXISTS`, `CREATE OR REPLACE`, `ON CONFLICT`, etc.
- Isso permite rodar `supabase db reset` ou re-aplicar sem erros.

### 3.3 Onde fica o TypeScript

- `lib/db-types.ts` — tipos manuais do schema. **Sempre** manter sincronizado com as migrations.
- Se adicionar uma coluna na migration, adicione no `db-types.ts` também.
- Se criar uma function RPC, adicione em `Database['public']['Functions']`.

---

## 4. Fluxo de Trabalho: Como adicionar / alterar / remover

### 4.1 Adicionar uma tabela ou coluna

1. Crie uma **nova migration** (não edite migrations antigas já aplicadas).
2. Atualize `lib/db-types.ts`.
3. Atualize este `README.md` (adicione a migration na tabela da seção 2).
4. Atualize `AUDITORIA_BANCO_DE_DADOS_SUPABASE.md` e `AUDITORIA_BANCO_RAW.json`.
5. Anote a data, hora e agente no final deste arquivo (seção 6).

### 4.2 Remover uma tabela ou coluna

1. Crie uma **nova migration** com `DROP` (ou `ALTER TABLE ... DROP COLUMN`).
2. Atualize `lib/db-types.ts` removendo o tipo correspondente.
3. Atualize este `README.md` (marque como removida na tabela da seção 2).
4. Atualize os arquivos de auditoria.
5. **Verifique no código** (`grep -r "tabela_antiga" app/ lib/`) que não há referências TypeScript quebradas.
6. Anote a data, hora e agente no final deste arquivo.

### 4.3 Alterar uma function ou trigger

1. Crie uma **nova migration** com `CREATE OR REPLACE FUNCTION ...`.
2. Atualize `lib/db-types.ts` se a assinatura mudar.
3. Atualize este README e os arquivos de auditoria.
4. Anote a data, hora e agente.

---

## 5. Glossário Rápido

| Termo | Significado |
|---|---|
| **RLS** | Row Level Security — políticas de acesso por linha |
| **service_role** | Chave de servidor que bypassa RLS (uso interno apenas) |
| **supabaseAdmin** | Cliente server-side com `service_role` (`lib/supabase/admin.ts`) |
| **db-types.ts** | Tipos TypeScript manuais do schema (fonte de verdade para o código) |
| **Migration** | Script SQL versionado que evolui o schema de forma controlada |

---

## 6. Histórico de Alterações (Log de Sincronização)

> **Formato:** `YYYY-MM-DD HH:MM` — Descrição breve — `Agente: Nome`  
> Adicione novas entradas no **topo** desta lista (mais recente primeiro).

- **2026-05-28 ~06:00** — Migration `021_webhook_atomic.sql` **aplicada em produção** via `supabase db push`. Function `processar_webhook_mp()` e constraint `uso_cupons_unique_cupom_usuario` ativas no banco remoto. — `Agente: Claude`
- **2026-05-28 ~05:30** — Migration `021_webhook_atomic.sql`: constraint `uso_cupons_unique_cupom_usuario` + function `processar_webhook_mp()` para atomicidade do webhook Mercado Pago. Rate limiting adicionado nas rotas checkout e webhook. Auditoria atualizada. — `Agente: Claude`
- **2026-05-28 ~04:00** — Cleanup de schema v1: removidas migrations de DROP (017–020), integradas ao schema base (001–007). Auditoria sincronizada com schema final. — `Agente: Claude`
- **2026-05-28 ~02:00** — Migration `016_rename_gateway_raw.sql`: renomeação `pagbank_order` → `gateway_raw`. Migration `015_cupom_atomic.sql`: function `aplicar_cupom()`. — `Agente: Claude`
- **2026-05-27 ~20:00** — Migration `014_atualiza_metodo_check.sql`: check constraint de métodos de pagamento aceita `mercadopago_pix`, `mercadopago_cartao`. — `Agente: Claude`
- **2026-05-27 ~18:00** — Migration `012_cupons.sql` + `013_pagamentos_cupom.sql`: tabelas de cupons e campos em pagamentos. — `Agente: Claude`
- **2026-05-22 ~06:00** — Migrations 009 e 010: Wizard v2 com colunas de add-ons, cartas, momento final. Storage bucket `fotos-presentes`. — `Agente: Claude`
- **2026-05-22 ~05:00** — Migration `008_indexes.sql`: índices em todas as FKs das tabelas child. — `Agente: Claude`
- **2026-05-21 ~20:00** — Migration `007_amori_plans.sql`: seed dos 3 planos (Essencial, Universo, Amor Eterno). — `Agente: Claude`
- **2026-05-21 ~18:00** — Migration `006_amori_schema.sql`: criação do schema v2 do Espaço AmOri. — `Agente: Claude`
- **2026-05-21 ~15:00** — Migrations 001–005: schema base (profiles, plans, subscriptions, admin). — `Agente: Claude`

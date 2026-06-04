# Plano Fase 5 — Enriquecimento de Pagamentos (API Mercado Pago)

> **Status:** Em planejamento ⏳ | Aprovação pendente  
> **Data:** 2026-05-29  
> **Dependências:** Fases 1–3 concluídas, sidebar nested nav concluída

---

## Diagnóstico Atual

### Schema `pagamentos_presentes` (hoje)
```
id, presente_id, tipo, transacao_id, valor, metodo, status,
gateway_raw (jsonb), cupom_id, valor_desconto, created_at
```

**Problemas:**
- `gateway_raw` armazena dados brutos mas não é consultável/indexável
- Status do MP é mapeado para 3 estados genéricos (`pendente/aprovado/falhou`)
- Não há rastreabilidade do `payment_id` numérico do MP
- Não há visibilidade de taxas, parcelamento, liberação de dinheiro
- Não há distinção entre produção e sandbox (`live_mode`)
- Ações do admin são binárias (cancelar/reembolsar/desativar)

### Webhook (hoje)
- Consulta API MP → mapeia status → chama RPC `processar_webhook_mp`
- RPC atualiza apenas `status` e `transacao_id`
- Dados ricos do MP (`net_received_amount`, `fee_details`, `qr_code`) são descartados

---

## Visão Final

Painel de pagamentos como **controle financeiro completo:**
- Dashboard com receita líquida, taxa de conversão, split PIX/cartão, dinheiro a liberar
- Tabela com método de pagamento (ícone), parcelas, valor líquido, liberação, ambiente
- Modal de detalhes com dados do comprador, PIX copia-cola, timeline, reembolsos
- Ações: cancelar, reembolsar total/parcial, reenviar PIX, desativar/reativar presente, sincronizar com MP
- Badge "TESTE" para transações sandbox

---

## Estratégia de Implementação

### Abordagem: Colunas estruturadas + JSONB enriquecido

**Por que não só JSONB?**
- `gateway_raw` continua como "fonte da verdade" para dados complexos (fee_details, refunds)
- Colunas próprias para campos consultáveis/filtráveis: `status_detail`, `payment_method_id`, `net_received_amount`, `money_release_status`, `live_mode`
- Isso permite filtros SQL rápidos (`where live_mode = false`, `where money_release_status = 'pending'`) sem parse de JSONB

---

## Fases de Implementação (sequência)

### Bloco A — Fundação de Dados (1h)
**Arquivos:**
- `supabase/migrations/022_pagamentos_enriquecido.sql` — colunas novas
- `supabase/migrations/023_webhook_enriquecido.sql` — RPC atualizada
- `app/api/mercadopago/webhook/route.ts` — passar dados completos para RPC

**Colunas novas:**
```sql
mp_payment_id          bigint          -- ID numérico do MP
status_detail          varchar(50)     -- accredited, pending_contingency, etc.
payment_method_id      varchar(30)     -- pix, visa, mastercard, elo
payment_type_id        varchar(30)     -- credit_card, debit_card, bank_transfer
transaction_amount     numeric(10,2)   -- valor total
net_received_amount    numeric(10,2)   -- valor líquido após taxas
total_paid_amount      numeric(10,2)   -- valor pago pelo cliente
installments           int default 1   -- parcelas
installment_amount     numeric(10,2)   -- valor de cada parcela
date_approved          timestamptz     -- data de aprovação
money_release_date     timestamptz     -- data de liberação do dinheiro
money_release_status   varchar(20)     -- pending, released, blocked
payer_email            varchar(255)    -- email do comprador
payer_document         varchar(20)     -- CPF/CNPJ
payer_name             varchar(255)    -- nome do comprador
qr_code                text            -- PIX copia-cola
ticket_url             varchar(500)    -- comprovante PIX
live_mode              boolean default true  -- produção vs sandbox
```

**Índices:**
```sql
idx_pagamentos_mp_payment_id
idx_pagamentos_status_detail
idx_pagamentos_payment_method
idx_pagamentos_live_mode
idx_pagamentos_money_release_status
idx_pagamentos_date_approved
```

**RPC `processar_webhook_mp` v2:**
- Recebe parâmetros adicionais: `p_payment_method_id`, `p_net_amount`, `p_qr_code`, etc.
- Grava em `pagamentos_presentes` todas as colunas novas
- Mantém atomicidade (tudo na mesma transação PL/pgSQL)

**Webhook route:**
- Após consultar MP, extrai todos os campos relevantes
- Passa para RPC em um único objeto JSONB como parâmetro genérico (evita 20 parâmetros posicionais)
- Alternativa: usar função PL/pgSQL com parâmetro `jsonb` único

### Bloco B — Dashboard Financeiro (1h)
**Arquivos:**
- `components/admin/AdminFinanceiroResumo.tsx` — novo componente
- `app/admin/page.tsx` — integrar no dashboard

**4 cards:**
1. **Receita Líquida** — `sum(net_received_amount)` com badge de taxa MP (%)
2. **Taxa de Conversão** — `count(approved) / count(total)` 
3. **PIX vs Cartão** — split visual com progress bar
4. **A Liberar** — `sum(net_received_amount) where money_release_status = 'pending'`

**Filtro de período:** 7d / 30d / 90d / all (client component simples)

### Bloco C — Tabela de Pagamentos v2 (1h)
**Arquivos:**
- `app/admin/pagamentos/page.tsx` — atualizar colunas
- `app/admin/pagamentos/one-time/page.tsx` — atualizar colunas
- `components/admin/ui/AdminBadge.tsx` — adicionar variants

**Novas colunas na tabela:**
- Método (ícone `QrCode` ou `CreditCard`) + label
- Parcelas (ex: "3x R$ 33,33")
- Valor líquido (cinza, menor)
- Liberação (badge: `released` ✅, `pending` ⏳, `blocked` 🔒)
- Ambiente (badge "TESTE" laranja quando `live_mode = false`)

**Novos filtros:**
- Método de pagamento: PIX / Cartão
- Ambiente: Produção / Teste
- Liberação: Liberado / Pendente / Bloqueado

### Bloco D — Modal de Detalhes Enriquecido (1h)
**Arquivos:**
- `components/admin/AdminPagamentoDetalhes.tsx` — novo modal

**Seções:**
1. **Header** — MP ID + método (ícone) + badge TESTE
2. **Status Card** — cor por status + `status_detail` traduzido
3. **Grid Financeiro** (2x2):
   - Valor da transação (bruto)
   - Valor líquido (verde)
   - Taxas MP (vermelho, com breakdown)
   - Liberação (status + data)
4. **Comprador** — nome, email, documento, método
5. **Presente** — descrição, código, link direto, status ativo/inativo
6. **PIX** — QR code copia-cola + link comprovante
7. **Reembolsos** — listagem (se houver)
8. **Timeline** — criado → aprovado → liberado
9. **Ações rápidas** — Copiar JSON, Sincronizar MP

### Bloco E — Ações Avançadas (1h)
**Arquivos:**
- `components/admin/AdminPagamentoActions.tsx` — refactor
- `app/api/admin/pagamentos/[id]/sync/route.ts` — sincronizar com MP
- `app/api/admin/pagamentos/[id]/reenviar-pix/route.ts` — reenviar PIX
- `app/api/admin/pagamentos/[id]/reembolso-parcial/route.ts` — reembolso parcial
- `app/api/admin/pagamentos/[id]/reativar/route.ts` — reativar presente
- `lib/pagamento/adminPagamentoActions.ts` — adicionar funções

**Novas ações:**
- **Reenviar PIX** — envia `qr_code` por email (só quando `pending` + `pix`)
- **Reembolso Parcial** — input de valor ou 50% rápido
- **Reativar Presente** — libera acesso novamente
- **Sincronizar com MP** — consulta API em tempo real, atualiza banco

### Bloco F — API de Sincronização Manual (30min)
**Arquivos:**
- `app/api/admin/pagamentos/[id]/sync/route.ts`

**Fluxo:**
1. Recebe `pagamentoId`
2. Busca `transacao_id` e `mp_payment_id` no banco
3. Consulta `GET /v1/payments/{id}` no MP
4. Atualiza todas as colunas novas
5. Retorna `success` com diff de mudanças

---

## Checklist de Arquivos

### Novos
- [ ] `supabase/migrations/022_pagamentos_enriquecido.sql`
- [ ] `supabase/migrations/023_webhook_enriquecido.sql`
- [ ] `components/admin/AdminFinanceiroResumo.tsx`
- [ ] `components/admin/AdminPagamentoDetalhes.tsx`
- [ ] `app/api/admin/pagamentos/[id]/sync/route.ts`
- [ ] `app/api/admin/pagamentos/[id]/reenviar-pix/route.ts`
- [ ] `app/api/admin/pagamentos/[id]/reembolso-parcial/route.ts`
- [ ] `app/api/admin/pagamentos/[id]/reativar/route.ts`

### Modificados
- [ ] `app/api/mercadopago/webhook/route.ts`
- [ ] `lib/pagamento/adminPagamentoActions.ts`
- [ ] `components/admin/AdminPagamentoActions.tsx`
- [ ] `components/admin/ui/AdminBadge.tsx`
- [ ] `app/admin/page.tsx` (dashboard)
- [ ] `app/admin/pagamentos/page.tsx`
- [ ] `app/admin/pagamentos/one-time/page.tsx`

---

## Decisões Arquiteturais

1. **RPC com JSONB:** Em vez de 20 parâmetros posicionais na função PL/pgSQL, usar um único parâmetro `jsonb` contendo todos os dados do MP. Isso simplifica manutenção.

2. **Backward compatibility:** Todas as colunas novas são `nullable` ou têm `default`. Dados antigos continuam funcionando.

3. **Server-first:** Dashboard e tabela continuam como Server Components. Apenas filtros de período e ações (botões) são Client Components.

4. **Tokens da marca:** Todos os novos componentes usam `--ori-*` e `--color-*`. Nenhum hardcoded dark.

5. **Lazy loading:** `AdminFinanceiroResumo` e `AdminPagamentoDetalhes` são carregados com `next/dynamic` para não pesar o bundle inicial.

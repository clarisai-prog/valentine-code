-- 022_pagamentos_enriquecido.sql
-- Enriquece pagamentos_presentes com dados estruturados da API Mercado Pago.
-- Objetivo: tornar consultáveis/indexáveis campos antes apenas em gateway_raw (jsonb).
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. Colunas novas ──────────────────────────────────────────────────────

alter table public.pagamentos_presentes
  add column if not exists mp_payment_id        bigint,
  add column if not exists status_detail          varchar(50),
  add column if not exists payment_method_id      varchar(30),
  add column if not exists payment_type_id        varchar(30),
  add column if not exists transaction_amount     numeric(10,2),
  add column if not exists net_received_amount    numeric(10,2),
  add column if not exists total_paid_amount      numeric(10,2),
  add column if not exists installments           int default 1,
  add column if not exists installment_amount     numeric(10,2),
  add column if not exists date_approved          timestamptz,
  add column if not exists money_release_date     timestamptz,
  add column if not exists money_release_status   varchar(20) check (money_release_status in ('pending','released','blocked')),
  add column if not exists payer_email            varchar(255),
  add column if not exists payer_document         varchar(20),
  add column if not exists payer_name             varchar(255),
  add column if not exists qr_code                text,
  add column if not exists ticket_url             varchar(500),
  add column if not exists live_mode              boolean default true;

-- ─── 2. Índices para consultas administrativas ─────────────────────────────

create index if not exists idx_pagamentos_mp_payment_id
  on public.pagamentos_presentes(mp_payment_id);

create index if not exists idx_pagamentos_status_detail
  on public.pagamentos_presentes(status_detail);

create index if not exists idx_pagamentos_payment_method
  on public.pagamentos_presentes(payment_method_id);

create index if not exists idx_pagamentos_live_mode
  on public.pagamentos_presentes(live_mode);

create index if not exists idx_pagamentos_money_release_status
  on public.pagamentos_presentes(money_release_status);

create index if not exists idx_pagamentos_date_approved
  on public.pagamentos_presentes(date_approved);

-- ─── 3. Comentários documentando origem dos dados ──────────────────────────

comment on column public.pagamentos_presentes.mp_payment_id is
  'ID numérico do pagamento no Mercado Pago (ex: 1234567890). Fonte: API MP /v1/payments/{id}.';

comment on column public.pagamentos_presentes.status_detail is
  'Status granular do MP: accredited, pending_contingency, cc_rejected_bad_filled_card_number, etc.';

comment on column public.pagamentos_presentes.net_received_amount is
  'Valor líquido após taxas do Mercado Pago. Fonte: transaction_details.net_received_amount.';

comment on column public.pagamentos_presentes.money_release_status is
  'pending = dinheiro ainda não caiu na conta MP; released = liberado; blocked = bloqueado (chargeback/risco).';

comment on column public.pagamentos_presentes.live_mode is
  'true = produção (dinheiro real); false = sandbox/teste. Badge "TESTE" no admin quando false.';

-- 013_pagamentos_cupom.sql
-- Adiciona campos de cupom em pagamentos_presentes.

alter table public.pagamentos_presentes
  add column if not exists cupom_id uuid references public.cupons(id) on delete set null;

alter table public.pagamentos_presentes
  add column if not exists valor_desconto numeric(10,2) not null default 0;

-- Índice para consulta rápida
create index if not exists idx_pagamentos_cupom_id on public.pagamentos_presentes(cupom_id);

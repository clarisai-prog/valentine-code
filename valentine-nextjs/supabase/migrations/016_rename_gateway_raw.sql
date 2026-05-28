-- Migration 016: Renomear pagbank_order → gateway_raw em pagamentos_presentes
-- O nome legado 'pagbank_order' não faz sentido agora que usamos Mercado Pago.

alter table public.pagamentos_presentes
  rename column pagbank_order to gateway_raw;

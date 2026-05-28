-- Migration 014: Atualizar check constraint de pagamentos_presentes.metodo
-- para aceitar os novos métodos do Mercado Pago (e InfinitePay legado).

-- Primeiro, remover o constraint antigo (se existir)
alter table public.pagamentos_presentes
  drop constraint if exists pagamentos_presentes_metodo_check;

-- Criar novo constraint com todos os métodos válidos
alter table public.pagamentos_presentes
  add constraint pagamentos_presentes_metodo_check
  check (metodo in ('pix', 'cartao', 'infinitepay', 'mercadopago_pix', 'mercadopago_cartao'));

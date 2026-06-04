-- 035: upgrade de plano após pago (cobrança do delta)
-- A reconciliação de pagamento é genérica (processar_webhook_mp marca o pagamento
-- 'aprovado' sem olhar o tipo). Para o upgrade, um TRIGGER isolado sobe o plano_tipo
-- quando um pagamento tipo='upgrade' vira 'aprovado' — sem tocar na função compartilhada.

-- 1) permitir tipo='upgrade'
alter table public.pagamentos_presentes drop constraint if exists pagamentos_presentes_tipo_check;
alter table public.pagamentos_presentes
  add constraint pagamentos_presentes_tipo_check check (tipo in ('plano', 'addon_jogo', 'upgrade'));

-- 2) plano alvo do upgrade (1..3)
alter table public.pagamentos_presentes
  add column if not exists plano_destino smallint check (plano_destino between 1 and 3);

-- 3) trigger: ao aprovar um upgrade, sobe plano_tipo (só sobe — bloqueia downgrade)
create or replace function public.aplicar_upgrade_plano()
returns trigger language plpgsql as $$
begin
  if new.tipo = 'upgrade'
     and new.status = 'aprovado'
     and (old.status is distinct from 'aprovado')
     and new.plano_destino is not null then
    update public.presentes
      set plano_tipo = new.plano_destino
      where id = new.presente_id
        and plano_tipo < new.plano_destino;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_aplicar_upgrade_plano on public.pagamentos_presentes;
create trigger trg_aplicar_upgrade_plano
  after update on public.pagamentos_presentes
  for each row execute function public.aplicar_upgrade_plano();

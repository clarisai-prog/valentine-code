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

-- 3) trigger: ao aprovar um upgrade, sobe plano_tipo (só sobe — bloqueia downgrade).
--    CRÍTICO: a experiência destrava o conteúdo pelas FLAGS addon_* (normalize.ts),
--    não pelo plano. Então o upgrade precisa LIGAR os add-ons que o plano destino
--    inclui (PLANO_INCLUI_ADDONS): plano 2 = jornada + céu; plano 3 = + momento final.
--    Também estende a validade (expira_em) conforme o plano destino (3/6/12 meses),
--    sem nunca encurtar (greatest).
create or replace function public.aplicar_upgrade_plano()
returns trigger language plpgsql as $$
begin
  if new.tipo = 'upgrade'
     and new.status = 'aprovado'
     and (old.status is distinct from 'aprovado')
     and new.plano_destino is not null then
    update public.presentes
      set plano_tipo          = new.plano_destino,
          -- add-ons inclusos no plano destino (espelha PLANO_INCLUI_ADDONS)
          addon_jogo          = case when new.plano_destino >= 2 then true else addon_jogo end,
          addon_ceu_estelar   = case when new.plano_destino >= 2 then true else addon_ceu_estelar end,
          addon_momento_final = case when new.plano_destino >= 3 then true else addon_momento_final end,
          -- estende validade (nunca encurta): 3/6/12 meses a partir de agora
          expira_em = greatest(
            coalesce(expira_em, now()),
            now() + (case new.plano_destino
                       when 3 then interval '12 months'
                       when 2 then interval '6 months'
                       else interval '3 months'
                     end)
          )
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

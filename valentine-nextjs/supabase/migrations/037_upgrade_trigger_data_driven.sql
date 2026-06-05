-- 037: trigger de upgrade data-driven (depende da 036 = tabela planos).
-- No modelo de matriz (plano_recursos é autoritativo), o upgrade NÃO precisa mais
-- setar as flags addon_* — os recursos inclusos no plano destino ativam pela matriz
-- na experiência. O trigger só:
--   1) sobe plano_tipo (continua "só sobe": plano_tipo < destino),
--   2) estende expira_em pela validade do plano destino (lida da tabela `planos`,
--      com fallback caso a linha não exista).
-- Isso evita divergência quando a Carolina editar a matriz no admin (a 035/3412c73
-- setava flags por threshold fixo, que passaria por cima da edição).

create or replace function public.aplicar_upgrade_plano()
returns trigger language plpgsql as $$
declare
  v_meses int;
begin
  if new.tipo = 'upgrade'
     and new.status = 'aprovado'
     and (old.status is distinct from 'aprovado')
     and new.plano_destino is not null then

    select validade_meses into v_meses from public.planos where tipo = new.plano_destino;
    v_meses := coalesce(v_meses, case new.plano_destino when 3 then 12 when 2 then 6 else 3 end);

    update public.presentes
      set plano_tipo = new.plano_destino,
          expira_em  = greatest(coalesce(expira_em, now()), now() + (v_meses || ' months')::interval)
      where id = new.presente_id
        and plano_tipo < new.plano_destino;
  end if;
  return new;
end;
$$;

-- trigger já existe (035); a função foi substituída acima. Recria por segurança/idempotência.
drop trigger if exists trg_aplicar_upgrade_plano on public.pagamentos_presentes;
create trigger trg_aplicar_upgrade_plano
  after update on public.pagamentos_presentes
  for each row execute function public.aplicar_upgrade_plano();

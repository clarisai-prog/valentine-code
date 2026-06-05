-- 038: aplica a VALIDADE do plano na ativação (preenche expira_em).
-- Hoje a ativação normal (webhook/processar_webhook_mp, aprovação de preview, admin)
-- só faz status_ativo = true e NUNCA grava expira_em → o presente nunca expira, mesmo
-- com "validade (meses)" editada no admin. Este trigger BEFORE UPDATE preenche expira_em
-- na transição false→true (se ainda nulo), lendo validade_meses da tabela planos.
-- Cobre TODOS os caminhos de ativação num único lugar (depende da 036 = tabela planos).
-- Não conflita com a 037 (upgrade): lá status_ativo já é true, então o guard não dispara.

create or replace function public.set_expira_em_na_ativacao()
returns trigger language plpgsql as $$
declare
  v_meses int;
begin
  if new.status_ativo = true
     and (old.status_ativo is distinct from true)
     and new.expira_em is null then
    select validade_meses into v_meses from public.planos where tipo = new.plano_tipo;
    v_meses := coalesce(v_meses, case new.plano_tipo when 3 then 12 when 2 then 6 else 3 end);
    new.expira_em := now() + (v_meses || ' months')::interval;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_expira_em on public.presentes;
create trigger trg_set_expira_em
  before update on public.presentes
  for each row execute function public.set_expira_em_na_ativacao();

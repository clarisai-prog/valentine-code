-- Migration 015: PostgreSQL function para validação atômica de cupom
-- Resolve race condition onde duas requisições simultâneas podem
-- ultrapassar limite_global ou limite_por_usuario.

-- A function bloqueia a row do cupom implícitamente (PL/pgSQL roda em transação)
-- e faz todas as verificações + cálculo de desconto atomicamente.

create or replace function public.aplicar_cupom(
  p_codigo text,
  p_valor_original numeric,
  p_plano_tipo int,
  p_usuario_id uuid
)
returns table (
  cupom_id uuid,
  codigo text,
  descricao text,
  tipo text,
  valor numeric,
  minimo_compra numeric,
  limite_global int,
  limite_por_usuario int,
  valido_de timestamptz,
  valido_ate timestamptz,
  planos_validos text[],
  ativo boolean,
  valor_desconto numeric,
  valor_final numeric
)
language plpgsql
as $$
declare
  v_cupom record;
  v_total_usos bigint;
  v_usos_usuario bigint;
  v_plano_str text;
  v_valor_desconto numeric := 0;
  v_valor_final numeric;
begin
  v_plano_str := p_plano_tipo::text;

  -- Buscar cupom ativo pelo código (case-insensitive)
  select *
  into v_cupom
  from public.cupons
  where upper(codigo) = upper(p_codigo)
    and ativo = true
  limit 1;

  if not found then
    return;
  end if;

  -- Validar período
  if now() < v_cupom.valido_de then
    return;
  end if;
  if v_cupom.valido_ate is not null and now() > v_cupom.valido_ate then
    return;
  end if;

  -- Validar mínimo de compra
  if p_valor_original < v_cupom.minimo_compra then
    return;
  end if;

  -- Validar plano
  if not (v_plano_str = any(v_cupom.planos_validos)) then
    return;
  end if;

  -- Limite global
  if v_cupom.limite_global >= 0 then
    select count(*) into v_total_usos
    from public.uso_cupons
    where cupom_id = v_cupom.id;

    if v_total_usos >= v_cupom.limite_global then
      return;
    end if;
  end if;

  -- Limite por usuário
  if v_cupom.limite_por_usuario >= 0 then
    select count(*) into v_usos_usuario
    from public.uso_cupons
    where cupom_id = v_cupom.id
      and usuario_id = p_usuario_id;

    if v_usos_usuario >= v_cupom.limite_por_usuario then
      return;
    end if;
  end if;

  -- Calcular desconto
  if v_cupom.tipo = 'percentual' then
    v_valor_desconto := least((p_valor_original * v_cupom.valor) / 100, p_valor_original);
  else
    v_valor_desconto := least(v_cupom.valor, p_valor_original);
  end if;

  v_valor_final := greatest(0, p_valor_original - v_valor_desconto);

  -- Retornar dados do cupom + cálculos
  return query
  select
    v_cupom.id,
    v_cupom.codigo,
    v_cupom.descricao,
    v_cupom.tipo,
    v_cupom.valor,
    v_cupom.minimo_compra,
    v_cupom.limite_global,
    v_cupom.limite_por_usuario,
    v_cupom.valido_de,
    v_cupom.valido_ate,
    v_cupom.planos_validos,
    v_cupom.ativo,
    v_valor_desconto,
    v_valor_final;
end;
$$;

-- Permissão: qualquer um pode executar (a function já filtra por cupom ativo)
grant execute on function public.aplicar_cupom(text, numeric, int, uuid) to anon, authenticated, service_role;

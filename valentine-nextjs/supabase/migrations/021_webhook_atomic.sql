-- 021_webhook_atomic.sql
-- Atomicidade do webhook Mercado Pago em transação PostgreSQL.
--
-- O fluxo do webhook faz 4 operações sequenciais sem transação:
--   1. processed_notifications.insert
--   2. pagamentos_presentes.update
--   3. presentes.update (liberação)
--   4. uso_cupons.insert
--
-- Se o servidor cair entre (1) e (2), a notificação fica marcada como
-- processada mas o pagamento nunca é atualizado. Esta função encapsula
-- tudo em uma transação implícita PL/pgSQL, garantindo atomicidade.
--
-- A deduplicação acontece dentro da mesma transação via ON CONFLICT,
-- permitindo reprocessamento seguro se o MP reenviar.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. Constraint anti-duplicação em uso_cupons ─────────────────────────────
-- Garante que um usuário não use o mesmo cupom 2x (race-condition safe).

do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'uso_cupons_unique_cupom_usuario'
  ) then
    alter table public.uso_cupons
      add constraint uso_cupons_unique_cupom_usuario unique (cupom_id, usuario_id);
  end if;
end $$;

-- ─── 2. Função atômica de processamento de webhook ─────────────────────────

create or replace function public.processar_webhook_mp(
  p_notification_id   text,
  p_order_id          text,
  p_payment_id        text,
  p_novo_status       text
)
returns table (
  result        text,
  pagamento_id  uuid,
  presente_id   uuid
)
language plpgsql
as $$
declare
  v_pagamento     record;
  v_usuario_id    uuid;
  v_valor_original numeric;
begin
  -- 1. Deduplicação atômica.
  -- Se a notificação já existe, retorna imediatamente (idempotente).
  insert into public.processed_notifications (notification_id, processed_at)
  values (p_notification_id, now())
  on conflict (notification_id) do nothing;

  if not found then
    result       := 'already_processed';
    pagamento_id := null;
    presente_id  := null;
    return next;
    return;
  end if;

  -- 2. Buscar pagamento local por transacao_id (order ou payment)
  select pp.id, pp.presente_id, pp.status, pp.cupom_id, pp.valor, pp.valor_desconto
  into v_pagamento
  from public.pagamentos_presentes pp
  where pp.transacao_id = p_order_id
     or pp.transacao_id = p_payment_id
  limit 1;

  if not found then
    result       := 'not_found';
    pagamento_id := null;
    presente_id  := null;
    return next;
    return;
  end if;

  pagamento_id := v_pagamento.id;
  presente_id  := v_pagamento.presente_id;

  -- 3. Se o status já for o desejado, não faz nada (idempotente)
  if v_pagamento.status = p_novo_status then
    result := 'no_change';
    return next;
    return;
  end if;

  -- 4. Atualizar status do pagamento
  update public.pagamentos_presentes
  set status       = p_novo_status,
      transacao_id = coalesce(nullif(p_payment_id, ''), transacao_id)
  where id = v_pagamento.id;

  -- 5. Se aprovado, liberar presente e registrar cupom (tudo na mesma transação)
  if p_novo_status = 'aprovado' then
    -- Liberar presente (só se ainda não estiver ativo — idempotente)
    update public.presentes
    set status_ativo    = true,
        status_pagamento = 'pago'
    where id = v_pagamento.presente_id
      and status_ativo = false;

    -- Registrar uso do cupom, se houver
    if v_pagamento.cupom_id is not null then
      select p.usuario_id into v_usuario_id
      from public.presentes p
      where p.id = v_pagamento.presente_id;

      if v_usuario_id is not null then
        v_valor_original := v_pagamento.valor + v_pagamento.valor_desconto;

        insert into public.uso_cupons (
          cupom_id, usuario_id, pagamento_id,
          valor_original, valor_desconto, valor_final
        )
        values (
          v_pagamento.cupom_id, v_usuario_id, v_pagamento.id,
          v_valor_original, v_pagamento.valor_desconto, v_pagamento.valor
        )
        on conflict on constraint uso_cupons_unique_cupom_usuario do nothing;
      end if;
    end if;
  end if;

  result := 'success';
  return next;
end;
$$;

-- Permissão: service_role (supabaseAdmin) e authenticated precisam executar
grant execute on function public.processar_webhook_mp(text, text, text, text)
  to anon, authenticated, service_role;

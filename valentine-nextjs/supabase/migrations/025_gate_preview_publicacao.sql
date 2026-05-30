-- 025_gate_preview_publicacao.sql
-- Liga o GATE de publicação da etapa de Preview/Inspeção (F4).
--
-- Recria processar_webhook_mp (base: 023) mudando SÓ o passo 6: a ativação
-- (status_ativo = true) passa a exigir preview_aprovado_em != null. Pagamento
-- aprovado SEM preview aprovado deixa o presente PAGO porém INATIVO; o criador
-- aprova depois (aprovarPreview) e o presente vai ao ar — gate de dupla
-- condição (pago E aprovado, em qualquer ordem). O resto da função é idêntico.
-- ════════════════════════════════════════════════════════════════════════════

create or replace function public.processar_webhook_mp(
  p_notification_id   text,
  p_order_id          text,
  p_payment_id        text,
  p_novo_status       text,
  p_mp_data           jsonb default null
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
  v_mp_payment_id bigint;
  v_status_detail text;
  v_payment_method_id text;
  v_payment_type_id text;
  v_transaction_amount numeric(10,2);
  v_net_received_amount numeric(10,2);
  v_total_paid_amount numeric(10,2);
  v_installments int;
  v_installment_amount numeric(10,2);
  v_date_approved timestamptz;
  v_money_release_date timestamptz;
  v_money_release_status text;
  v_payer_email text;
  v_payer_document text;
  v_payer_name text;
  v_qr_code text;
  v_ticket_url text;
  v_live_mode boolean;
begin
  -- ─── 1. Deduplicação atômica ───────────────────────────────────────────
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

  -- ─── 2. Buscar pagamento local ───────────────────────────────────────────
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

  -- ─── 3. Se status já for o desejado, não faz nada ────────────────────────
  if v_pagamento.status = p_novo_status then
    result := 'no_change';
    return next;
    return;
  end if;

  -- ─── 4. Extrair dados enriquecidos do jsonb ────────────────────────────
  if p_mp_data is not null then
    v_mp_payment_id      := (p_mp_data->>'mp_payment_id')::bigint;
    v_status_detail       := p_mp_data->>'status_detail';
    v_payment_method_id   := p_mp_data->>'payment_method_id';
    v_payment_type_id     := p_mp_data->>'payment_type_id';
    v_transaction_amount  := (p_mp_data->>'transaction_amount')::numeric;
    v_net_received_amount := (p_mp_data->>'net_received_amount')::numeric;
    v_total_paid_amount   := (p_mp_data->>'total_paid_amount')::numeric;
    v_installments        := (p_mp_data->>'installments')::int;
    v_installment_amount  := (p_mp_data->>'installment_amount')::numeric;
    v_date_approved       := (p_mp_data->>'date_approved')::timestamptz;
    v_money_release_date  := (p_mp_data->>'money_release_date')::timestamptz;
    v_money_release_status:= p_mp_data->>'money_release_status';
    v_payer_email         := p_mp_data->>'payer_email';
    v_payer_document      := p_mp_data->>'payer_document';
    v_payer_name          := p_mp_data->>'payer_name';
    v_qr_code             := p_mp_data->>'qr_code';
    v_ticket_url          := p_mp_data->>'ticket_url';
    v_live_mode           := (p_mp_data->>'live_mode')::boolean;
  end if;

  -- ─── 5. Atualizar pagamento com dados enriquecidos ─────────────────────
  update public.pagamentos_presentes
  set status               = p_novo_status,
      transacao_id         = coalesce(nullif(p_payment_id, ''), transacao_id),
      mp_payment_id        = coalesce(v_mp_payment_id, mp_payment_id),
      status_detail        = coalesce(v_status_detail, status_detail),
      payment_method_id    = coalesce(v_payment_method_id, payment_method_id),
      payment_type_id      = coalesce(v_payment_type_id, payment_type_id),
      transaction_amount   = coalesce(v_transaction_amount, transaction_amount),
      net_received_amount  = coalesce(v_net_received_amount, net_received_amount),
      total_paid_amount    = coalesce(v_total_paid_amount, total_paid_amount),
      installments         = coalesce(v_installments, installments),
      installment_amount   = coalesce(v_installment_amount, installment_amount),
      date_approved        = coalesce(v_date_approved, date_approved),
      money_release_date   = coalesce(v_money_release_date, money_release_date),
      money_release_status = coalesce(v_money_release_status, money_release_status),
      payer_email          = coalesce(v_payer_email, payer_email),
      payer_document       = coalesce(v_payer_document, payer_document),
      payer_name           = coalesce(v_payer_name, payer_name),
      qr_code              = coalesce(v_qr_code, qr_code),
      ticket_url           = coalesce(v_ticket_url, ticket_url),
      live_mode            = coalesce(v_live_mode, live_mode)
  where id = v_pagamento.id;

  -- ─── 6. Se aprovado: marca pago SEMPRE; publica só se preview aprovado ──
  if p_novo_status = 'aprovado' then
    -- Marca o pagamento como pago independentemente do gate.
    update public.presentes
    set status_pagamento = 'pago'
    where id = v_pagamento.presente_id;

    -- GATE: só ativa (publica) se o criador/admin já aprovou o preview.
    -- Se ainda não aprovado, fica pago + inativo; aprovarPreview() publica depois.
    update public.presentes
    set status_ativo = true
    where id = v_pagamento.presente_id
      and status_ativo = false
      and preview_aprovado_em is not null;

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

-- Permissões (mantém mesmos grants da 023)
grant execute on function public.processar_webhook_mp(text, text, text, text, jsonb)
  to anon, authenticated, service_role;

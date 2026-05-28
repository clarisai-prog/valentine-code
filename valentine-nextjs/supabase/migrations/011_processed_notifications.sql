-- 011_processed_notifications.sql
-- Tabela de deduplicação para webhooks PagBank e Mercado Pago.
-- Garante idempotência atômica: uma notificação com mesmo notification_id
-- só é processada uma vez, mesmo em race conditions ou retries do parceiro.
--
-- Escopo: usada pelos webhooks /api/pagbank/webhook e /api/mercadopago/webhook
-- Acesso: service_role (supabaseAdmin) — não exposta via API pública.

CREATE TABLE IF NOT EXISTS public.processed_notifications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id text NOT NULL UNIQUE,
  processed_at  timestamptz NOT NULL DEFAULT now()
);

-- Índice para consulta rápida de existência (webhook hot path)
CREATE INDEX IF NOT EXISTS idx_processed_notifications_lookup
  ON public.processed_notifications (notification_id);

-- Índice para limpeza periódica (reter 90 dias, remover antigas via cron futuro)
CREATE INDEX IF NOT EXISTS idx_processed_notifications_processed_at
  ON public.processed_notifications (processed_at);

-- Comentário documentando o propósito
COMMENT ON TABLE public.processed_notifications IS
  'Deduplicação de notificações PagBank e Mercado Pago. Cada notification_id é único e processado uma única vez.';

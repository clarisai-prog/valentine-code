-- 024_preview_aprovacao.sql
-- Etapa de Preview/Inspeção (F3): coluna de aprovação do preview pelo criador/admin.
--
-- ESCOPO desta migration: SÓ a coluna + backfill. O gate de publicação
-- (bloquear a ativação até o preview ser aprovado) NÃO entra aqui de propósito —
-- a ativação é automática no webhook de pagamento (RPC processar_webhook_mp) e a
-- UI de aprovação do criador só chega na F4. Ligar o gate antes da F4 travaria
-- presentes pagos sem caminho de aprovação. O gate entra junto com a F4.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.presentes
  add column if not exists preview_aprovado_em timestamptz;

comment on column public.presentes.preview_aprovado_em is
  'Quando o criador/admin aprovou o preview dos dados (etapa de inspeção). NULL = não aprovado. Gate de publicação entra na F4.';

-- R4 (auditoria): backfill dos presentes JÁ ATIVOS para o gate futuro não
-- invalidá-los retroativamente. Usa o melhor sinal disponível de "já estava no ar".
update public.presentes
set preview_aprovado_em = coalesce(preview_aprovado_em, primeiro_acesso_em, created_at)
where status_ativo = true
  and preview_aprovado_em is null;

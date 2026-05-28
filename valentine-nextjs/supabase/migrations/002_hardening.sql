-- ════════════════════════════════════════════════════════════════════════════
-- 002_hardening.sql — Production hardening
-- ════════════════════════════════════════════════════════════════════════════
-- Idempotente: pode rodar váltiplas vezes sem efeitos colaterais.
--
-- NOTA: Triggers, constraints, índices e policies das tabelas v1 (projects,
-- project_sections, analytics_events, project_acceptances, loved_songs,
-- quiz_responses, uploads) e do bucket de storage "media" foram removidos
-- desta migração após cleanup do schema (sessão 2026-05-28).
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. updated_at automático ────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

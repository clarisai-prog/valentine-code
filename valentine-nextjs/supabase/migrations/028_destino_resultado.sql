-- 028_destino_resultado.sql
-- Modo Destino (medidor de compatibilidade): coluna que materializa o resultado
-- gerado (score + leitura por IA) na tabela presentes. NULL = ainda não gerado.
-- Princípio: dado finalizado fica ARMAZENADO (inspecionável), não recalculado no read.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.presentes
  add column if not exists destino_resultado jsonb;

comment on column public.presentes.destino_resultado is
  'Modo Destino: { score (70-98), leitura (texto IA), geradoEm }. NULL = não gerado. Gate: plano_tipo>=2 + modulos_ativos.modo_destino + 2 signos.';

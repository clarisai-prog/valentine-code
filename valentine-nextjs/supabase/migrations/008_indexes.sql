-- 008_indexes.sql
-- Índices em FKs de tabelas child sem cobertura — melhora queries por presente_id em escala.

create index if not exists idx_propostas_presente_id
  on public.propostas (presente_id);

create index if not exists idx_respostas_pergunta_presente_id
  on public.respostas_pergunta (presente_id);

create index if not exists idx_mensagens_finais_presente_id
  on public.mensagens_finais (presente_id);

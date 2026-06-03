-- 029_linha_tempo_data_marco_text.sql
-- linha_tempo.data_marco: date → text.
-- Motivo: a feature (gerador por IA + TelaLinhaTempo) usa um RÓTULO livre no
-- formato "Mês AAAA" (ex.: "Fevereiro 2022"), incompatível com o tipo `date`.
-- Resultado hoje: os inserts do gerador falham (e o erro era engolido), então a
-- linha do tempo nunca persistia. Converte preservando os dados existentes
-- (formato ISO YYYY-MM-DD como texto). Tabela minúscula → rewrite desprezível.
-- Mantém NOT NULL. Reversível (text → date exige re-parse manual).
-- ════════════════════════════════════════════════════════════════════════════

alter table public.linha_tempo
  alter column data_marco type text using to_char(data_marco, 'YYYY-MM-DD');

comment on column public.linha_tempo.data_marco is
  'Rótulo livre do marco (ex.: "Fevereiro 2022" / "Mês AAAA"). Era `date` (006); convertido p/ text na 029 para casar com o gerador IA e a TelaLinhaTempo.';

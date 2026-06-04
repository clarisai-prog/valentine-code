-- 034: data por foto (galeria)
-- O gerenciador de fotos no dashboard permite editar legenda E data de cada foto.
-- A tabela só tinha created_at (timestamp do upload); esta coluna guarda a data
-- "da memória" editável pelo criador. Opcional: o código tolera a ausência
-- (GET usa select '*'); só a EDIÇÃO de data exige esta coluna.
alter table public.fotos
  add column if not exists data_foto date;

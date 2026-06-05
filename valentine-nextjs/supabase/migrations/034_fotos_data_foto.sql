-- 034: data por foto (galeria)
-- O gerenciador de fotos no dashboard permite editar legenda E data de cada foto.
-- A tabela só tinha created_at (timestamp do upload); esta coluna guarda a data
-- "da memória" editável pelo criador.
-- OBRIGATÓRIA para editar a DATA de uma foto. O cliente (GaleriaView) só envia
-- `data_foto` no PATCH quando o campo de data muda, então editar SÓ a legenda
-- funciona mesmo antes desta migration; mas qualquer edição de data exige a coluna.
alter table public.fotos
  add column if not exists data_foto date;

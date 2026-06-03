-- 031_backfill_historia_flat.sql
-- F2: canoniza a história escalar nas COLUNAS FLAT (como_conheceram,
-- cidade_encontro). O wizard já grava flat; as chaves homônimas em
-- textos_abertos / metadados_casal são resíduo do v1.
--
-- Estratégia: preenche a coluna flat a partir do jsonb SOMENTE quando a flat
-- está vazia (não-destrutivo, idempotente). NÃO sobrescreve flat já preenchido.
--
-- ⚠️ AUDITAR ANTES (princípio #6): linhas com flat E jsonb preenchidos e
--    diferentes (em geral a flat — escrita pelo wizard — é a mais recente):
--
--   select id, updated_at, como_conheceram, textos_abertos->>'como_conheceram' as jsonb_cc
--     from public.presentes
--    where coalesce(nullif(como_conheceram,''),'') <> ''
--      and coalesce(nullif(textos_abertos->>'como_conheceram',''),'') <> ''
--      and como_conheceram is distinct from textos_abertos->>'como_conheceram';
--
-- (As chaves jsonb NÃO são removidas aqui — isso é F10.)
-- ════════════════════════════════════════════════════════════════════════════

update public.presentes
   set como_conheceram = textos_abertos->>'como_conheceram'
 where coalesce(nullif(como_conheceram, ''), '') = ''
   and coalesce(nullif(textos_abertos->>'como_conheceram', ''), '') <> '';

update public.presentes
   set cidade_encontro = metadados_casal->>'cidade_encontro'
 where coalesce(nullif(cidade_encontro, ''), '') = ''
   and coalesce(nullif(metadados_casal->>'cidade_encontro', ''), '') <> '';

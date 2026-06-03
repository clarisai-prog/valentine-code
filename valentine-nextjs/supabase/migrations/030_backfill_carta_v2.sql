-- 030_backfill_carta_v2.sql
-- F1: canoniza as cartas em v2 (carta_abertura_texto / carta_abertura_assinatura).
-- Semântica: v1 `carta_texto` SEMPRE foi a carta de ABERTURA (o helper
-- wizardtypes.ts:183 já migra `carta_texto → carta_abertura_texto`). v2 separou
-- abertura + final.
--
-- Estratégia: preenche v2 a partir de v1 SOMENTE quando v2 está vazio
-- (não-destrutivo, idempotente). NÃO sobrescreve v2 já preenchido.
--
-- ⚠️ AUDITAR ANTES (princípio #6 do plano): por causa do bug do PersonalizarDrawer
-- (gravava a abertura em `carta_texto` v1), podem existir linhas com v1 E v2
-- preenchidos e DIFERENTES. Rode antes e decida caso a caso (em geral, nessas
-- linhas o `carta_texto` é o mais recente):
--
--   select id, updated_at, carta_texto, carta_abertura_texto
--     from public.presentes
--    where coalesce(nullif(carta_texto, ''), '') <> ''
--      and coalesce(nullif(carta_abertura_texto, ''), '') <> ''
--      and carta_texto is distinct from carta_abertura_texto;
--
-- (As colunas v1 NÃO são dropadas aqui — isso é F10, após estável.)
-- ════════════════════════════════════════════════════════════════════════════

update public.presentes
   set carta_abertura_texto = carta_texto
 where coalesce(nullif(carta_abertura_texto, ''), '') = ''
   and coalesce(nullif(carta_texto, ''), '') <> '';

update public.presentes
   set carta_abertura_assinatura = carta_assinatura
 where coalesce(nullif(carta_abertura_assinatura, ''), '') = ''
   and coalesce(nullif(carta_assinatura, ''), '') <> '';

-- 032_drop_legado_cartas_datas.sql
-- F10 (Contract): remove o legado já aposentado pelos read-switches.
--
-- ⛔ PRÉ-REQUISITO DE ORDEM: o código que PAROU de selecionar/ler estas colunas
-- (read-switches no normalize + limpeza dos selects de unlock/loadPresenteData/
-- admin) precisa estar **DEPLOYADO em produção ANTES** de rodar este script.
-- Se rodar antes do deploy, os SELECTs do código antigo quebram (coluna some).
--
-- Seguro: os dados já migraram para v2/flat (backfills 030/031, 0 divergências
-- confirmadas). Reversível recriando as colunas vazias (o dado vive no v2/flat).
-- ════════════════════════════════════════════════════════════════════════════

-- Cartas v1 — abertura migrada p/ carta_abertura_texto/assinatura (030)
alter table public.presentes drop column if exists carta_texto;
alter table public.presentes drop column if exists carta_assinatura;

-- Datas v1 — legado morto; canônico = momento_tipo/subtipo + marco_zero_data
alter table public.presentes drop column if exists data_especial;
alter table public.presentes drop column if exists data_especial_tipo;
alter table public.presentes drop column if exists data_especial_motivo;

-- Chaves jsonb homônimas de história — canônico = colunas flat (backfill 031).
-- Remove SÓ a chave (preserva o resto de textos_abertos/metadados_casal, incl. o perfil).
update public.presentes
   set textos_abertos = textos_abertos - 'como_conheceram'
 where textos_abertos ? 'como_conheceram';

update public.presentes
   set metadados_casal = metadados_casal - 'cidade_encontro'
 where metadados_casal ? 'cidade_encontro';

-- Depois de aplicar: regenerar lib/db-types.ts (as colunas dropadas saem do tipo).

-- 026_backfill_proposta_momento_final.sql
-- Backfill da Proposta (Momento Final): materializa na tabela `propostas` a
-- pergunta que estava só nas colunas flat `momento_final_*`, para presentes que
-- compraram o add-on (addon_momento_final = true) e ainda não têm linha em
-- propostas. A experiência lê a tabela `propostas` (gate: addon_momento_final);
-- sem este backfill, presentes antigos não mostrariam a pergunta.
--
-- Idempotente: só insere onde falta (propostas.presente_id é UNIQUE + NOT EXISTS).
-- ════════════════════════════════════════════════════════════════════════════

insert into public.propostas (presente_id, pergunta, label_sim, label_nao)
select
  p.id,
  p.momento_final_pergunta,
  coalesce(nullif(p.momento_final_label_sim, ''), 'Sim'),
  coalesce(nullif(p.momento_final_label_nao, ''), 'Não')
from public.presentes p
where p.addon_momento_final = true
  and coalesce(p.momento_final_pergunta, '') <> ''
  and not exists (
    select 1 from public.propostas pr where pr.presente_id = p.id
  );

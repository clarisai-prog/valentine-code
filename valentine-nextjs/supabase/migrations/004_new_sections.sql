-- ════════════════════════════════════════════════════════════════════════════
-- 004_new_sections.sql — Novas seções de experiência
-- ════════════════════════════════════════════════════════════════════════════

-- Adiciona data e cidade do relacionamento ao projeto
alter table public.projects
  add column if not exists relationship_date timestamptz,
  add column if not exists relationship_city text;

-- Expande os tipos de seção permitidos
alter table public.project_sections
  drop constraint if exists project_sections_type_check;

alter table public.project_sections
  add constraint project_sections_type_check
  check (type in (
    'typewriter_letter', 'sealed_letter', 'flip_cards', 'playlist',
    'photo_gallery', 'love_quiz', 'harmony_meter', 'yes_no_proposal',
    'relationship_timer', 'timeline', 'couple_wrapped', 'achievements', 'curiosities'
  ));

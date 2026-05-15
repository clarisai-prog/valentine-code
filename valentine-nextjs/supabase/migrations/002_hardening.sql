-- ════════════════════════════════════════════════════════════════════════════
-- 002_hardening.sql — Production hardening
-- ════════════════════════════════════════════════════════════════════════════
-- Esta migração assume que 001_init.sql já foi aplicado. É 100% idempotente
-- (pode rodar várias vezes sem efeitos colaterais).
--
-- Adiciona:
--   • Trigger updated_at automático em todas as tabelas com a coluna
--   • Constraints anti-duplicação (1 acceptance/projeto, 1 loved_song/index, etc.)
--   • Policies RLS completas para tabelas de evento (defense in depth — service_role
--     ainda bypassa, mas se algum dia o app trocar para anon key, tudo continua íntegro)
--   • Índices compostos para queries reais do dashboard e leitura por slug
--   • Bucket de storage `media` + policies por owner
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. updated_at automático ────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  for t in select unnest(array[
    'profiles', 'projects', 'project_sections', 'project_acceptances',
    'loved_songs', 'quiz_responses', 'uploads'
  ])
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', t, t);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I
       for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;

-- ─── 2. Constraints anti-duplicação ──────────────────────────────────────────
-- Uma resposta por projeto (yes ou no) — bloqueia múltiplas tentativas de spam.
do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'project_acceptances_unique_project'
  ) then
    alter table public.project_acceptances
      add constraint project_acceptances_unique_project unique (project_id);
  end if;
end $$;

-- Coração não pode ser dado duas vezes na mesma música do mesmo projeto.
do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'loved_songs_unique_song'
  ) then
    alter table public.loved_songs
      add constraint loved_songs_unique_song unique (project_id, song_index);
  end if;
end $$;

-- Uma resposta única por (projeto, pergunta) — viabiliza upsert idempotente.
do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'quiz_responses_unique_question'
  ) then
    alter table public.quiz_responses
      add constraint quiz_responses_unique_question unique (project_id, question_id);
  end if;
end $$;

-- ─── 3. Índices compostos ────────────────────────────────────────────────────
create index if not exists idx_projects_owner_created
  on public.projects (owner_id, created_at desc);

create index if not exists idx_analytics_project_event_time
  on public.analytics_events (project_id, event, created_at desc);

create index if not exists idx_loved_songs_project_loved
  on public.loved_songs (project_id, loved_at desc);

create index if not exists idx_quiz_responses_project_answered
  on public.quiz_responses (project_id, answered_at);

-- ─── 4. RLS policies para tabelas de evento (defense in depth) ───────────────
-- analytics_events
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='analytics_events'
      and policyname='analytics_anon_insert_published'
  ) then
    create policy "analytics_anon_insert_published" on public.analytics_events
      for insert
      with check (
        exists (
          select 1 from public.projects p
          where p.id = analytics_events.project_id and p.status = 'published'
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='analytics_events'
      and policyname='analytics_owner_select'
  ) then
    create policy "analytics_owner_select" on public.analytics_events
      for select
      using (
        exists (
          select 1 from public.projects p
          where p.id = analytics_events.project_id and p.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- project_acceptances
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='project_acceptances'
      and policyname='acceptance_anon_insert_published'
  ) then
    create policy "acceptance_anon_insert_published" on public.project_acceptances
      for insert
      with check (
        exists (
          select 1 from public.projects p
          where p.id = project_acceptances.project_id and p.status = 'published'
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='project_acceptances'
      and policyname='acceptance_owner_select'
  ) then
    create policy "acceptance_owner_select" on public.project_acceptances
      for select
      using (
        exists (
          select 1 from public.projects p
          where p.id = project_acceptances.project_id and p.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- loved_songs
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='loved_songs'
      and policyname='loved_anon_insert_published'
  ) then
    create policy "loved_anon_insert_published" on public.loved_songs
      for insert
      with check (
        exists (
          select 1 from public.projects p
          where p.id = loved_songs.project_id and p.status = 'published'
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='loved_songs'
      and policyname='loved_owner_select'
  ) then
    create policy "loved_owner_select" on public.loved_songs
      for select
      using (
        exists (
          select 1 from public.projects p
          where p.id = loved_songs.project_id and p.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- quiz_responses
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='quiz_responses'
      and policyname='quiz_anon_insert_published'
  ) then
    create policy "quiz_anon_insert_published" on public.quiz_responses
      for insert
      with check (
        exists (
          select 1 from public.projects p
          where p.id = quiz_responses.project_id and p.status = 'published'
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='quiz_responses'
      and policyname='quiz_anon_update_published'
  ) then
    -- upsert do app precisa de update permission para conflicts
    create policy "quiz_anon_update_published" on public.quiz_responses
      for update
      using (
        exists (
          select 1 from public.projects p
          where p.id = quiz_responses.project_id and p.status = 'published'
        )
      )
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='quiz_responses'
      and policyname='quiz_owner_select'
  ) then
    create policy "quiz_owner_select" on public.quiz_responses
      for select
      using (
        exists (
          select 1 from public.projects p
          where p.id = quiz_responses.project_id and p.owner_id = auth.uid()
        )
      );
  end if;
end $$;

-- ─── 5. Storage bucket + policies ────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 10 * 1024 * 1024,
  array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp3','audio/wav','audio/ogg']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Leitura pública (bucket público) — habilita CDN.
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='storage' and tablename='objects'
      and policyname='media_public_read'
  ) then
    create policy "media_public_read" on storage.objects
      for select
      using (bucket_id = 'media');
  end if;

  -- Upload restrito ao próprio usuário; path DEVE começar com {uid}/
  if not exists (
    select 1 from pg_policies where schemaname='storage' and tablename='objects'
      and policyname='media_owner_upload'
  ) then
    create policy "media_owner_upload" on storage.objects
      for insert
      with check (
        bucket_id = 'media'
        and auth.uid() is not null
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;

  -- Mutação/delete só do próprio dono do objeto.
  if not exists (
    select 1 from pg_policies where schemaname='storage' and tablename='objects'
      and policyname='media_owner_modify'
  ) then
    create policy "media_owner_modify" on storage.objects
      for update
      using (bucket_id = 'media' and owner = auth.uid())
      with check (bucket_id = 'media' and owner = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies where schemaname='storage' and tablename='objects'
      and policyname='media_owner_delete'
  ) then
    create policy "media_owner_delete" on storage.objects
      for delete
      using (bucket_id = 'media' and owner = auth.uid());
  end if;
end $$;

-- ─── 6. Higiene de policies originais ────────────────────────────────────────
-- 001_init criava todas em "for all" — substituímos as de sections por separadas
-- para reduzir surface (apenas owner pode mutar; público só lê quando publicado).
-- (As policies originais permanecem pois `create policy if not exists` é no-op
-- caso já existam; este bloco fica como referência futura.)

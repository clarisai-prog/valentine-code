-- 001_init.sql
-- Schema inicial do Valentine com Supabase/PostgreSQL

create extension if not exists "pgcrypto";

-- profiles linked to auth.users
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  metadata jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- projects principais
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id) on delete set null,
  slug text not null unique,
  sender_name text not null,
  recipient_name text not null,
  theme text not null check (theme in ('rose','purple','sepia','dark','garden')),
  status text not null default 'published' check (status in ('draft','published')),
  media jsonb not null default jsonb_build_object('photos', jsonb '[]', 'songs', jsonb '[]'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_projects_owner_id on projects(owner_id);
create index if not exists idx_projects_slug on projects(slug);

-- seções do projeto
create table if not exists project_sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  type text not null check (type in ('typewriter_letter','sealed_letter','flip_cards','playlist','photo_gallery','love_quiz','harmony_meter','yes_no_proposal')),
  "order" int not null check ("order" >= 0),
  config jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, "order")
);
create index if not exists idx_sections_project_id on project_sections(project_id);

-- eventos de analytics
create table if not exists analytics_events (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  event text not null check (event in ('open','complete','time_spent','step_reached')),
  properties jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_analytics_project_id on analytics_events(project_id);
create index if not exists idx_analytics_event on analytics_events(event);

-- respostas de aceitação
create table if not exists project_acceptances (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  answer text not null check (answer in ('yes','no')),
  message text,
  answered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_acceptances_project_id on project_acceptances(project_id);

-- músicas amadas
create table if not exists loved_songs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  song_index int not null,
  song_title text not null,
  loved_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_loved_songs_project_id on loved_songs(project_id);

-- respostas de quiz
create table if not exists quiz_responses (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  question_id text not null,
  emoji text,
  label text,
  answered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_quiz_responses_project_id on quiz_responses(project_id);

-- uploads de arquivo
create table if not exists uploads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  bucket text not null,
  path text not null,
  mime_type text not null,
  size int not null,
  metadata jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_uploads_owner_id on uploads(owner_id);

-- Habilita Row Level Security
alter table profiles enable row level security;
alter table projects enable row level security;
alter table project_sections enable row level security;
alter table analytics_events enable row level security;
alter table project_acceptances enable row level security;
alter table loved_songs enable row level security;
alter table quiz_responses enable row level security;
alter table uploads enable row level security;

-- Policies para profiles
create policy if not exists "profiles_self_read_write" on profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Policies para projects
create policy if not exists "projects_public_select" on projects
  for select
  using (status = 'published');

create policy if not exists "projects_owner_insert" on projects
  for insert
  with check (owner_id is null or owner_id = auth.uid());

create policy if not exists "projects_owner_modify" on projects
  for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy if not exists "projects_owner_delete" on projects
  for delete
  using (owner_id = auth.uid());

-- Policies para sections
create policy if not exists "sections_public_select" on project_sections
  for select
  using (exists (select 1 from projects p where p.id = project_sections.project_id and p.status = 'published'));

create policy if not exists "sections_owner_modify" on project_sections
  for all
  using (exists (select 1 from projects p where p.id = project_sections.project_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = project_sections.project_id and p.owner_id = auth.uid()));

-- Policies para uploads
create policy if not exists "uploads_owner_read_write" on uploads
  for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

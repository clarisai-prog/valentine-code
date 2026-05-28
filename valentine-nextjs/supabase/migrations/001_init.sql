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

-- Habilita Row Level Security
alter table profiles enable row level security;

-- Policies para profiles
create policy "profiles_self_read_write" on profiles
  for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

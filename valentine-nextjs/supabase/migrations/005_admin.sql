-- 005_admin.sql — Painel Administrador
-- Adiciona role a profiles e tabela de auditoria de ações admin

alter table public.profiles
  add column if not exists role text not null default 'user'
  check (role in ('user', 'admin'));

-- Tabela de log de ações administrativas (auditoria)
create table if not exists public.admin_action_logs (
  id         uuid        primary key default gen_random_uuid(),
  admin_id   uuid        not null references public.profiles(id) on delete cascade,
  action     text        not null,
  target_table text,
  target_id  uuid,
  details    jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_logs_admin_id   on public.admin_action_logs(admin_id);
create index if not exists idx_admin_logs_created_at on public.admin_action_logs(created_at desc);

alter table public.admin_action_logs enable row level security;

-- Somente admin pode ler logs
create policy "admin_logs_select" on public.admin_action_logs
  for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Admin insere com seu próprio id
create policy "admin_logs_insert" on public.admin_action_logs
  for insert
  with check (admin_id = auth.uid());

-- ════════════════════════════════════════════════════════════════════════════
-- 003_stripe.sql — Monetização via Stripe
-- ════════════════════════════════════════════════════════════════════════════
-- Assume 001_init.sql + 002_hardening.sql aplicados.
-- Idempotente: pode rodar múltiplas vezes.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. ENUMs ────────────────────────────────────────────────────────────────
do $$ begin
  create type public.plan_type as enum ('free', 'pro', 'gift');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.subscription_status as enum (
    'active', 'trialing', 'past_due', 'canceled', 'incomplete', 'paused'
  );
exception when duplicate_object then null;
end $$;

-- ─── 2. Tabela plans ─────────────────────────────────────────────────────────
create table if not exists public.plans (
  id                  text primary key,            -- 'free' | 'pro_monthly' | 'pro_yearly' | 'gift'
  name                text not null,
  plan_type           public.plan_type not null,
  price_brl           numeric(10, 2) not null default 0,
  interval            text check (interval in ('month', 'year', 'one_time', 'free')),
  stripe_price_id     text unique,                 -- null no plano free
  project_limit       int not null default 1,      -- -1 = ilimitado
  themes_allowed      text[] not null default array['rose'],
  features            jsonb not null default '{}'::jsonb,
  active              boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- seed dos planos
insert into public.plans (id, name, plan_type, price_brl, interval, stripe_price_id, project_limit, themes_allowed, features)
values
  ('free',        'Gratuito',      'free', 0,      'free',     null, 1,
   array['rose'],
   '{"analytics":false,"custom_slug":false,"upload_mb":5,"remove_branding":false}'::jsonb),

  ('pro_monthly', 'Pro Mensal',    'pro',  19.90,  'month',    null, -1,
   array['rose','purple','sepia','dark','garden'],
   '{"analytics":true,"custom_slug":true,"upload_mb":50,"remove_branding":true}'::jsonb),

  ('pro_yearly',  'Pro Anual',     'pro',  199.00, 'year',     null, -1,
   array['rose','purple','sepia','dark','garden'],
   '{"analytics":true,"custom_slug":true,"upload_mb":50,"remove_branding":true}'::jsonb),

  ('gift',        'Presente',      'gift', 9.90,   'one_time', null, 3,
   array['rose','purple','sepia'],
   '{"analytics":false,"custom_slug":false,"upload_mb":10,"remove_branding":false}'::jsonb)
on conflict (id) do update set
  name             = excluded.name,
  plan_type        = excluded.plan_type,
  price_brl        = excluded.price_brl,
  interval         = excluded.interval,
  project_limit    = excluded.project_limit,
  themes_allowed   = excluded.themes_allowed,
  features         = excluded.features,
  updated_at       = now();

-- ─── 3. Coluna stripe_customer_id em profiles ────────────────────────────────
alter table public.profiles
  add column if not exists stripe_customer_id text unique;

-- ─── 4. Tabela subscriptions ─────────────────────────────────────────────────
create table if not exists public.subscriptions (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid not null references public.profiles(id) on delete cascade,
  plan_id                   text not null references public.plans(id),
  status                    public.subscription_status not null,
  stripe_customer_id        text,
  stripe_subscription_id    text unique,           -- null para one_time/gift
  stripe_payment_intent_id  text,
  current_period_start      timestamptz,
  current_period_end        timestamptz,
  cancel_at_period_end      boolean not null default false,
  canceled_at               timestamptz,
  trial_end                 timestamptz,
  metadata                  jsonb,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

create index if not exists idx_subscriptions_user_id
  on public.subscriptions (user_id);

create index if not exists idx_subscriptions_stripe_customer
  on public.subscriptions (stripe_customer_id);

create index if not exists idx_subscriptions_status
  on public.subscriptions (status);

-- ─── 5. Trigger updated_at para novas tabelas ────────────────────────────────
do $$
declare t text;
begin
  for t in select unnest(array['plans', 'subscriptions'])
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', t, t);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I
       for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;

-- ─── 6. Funções helper ───────────────────────────────────────────────────────

-- Retorna o plan_id ativo do usuário (fallback 'free')
create or replace function public.get_user_plan(p_user_id uuid)
returns text language sql stable security definer as $$
  select coalesce(
    (
      select s.plan_id
      from public.subscriptions s
      where s.user_id = p_user_id
        and s.status in ('active', 'trialing')
        and (s.current_period_end is null or s.current_period_end > now())
      order by s.created_at desc
      limit 1
    ),
    'free'
  );
$$;

-- Retorna a contagem de projetos publicados do usuário
create or replace function public.get_active_project_count(p_user_id uuid)
returns int language sql stable security definer as $$
  select count(*)::int
  from public.projects
  where owner_id = p_user_id
    and status = 'published';
$$;

-- ─── 7. RLS ──────────────────────────────────────────────────────────────────
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;

-- plans: leitura pública (preços visíveis sem login)
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='plans'
      and policyname='plans_public_select'
  ) then
    create policy "plans_public_select" on public.plans
      for select using (active = true);
  end if;
end $$;

-- subscriptions: usuário lê apenas a própria; writes via service_role
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='subscriptions'
      and policyname='subscriptions_owner_select'
  ) then
    create policy "subscriptions_owner_select" on public.subscriptions
      for select using (user_id = auth.uid());
  end if;
end $$;

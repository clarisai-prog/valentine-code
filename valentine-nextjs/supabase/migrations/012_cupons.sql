-- 012_cupons.sql
-- Sistema de cupons de desconto para checkout PagBank.

-- ─── Tabela cupons ───────────────────────────────────────────────────────────
create table if not exists public.cupons (
  id              uuid primary key default gen_random_uuid(),
  codigo          text not null unique,
  descricao       text,
  tipo            text not null check (tipo in ('percentual', 'fixo')),
  valor           numeric(10,2) not null,               -- percentual (0-100) ou valor fixo em BRL
  minimo_compra   numeric(10,2) not null default 0,     -- valor mínimo para aplicar
  limite_global   int not null default -1,                -- -1 = ilimitado
  limite_por_usuario int not null default 1,             -- -1 = ilimitado
  valido_de       timestamptz not null default now(),
  valido_ate      timestamptz,
  planos_validos  text[] not null default array['1','2','3'], -- quais planos aceitam o cupom
  ativo           boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists idx_cupons_codigo on public.cupons(codigo);
create index if not exists idx_cupons_ativo on public.cupons(ativo, valido_de, valido_ate);

-- Trigger updated_at
do $$ begin
  if not exists (
    select 1 from pg_trigger where tgname = 'trg_cupons_updated_at'
  ) then
    create trigger trg_cupons_updated_at
      before update on public.cupons
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ─── Tabela uso_cupons ───────────────────────────────────────────────────────
create table if not exists public.uso_cupons (
  id              uuid primary key default gen_random_uuid(),
  cupom_id        uuid not null references public.cupons(id) on delete restrict,
  usuario_id      uuid not null references public.profiles(id) on delete cascade,
  pagamento_id    uuid references public.pagamentos_presentes(id) on delete set null,
  valor_original  numeric(10,2) not null,
  valor_desconto  numeric(10,2) not null,
  valor_final     numeric(10,2) not null,
  created_at      timestamptz not null default now()
);

create index if not exists idx_uso_cupons_cupom on public.uso_cupons(cupom_id);
create index if not exists idx_uso_cupons_usuario on public.uso_cupons(usuario_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────
alter table public.cupons enable row level security;
alter table public.uso_cupons enable row level security;

-- cupons: leitura pública (para validação no checkout)
create policy "cupons_public_select" on public.cupons for select using (ativo = true);

-- uso_cupons: usuário vê apenas o próprio uso
create policy "uso_cupons_owner_select" on public.uso_cupons for select using (usuario_id = auth.uid());

-- INSERT via service_role (checkout / webhook)

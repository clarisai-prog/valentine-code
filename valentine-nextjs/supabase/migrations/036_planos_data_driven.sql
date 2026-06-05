-- 036: planos data-driven + matriz de recursos (incluído/upsell/off) + addons comprados.
-- Substitui as constantes hardcoded de presenteConfig (PLANO_*) por tabelas editáveis no admin.
-- Fonte ÚNICA do que cada plano inclui/oferta/esconde = plano_recursos.
-- Leitura sempre via supabaseAdmin (service_role) → RLS fechada (sem policies).
-- Idempotente. Ordem: recursos → planos → plano_recursos → backfill.
-- NB: distinta da tabela legada `plans` (assinatura SaaS, 007) — aqui são os planos de PRESENTE.

-- ── planos (sem colunas inclui_*: inclusão vive em plano_recursos) ───────────
create table if not exists public.planos (
  tipo            smallint primary key check (tipo between 1 and 3), -- F1 mantém 1..3 (F3 relaxa)
  nome            text not null,
  preco           numeric(10,2) not null check (preco >= 0),
  limite_fotos    int not null check (limite_fotos >= 0),
  limite_playlist int not null check (limite_playlist >= 0),
  validade_meses  int not null check (validade_meses > 0),
  ativo           boolean not null default true,
  ordem           int not null default 0,
  updated_at      timestamptz not null default now()
);

-- ── catálogo de recursos (preço quando vendido como upsell) ──────────────────
create table if not exists public.recursos (
  key          text primary key,
  nome         text not null,
  preco_upsell numeric(10,2) not null default 0 check (preco_upsell >= 0),
  descricao    text
);

-- ── enum do modo (idempotente) ──────────────────────────────────────────────
do $$ begin
  if not exists (select 1 from pg_type where typname = 'recurso_modo') then
    create type public.recurso_modo as enum ('off', 'incluido', 'upsell');
  end if;
end $$;

-- ── matriz plano × recurso (FONTE ÚNICA da inclusão/oferta) ──────────────────
create table if not exists public.plano_recursos (
  plano_tipo smallint not null references public.planos(tipo) on delete cascade,
  recurso    text     not null references public.recursos(key) on delete cascade,
  modo       public.recurso_modo not null default 'off',
  primary key (plano_tipo, recurso)
);

-- ── upsells COMPRADOS por presente (substitui addon_jogo/ceu_estelar/momento_final) ──
create table if not exists public.presente_addons (
  presente_id uuid not null references public.presentes(id) on delete cascade,
  recurso     text not null references public.recursos(key) on delete cascade,
  primary key (presente_id, recurso)
);

-- ── updated_at em planos (set_updated_at já existe no projeto) ────────────────
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_planos_updated_at') then
    create trigger trg_planos_updated_at before update on public.planos
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ── RLS: tabelas FECHADAS (sem policies → nega anon/auth; service_role bypassa) ──
alter table public.planos          enable row level security;
alter table public.recursos        enable row level security;
alter table public.plano_recursos  enable row level security;
alter table public.presente_addons enable row level security;

-- ── SEEDS (reproduzem o comportamento atual; on conflict do nothing = não clobber) ──
insert into public.recursos (key, nome, preco_upsell, descricao) values
  ('linha_tempo',   'Linha do Tempo',           0,  'Marcos da relação'),
  ('ceu_estelar',   'Céu do Primeiro Encontro', 19, 'Mapa do céu da noite'),
  ('conexao',       'Conexão Celestial',        19, 'Destino dos signos'),
  ('momento_final', 'Momento Final',            27, 'Pergunta/proposta final'),
  ('jornada',       'Jornada Jogável',          19, 'Jogo com conquistas')
on conflict (key) do nothing;

insert into public.planos (tipo, nome, preco, limite_fotos, limite_playlist, validade_meses, ordem) values
  (1, 'Essencial',   47, 5,  5,  3,  1),
  (2, 'Universo',    79, 10, 10, 6,  2),
  (3, 'Amor Eterno', 97, 12, 20, 12, 3)
on conflict (tipo) do nothing;

insert into public.plano_recursos (plano_tipo, recurso, modo) values
  (1,'linha_tempo','incluido'), (2,'linha_tempo','incluido'), (3,'linha_tempo','incluido'),
  (1,'ceu_estelar','upsell'),   (2,'ceu_estelar','incluido'), (3,'ceu_estelar','incluido'),
  (1,'jornada','upsell'),       (2,'jornada','incluido'),     (3,'jornada','incluido'),
  (1,'momento_final','upsell'), (2,'momento_final','upsell'), (3,'momento_final','incluido'),
  (1,'conexao','off'),          (2,'conexao','incluido'),     (3,'conexao','incluido')
on conflict (plano_tipo, recurso) do nothing;

-- backfill: o que cada presente já tinha ligado vira addon comprado
insert into public.presente_addons (presente_id, recurso)
  select id, 'jornada'       from public.presentes where addon_jogo = true
  union all
  select id, 'ceu_estelar'   from public.presentes where addon_ceu_estelar = true
  union all
  select id, 'momento_final' from public.presentes where addon_momento_final = true
on conflict do nothing;

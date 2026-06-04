-- 033_universo_mapa_config.sql
-- Config do MAPA DE ESTRELAS por universo (admin): cores da Conexão Celestial
-- (criador/destinatário), tema base e densidade (teto de magnitude) do céu.
-- O código tolera a ausência da tabela (cai nos defaults em lib/astro/universoMapaConfig.ts),
-- então pode ser aplicada só depois do código novo estar live.
-- Acesso só via service_role (admin API + geração do mapa) → RLS sem policies públicas.
-- ════════════════════════════════════════════════════════════════════════════

create table if not exists public.universo_mapa_config (
  universo          text primary key,
  tema              text        not null default 'noite',
  cor_criador       text        not null default '#8FB4E8',
  cor_destinatario  text        not null default '#E8973A',
  mag_digital       numeric     not null default 6.5,
  mag_impressao     numeric     not null default 8,
  updated_at        timestamptz not null default now()
);

alter table public.universo_mapa_config enable row level security;
-- Sem policies p/ anon/authenticated: leitura/escrita só via service_role.

comment on table public.universo_mapa_config is
  'Config do mapa de estrelas por universo (cores da Conexão + tema + densidade). Editado no admin via service_role; lido na geração (lib/astro/universoMapaConfig.ts).';

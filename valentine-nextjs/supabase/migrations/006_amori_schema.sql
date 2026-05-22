-- 006_amori_schema.sql
-- Espaço AmOri: novas tabelas relacionais.
-- Mantém as tabelas legadas (projects, subscriptions, etc.) intactas.
-- Incremental — sem DROP de nada existente.

-- ─────────────────────────────────────────────────────────────────────
-- Extensões
-- ─────────────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────
-- profiles: adicionar nasc_dia_mes (MM-DD, sem ano)
-- ─────────────────────────────────────────────────────────────────────
alter table public.profiles
  add column if not exists nasc_dia_mes varchar(5)
  check (nasc_dia_mes ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$');

-- ─────────────────────────────────────────────────────────────────────
-- presentes — entidade principal
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.presentes (
  id                          uuid primary key default gen_random_uuid(),
  usuario_id                  uuid not null references public.profiles(id) on delete cascade,

  -- Dados do casal (Etapa 1.1)
  nome_criador                text not null,
  nasc_criador                varchar(5) check (nasc_criador ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  signo_criador               text,
  nome_destinatario           text not null,
  nasc_destinatario           varchar(5) check (nasc_destinatario ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  signo_destinatario          text,
  marco_zero_data             date,
  data_especial               date,
  data_especial_tipo          text check (data_especial_tipo in (
                                'tornamos_casal','aniversario_casamento',
                                'data_especial','pedido_namoro','pedido_casamento'
                              )),
  data_especial_motivo        text,
  tipo_presente               text check (tipo_presente in ('relacionamento','pedido_surpresa')),
  titulo_presente             text,
  frase_especial              text,

  -- Configuração de universo e perfil (Etapa 1.2)
  config_universo             jsonb not null default '{}'::jsonb,
  -- { principal: 'gamer', secundarios: [...], clima: '', hobbies_sub_inputs: {} }

  metadados_casal             jsonb not null default '{}'::jsonb,
  -- { hobbies: [], apelido_criador: '', apelido_destinatario: '', horario_encontro: '', cidade_encontro: '' }

  textos_abertos              jsonb not null default '{}'::jsonb,
  -- { como_conheceram: '', momento_marcante: '', ama_na_pessoa: '', torna_diferente: '' }

  -- Carta de abertura (Etapa 1.4) — sempre lacrada
  carta_texto                 text,
  carta_assinatura            text,

  -- Módulos e configurações (Etapa 1.5)
  modulos_ativos              jsonb not null default '{}'::jsonb,
  -- { galeria: bool, playlist: bool, flip_cards: bool, linha_do_tempo: bool,
  --   conquistas: bool, carta_final: { ativa, texto, assinatura },
  --   pergunta_personalizada: { ativa, pergunta, formato, opcoes, mensagem_pos },
  --   proposta: bool }

  layout_galeria              text not null default 'cartoes' check (layout_galeria in ('cartoes','stories')),
  flip_cards_gerados          jsonb,
  mapa_estrelas_url           text,

  -- Add-on Jogo (pago por presente, independente do plano)
  addon_jogo                  boolean not null default false,
  progresso_jogo              smallint not null default 0 check (progresso_jogo between 0 and 3),

  -- Destinatário
  email_destinatario          text,
  primeiro_acesso_em          timestamptz,
  ultimo_aviso_aniversario_em timestamptz,

  -- Acesso e validade
  codigo_protecao             text,
  link_hash                   text unique,
  plano_tipo                  smallint not null default 1 check (plano_tipo between 1 and 3),
  -- 1 = Essencial (3 meses), 2 = Universo (6 meses), 3 = Amor Eterno (1 ano)
  status_ativo                boolean not null default false,
  expira_em                   timestamptz,

  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create index if not exists idx_presentes_usuario_id on public.presentes(usuario_id);
create index if not exists idx_presentes_link_hash  on public.presentes(link_hash);
create index if not exists idx_presentes_status     on public.presentes(status_ativo, expira_em);

-- ─────────────────────────────────────────────────────────────────────
-- fotos
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.fotos (
  id           uuid primary key default gen_random_uuid(),
  presente_id  uuid not null references public.presentes(id) on delete cascade,
  url_storage  text not null,
  tipo         text not null check (tipo in ('capa','playlist','galeria')),
  ordem        integer not null default 0,
  legenda      text,
  created_at   timestamptz not null default now()
);

create index if not exists idx_fotos_presente_id on public.fotos(presente_id);

-- ─────────────────────────────────────────────────────────────────────
-- playlist_items
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.playlist_items (
  id          uuid primary key default gen_random_uuid(),
  presente_id uuid not null references public.presentes(id) on delete cascade,
  config      jsonb not null default '{}'::jsonb,
  -- { tipo: 'spotify_link'|'youtube_link', url_original: '', embed_url: '', titulo: '' }
  ordem       integer not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists idx_playlist_items_presente_id on public.playlist_items(presente_id);

-- ─────────────────────────────────────────────────────────────────────
-- linha_tempo
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.linha_tempo (
  id            uuid primary key default gen_random_uuid(),
  presente_id   uuid not null references public.presentes(id) on delete cascade,
  data_marco    date not null,
  titulo_evento text not null,
  foto_url      text,
  icone         text,
  ordem         integer not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists idx_linha_tempo_presente_id on public.linha_tempo(presente_id);

-- ─────────────────────────────────────────────────────────────────────
-- conquistas
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.conquistas (
  id                uuid primary key default gen_random_uuid(),
  presente_id       uuid not null references public.presentes(id) on delete cascade,
  titulo_conquista  text not null,
  is_personalizada  boolean not null default false,
  icone_url         text,
  created_at        timestamptz not null default now()
);

create index if not exists idx_conquistas_presente_id on public.conquistas(presente_id);

-- ─────────────────────────────────────────────────────────────────────
-- propostas (Tela 11 — Amor Eterno)
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.propostas (
  id             uuid primary key default gen_random_uuid(),
  presente_id    uuid not null unique references public.presentes(id) on delete cascade,
  pergunta       text not null,
  label_sim      text not null default 'Sim',
  label_nao      text not null default 'Não',
  msg_sucesso    text,
  foi_respondida boolean not null default false,
  resposta       text check (resposta in ('sim','nao')),
  respondida_em  timestamptz,
  created_at     timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────
-- respostas_pergunta (Tela 11B — Universo+)
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.respostas_pergunta (
  id           uuid primary key default gen_random_uuid(),
  presente_id  uuid not null unique references public.presentes(id) on delete cascade,
  formato      text not null check (formato in ('sim_nao','texto_livre','multipla_escolha')),
  resposta     text,
  respondida_em timestamptz,
  created_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────
-- mensagens_finais (Tela 12 — mensagem do destinatário)
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.mensagens_finais (
  id          uuid primary key default gen_random_uuid(),
  presente_id uuid not null unique references public.presentes(id) on delete cascade,
  texto       text not null,
  enviada_em  timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────
-- pagamentos_presentes (one-time por presente + add-ons)
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.pagamentos_presentes (
  id             uuid primary key default gen_random_uuid(),
  presente_id    uuid not null references public.presentes(id) on delete cascade,
  tipo           text not null check (tipo in ('plano','addon_jogo')),
  transacao_id   text,
  valor          numeric(10,2) not null,
  metodo         text check (metodo in ('pix','cartao')),
  status         text not null default 'pendente' check (status in ('pendente','aprovado','falhou')),
  pagbank_order  jsonb,
  created_at     timestamptz not null default now()
);

create index if not exists idx_pagamentos_presente_id on public.pagamentos_presentes(presente_id);
create index if not exists idx_pagamentos_status      on public.pagamentos_presentes(status);

-- ─────────────────────────────────────────────────────────────────────
-- updated_at trigger (reutiliza função criada na 001)
-- ─────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

do $$ begin
  if not exists (
    select 1 from pg_trigger where tgname = 'trg_presentes_updated_at'
  ) then
    create trigger trg_presentes_updated_at
      before update on public.presentes
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ─────────────────────────────────────────────────────────────────────
-- RLS — Habilitar em todas as tabelas novas
-- ─────────────────────────────────────────────────────────────────────
alter table public.presentes          enable row level security;
alter table public.fotos              enable row level security;
alter table public.playlist_items     enable row level security;
alter table public.linha_tempo        enable row level security;
alter table public.conquistas         enable row level security;
alter table public.propostas          enable row level security;
alter table public.respostas_pergunta enable row level security;
alter table public.mensagens_finais   enable row level security;
alter table public.pagamentos_presentes enable row level security;

-- ─────────────────────────────────────────────────────────────────────
-- RLS — presentes
-- ─────────────────────────────────────────────────────────────────────
create policy "presentes_crud_criador" on public.presentes for all
  using (auth.uid() = usuario_id)
  with check (auth.uid() = usuario_id);

create policy "presentes_select_destinatario" on public.presentes for select
  using (
    id::text = (auth.jwt()->'claims'->>'presente_id')
    and status_ativo = true
    and expira_em > now()
  );

create policy "presentes_update_email_destinatario" on public.presentes for update
  using (id::text = (auth.jwt()->'claims'->>'presente_id'))
  with check (id::text = (auth.jwt()->'claims'->>'presente_id'));

-- Teaser público (sem auth): retorna só nome_destinatario + config_universo
-- Implementado como função RPC ou via API Route com supabaseAdmin (sem policy pública).

-- ─────────────────────────────────────────────────────────────────────
-- RLS — fotos
-- ─────────────────────────────────────────────────────────────────────
create policy "fotos_crud_criador" on public.fotos for all
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

create policy "fotos_select_destinatario" on public.fotos for select
  using (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

-- ─────────────────────────────────────────────────────────────────────
-- RLS — playlist_items
-- ─────────────────────────────────────────────────────────────────────
create policy "playlist_crud_criador" on public.playlist_items for all
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

create policy "playlist_select_destinatario" on public.playlist_items for select
  using (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

-- ─────────────────────────────────────────────────────────────────────
-- RLS — linha_tempo
-- ─────────────────────────────────────────────────────────────────────
create policy "linha_tempo_crud_criador" on public.linha_tempo for all
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

create policy "linha_tempo_select_destinatario" on public.linha_tempo for select
  using (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

-- ─────────────────────────────────────────────────────────────────────
-- RLS — conquistas
-- ─────────────────────────────────────────────────────────────────────
create policy "conquistas_crud_criador" on public.conquistas for all
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

create policy "conquistas_select_destinatario" on public.conquistas for select
  using (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

-- ─────────────────────────────────────────────────────────────────────
-- RLS — propostas
-- ─────────────────────────────────────────────────────────────────────
create policy "propostas_criador" on public.propostas for all
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

create policy "propostas_select_destinatario" on public.propostas for select
  using (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

create policy "propostas_update_destinatario" on public.propostas for update
  using (
    presente_id::text = (auth.jwt()->'claims'->>'presente_id')
    and foi_respondida = false
  );

-- ─────────────────────────────────────────────────────────────────────
-- RLS — respostas_pergunta
-- ─────────────────────────────────────────────────────────────────────
create policy "respostas_insert_destinatario" on public.respostas_pergunta for insert
  with check (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

create policy "respostas_select_criador" on public.respostas_pergunta for select
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

-- ─────────────────────────────────────────────────────────────────────
-- RLS — mensagens_finais
-- ─────────────────────────────────────────────────────────────────────
create policy "mensagens_insert_destinatario" on public.mensagens_finais for insert
  with check (presente_id::text = (auth.jwt()->'claims'->>'presente_id'));

create policy "mensagens_select_criador" on public.mensagens_finais for select
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

-- ─────────────────────────────────────────────────────────────────────
-- RLS — pagamentos_presentes (apenas criador lê; INSERT via service_role no webhook)
-- ─────────────────────────────────────────────────────────────────────
create policy "pagamentos_select_criador" on public.pagamentos_presentes for select
  using (exists (
    select 1 from public.presentes p where p.id = presente_id and p.usuario_id = auth.uid()
  ));

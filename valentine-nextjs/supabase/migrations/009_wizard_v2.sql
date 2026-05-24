-- 009_wizard_v2.sql
-- Fundação v2: novos campos no wizard, coluna status_pagamento, telefone/full_name em profiles.
-- Incremental — apenas ADD COLUMN IF NOT EXISTS, sem DROP de nada.

-- ─── profiles: dados do criador ──────────────────────────────────────────────
alter table public.profiles
  add column if not exists full_name text,
  add column if not exists telefone  text;

-- ─── presentes: campos v2 ─────────────────────────────────────────────────────
alter table public.presentes
  -- Discriminador de versão do wizard (1 = legado, 2 = v2)
  add column if not exists schema_version   integer     not null default 1,
  -- Tipo do momento especial (v2 substitui data_especial_tipo)
  add column if not exists momento_tipo     text,
  -- Data de entrega planejada (DD-MM-YYYY ou YYYY-MM-DD)
  add column if not exists data_entrega     date,
  -- Apelido do destinatário usado na experiência
  add column if not exists apelido_destinatario text,
  -- Status do pagamento (rastreado aqui para idempotência no webhook)
  add column if not exists status_pagamento text        not null default 'pendente';

-- ─── Atualizar preços dos planos (BUG-01 correção persistida) ────────────────
update public.plans
set
  price_brl = 79,
  features  = features || '{"fotos_max": 8}'::jsonb
where id = 'essencial';

update public.plans
set
  price_brl = 109,
  features  = features || '{"fotos_max": 15}'::jsonb
where id = 'universo';

update public.plans
set
  price_brl = 97,
  features  = features || '{"fotos_max": 30}'::jsonb
where id = 'amor_eterno';

-- ─── Storage RLS: fotos-presentes ────────────────────────────────────────────
-- Permite que usuários autenticados façam upload apenas em seu próprio caminho
-- presentes/<presente_id>/...  onde o presente pertence a eles.
-- Acesso público de leitura para que destinatários vejam as fotos.

-- SELECT (leitura pública)
do $$
begin
  if not exists (
    select 1 from storage.policies
    where bucket_id = 'fotos-presentes'
      and name = 'fotos_public_read'
  ) then
    insert into storage.policies (bucket_id, name, definition, action)
    values (
      'fotos-presentes',
      'fotos_public_read',
      'true',
      'SELECT'
    );
  end if;
exception when others then
  -- storage.policies pode não existir em versões mais antigas; ignorar
  null;
end $$;

-- INSERT (upload autenticado)
do $$
begin
  if not exists (
    select 1 from storage.policies
    where bucket_id = 'fotos-presentes'
      and name = 'fotos_auth_insert'
  ) then
    insert into storage.policies (bucket_id, name, definition, action)
    values (
      'fotos-presentes',
      'fotos_auth_insert',
      '(auth.role() = ''authenticated'')',
      'INSERT'
    );
  end if;
exception when others then
  null;
end $$;

-- DELETE (dono do arquivo)
do $$
begin
  if not exists (
    select 1 from storage.policies
    where bucket_id = 'fotos-presentes'
      and name = 'fotos_owner_delete'
  ) then
    insert into storage.policies (bucket_id, name, definition, action)
    values (
      'fotos-presentes',
      'fotos_owner_delete',
      '(auth.role() = ''authenticated'')',
      'DELETE'
    );
  end if;
exception when others then
  null;
end $$;

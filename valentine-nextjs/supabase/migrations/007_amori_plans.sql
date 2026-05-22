-- 007_amori_plans.sql
-- Upsert dos 3 planos do Espaço AmOri (pagamento one-time por presente).
-- Mantém qualquer plano existente pelo ID; não dropa a tabela.

insert into public.plans (id, name, plan_type, price_brl, interval, project_limit, themes_allowed, features, active)
values
  (
    'essencial',
    'Essencial',
    'gift',
    47,
    'one_time',
    -1,
    '{}',
    '{"fotos_max": 5, "validade_meses": 3, "jogo_addon": true}',
    true
  ),
  (
    'universo',
    'Universo',
    'gift',
    79,
    'one_time',
    -1,
    '{}',
    '{"fotos_max": 10, "validade_meses": 6, "pergunta_personalizada": true, "jogo_addon": true}',
    true
  ),
  (
    'amor_eterno',
    'Amor Eterno',
    'gift',
    97,
    'one_time',
    -1,
    '{}',
    '{"fotos_max": 12, "validade_meses": 12, "mapa_estrelas": true, "proposta": true, "pergunta_personalizada": true, "jogo_addon": true}',
    true
  )
on conflict (id) do update
  set
    name         = excluded.name,
    price_brl    = excluded.price_brl,
    interval     = excluded.interval,
    features     = excluded.features,
    active       = excluded.active;

-- 039 — Refatoração estado-zero: aposenta a config de mapa por universo.
-- O mapa de estrelas passou a usar config neutra fixa no código (lib/astro/mapaConfig.ts);
-- a rota admin (api/admin/universo-mapa-config) e a tela /admin/mapa-estrelas foram removidas.
-- Efeito: destrói a tabela `universo_mapa_config` (criada na 033) e eventuais overrides do admin.

drop table if exists public.universo_mapa_config;

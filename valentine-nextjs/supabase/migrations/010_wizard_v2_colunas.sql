-- 010_wizard_v2_colunas.sql
-- Colunas v2 que faltaram na 009 + correção de RLS de Storage.
-- INCREMENTAL — sem DROP de colunas existentes.

-- ─── presentes: add-ons v2 ───────────────────────────────────────────────────
-- addon_jogo (006) continua para compatibilidade com presentes v1.
-- addon_ceu_estelar e addon_momento_final são os novos add-ons do wizard v2.

ALTER TABLE public.presentes
  ADD COLUMN IF NOT EXISTS addon_ceu_estelar      boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS addon_momento_final     boolean NOT NULL DEFAULT false;

-- ─── presentes: momento (subtipo + texto livre) ──────────────────────────────

ALTER TABLE public.presentes
  ADD COLUMN IF NOT EXISTS momento_subtipo         text,
  ADD COLUMN IF NOT EXISTS momento_outro_texto     text;

-- ─── presentes: dados relacionais que saíram do JSONB ────────────────────────
-- cidade_encontro estava em metadados_casal->>'cidade_encontro'
-- como_conheceram estava em textos_abertos->>'como_conheceram'

ALTER TABLE public.presentes
  ADD COLUMN IF NOT EXISTS cidade_encontro         text,
  ADD COLUMN IF NOT EXISTS como_conheceram         text;

-- ─── presentes: cartas v2 ────────────────────────────────────────────────────
-- carta_texto / carta_assinatura (006) permanecem para v1.
-- carta_abertura_* e carta_final_* são os campos nomeados do wizard v2.

ALTER TABLE public.presentes
  ADD COLUMN IF NOT EXISTS carta_abertura_texto        text,
  ADD COLUMN IF NOT EXISTS carta_abertura_assinatura   text,
  ADD COLUMN IF NOT EXISTS carta_final_texto            text,
  ADD COLUMN IF NOT EXISTS carta_final_assinatura       text;

-- ─── presentes: Momento Final (substituiu proposta para v2) ──────────────────

ALTER TABLE public.presentes
  ADD COLUMN IF NOT EXISTS momento_final_pergunta      text,
  ADD COLUMN IF NOT EXISTS momento_final_label_sim     text DEFAULT 'Sim',
  ADD COLUMN IF NOT EXISTS momento_final_label_nao     text DEFAULT 'Não';

-- ─── Índice para data_entrega ─────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_presentes_data_entrega
  ON public.presentes (data_entrega)
  WHERE data_entrega IS NOT NULL;

-- ─── Migrar textos_abertos → como_conheceram ─────────────────────────────────
-- Executa apenas onde como_conheceram ainda está nulo e o dado existe no JSONB.
-- WHERE garante idempotência em re-runs.

UPDATE public.presentes
SET como_conheceram = textos_abertos->>'como_conheceram'
WHERE como_conheceram IS NULL
  AND textos_abertos->>'como_conheceram' IS NOT NULL
  AND textos_abertos->>'como_conheceram' <> '';

-- ─── Migrar metadados_casal.cidade_encontro → cidade_encontro ────────────────

UPDATE public.presentes
SET cidade_encontro = metadados_casal->>'cidade_encontro'
WHERE cidade_encontro IS NULL
  AND metadados_casal->>'cidade_encontro' IS NOT NULL
  AND metadados_casal->>'cidade_encontro' <> '';

-- ─── Storage RLS: corrigir política de upload ────────────────────────────────
-- A política fotos_auth_insert criada na 009 permite upload para qualquer
-- caminho do bucket por qualquer usuário autenticado.
-- Substituir por política que verifica ownership do presente.
--
-- Estrutura do path: presentes/{presenteId}/{tipo}/{uuid}.webp
--   storage.foldername(name) → ARRAY['presentes', '{presenteId}', '{tipo}']
--   [2] = presenteId (arrays PostgreSQL são 1-indexed)

-- 1. Remover política permissiva da tabela interna do Supabase (se existir)
DO $$
BEGIN
  DELETE FROM storage.policies
  WHERE bucket_id = 'fotos-presentes'
    AND name = 'fotos_auth_insert';
EXCEPTION WHEN others THEN
  NULL; -- tabela pode não existir em todas as versões do Supabase
END $$;

-- 2. Remover como RLS policy direta (se foi criada via CREATE POLICY)
DROP POLICY IF EXISTS "fotos_auth_insert" ON storage.objects;
DROP POLICY IF EXISTS "fotos_owner_insert" ON storage.objects;
DROP POLICY IF EXISTS "fotos_owner_delete" ON storage.objects;

-- 3. Criar políticas corretas via RLS no storage.objects

-- INSERT: só uploada em pasta do próprio presente
CREATE POLICY "fotos_owner_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'fotos-presentes'
    AND (storage.foldername(name))[1] = 'presentes'
    AND (storage.foldername(name))[2] IN (
      SELECT id::text FROM public.presentes
      WHERE usuario_id = auth.uid()
    )
  );

-- DELETE: só remove arquivos do próprio presente
CREATE POLICY "fotos_owner_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'fotos-presentes'
    AND (storage.foldername(name))[2] IN (
      SELECT id::text FROM public.presentes
      WHERE usuario_id = auth.uid()
    )
  );

-- SELECT: leitura pública (destinatário precisa ver as fotos sem autenticação)
DROP POLICY IF EXISTS "fotos_public_read" ON storage.objects;
CREATE POLICY "fotos_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'fotos-presentes');

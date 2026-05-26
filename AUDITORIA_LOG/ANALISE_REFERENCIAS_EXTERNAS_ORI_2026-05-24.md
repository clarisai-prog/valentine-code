# ANÁLISE DE REFERÊNCIAS EXTERNAS — Ori SaaS
## Data: 2026-05-24 | Auditor: Arquiteto Sênior (Claude Sonnet 4.6)
## Base: 11 referências externas aplicadas ao codebase atual

---

## SUMÁRIO

Esta análise compara o codebase atual do Ori contra 11 referências externas (repositórios e docs) e produz recomendações concretas com código adaptado. O objetivo não é copiar padrões, mas extrair as decisões corretas para os problemas identificados na auditoria de coerência.

---

## REF-01 — Framer Motion: tokens semânticos + `prefers-reduced-motion`

**Problema:** Zero ocorrências de `prefers-reduced-motion` no codebase. Animações hardcoded sem hierarquia semântica.

**O que fazer:** Criar `lib/motionTokens.ts` com tokens nomeados e hook que respeita acessibilidade.

```typescript
// lib/motionTokens.ts
export const MOTION = {
  micro:  { duration: 0.12, ease: 'easeOut' },      // hover, focus states
  step:   { duration: 0.25, ease: [0.4, 0, 0.2, 1] }, // step transitions wizard
  reveal: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }, // page/card entrances
  hold:   { duration: 0.8,  ease: 'easeInOut' },     // emotional pauses
  spring: { type: 'spring', stiffness: 300, damping: 30 }, // interactive elements
} as const

export function useMotion() {
  const reduced = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
  return {
    tokens: MOTION,
    get: (key: keyof typeof MOTION) => reduced ? { duration: 0 } : MOTION[key],
  }
}
```

**Uso em componente:**
```typescript
const { get } = useMotion()
<motion.div
  initial={{ opacity: 0, y: 16 }}
  animate={{ opacity: 1, y: 0 }}
  transition={get('reveal')}
/>
```

**Impacto:** Acessibilidade + consistência visual. Sem esse token, cada desenvolvedor usa `duration: 0.3` ou `0.5` arbitrariamente.

---

## REF-02 — localStorage: TTL, discriminador de versão, deep merge

**Problema:** `useWizard.ts` salva draft sem TTL (acumula para sempre) e sem `schemaVersion` (não detecta v1 vs v2). `loadDraft()` usa spread raso — campos aninhados de v2 não são mergeados se v1 não os tinha.

**O que fazer:**

```typescript
// hooks/useWizard.ts — trecho de loadDraft corrigido

const DRAFT_KEY = 'amori:rascunho'
const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 dias

interface DraftEnvelope {
  schemaVersion: 2
  savedAt: number // timestamp
  data: WizardData
}

function loadDraft(): WizardData {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return DEFAULT_WIZARD
    const envelope = JSON.parse(raw) as Partial<DraftEnvelope>

    // Descartar drafts v1 ou sem versão
    if (envelope.schemaVersion !== 2) {
      localStorage.removeItem(DRAFT_KEY)
      return DEFAULT_WIZARD
    }

    // Descartar drafts expirados
    if (Date.now() - (envelope.savedAt ?? 0) > DRAFT_TTL_MS) {
      localStorage.removeItem(DRAFT_KEY)
      return DEFAULT_WIZARD
    }

    // Deep merge: DEFAULT_WIZARD garante que campos novos de v2 existam
    return deepMerge(DEFAULT_WIZARD, envelope.data ?? {})
  } catch {
    return DEFAULT_WIZARD
  }
}

function saveDraft(data: WizardData) {
  const envelope: DraftEnvelope = {
    schemaVersion: 2,
    savedAt: Date.now(),
    data,
  }
  localStorage.setItem(DRAFT_KEY, JSON.stringify(envelope))
}

// Deep merge simples (só 2 níveis necessários)
function deepMerge<T extends Record<string, unknown>>(base: T, override: Partial<T>): T {
  const result = { ...base }
  for (const key in override) {
    if (override[key] !== undefined) {
      if (typeof override[key] === 'object' && !Array.isArray(override[key]) && override[key] !== null) {
        result[key] = { ...(base[key] as object), ...(override[key] as object) } as T[typeof key]
      } else {
        result[key] = override[key] as T[typeof key]
      }
    }
  }
  return result
}
```

**Impacto:** Sem TTL, usuários com drafts antigos vão ter erros silenciosos quando v2 for deployado. Sem deep merge, campos como `extras.proposta` vão ser undefined para usuários com draft v1 parcial.

---

## REF-03 — React Hook Form seletivo: apenas nos steps corretos

**Problema:** Plano define RHF + Zod apenas para `StepHistoria` (7 campos com validação complexa) e `StepConstrucaoCartas`. Usar RHF em todos os steps é over-engineering; não usar em StepHistoria é under-engineering.

**O que fazer — StepHistoria com RHF + zodResolver:**

```typescript
// components/wizard/steps/StepHistoria.tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const historiaSchema = z.object({
  marcaZero: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida').nullable(),
  dataEntrega: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida').nullable(),
  comoConheceram: z.string().max(500).nullable(),
  cidade: z.string().max(100).nullable(),
  momentoTipo: z.enum(['aniversario', 'semaniversario', 'declaracao', 'surpresa', 'outro']).nullable(),
  signoCriador: z.string().nullable(),
  signoDestinatario: z.string().nullable(),
})

type HistoriaForm = z.infer<typeof historiaSchema>

export default function StepHistoria({ wizard }: { wizard: WizardReturn }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<HistoriaForm>({
    resolver: zodResolver(historiaSchema),
    defaultValues: {
      marcaZero: wizard.data.historia.marcaZero,
      // ...
    },
  })

  // watch() para lógica reativa: signo calculado a partir de marcaZero
  const marcaZero = watch('marcaZero')
  const signoCriadorCalculado = marcaZero ? calcularSigno(marcaZero) : null

  const onSubmit = (values: HistoriaForm) => {
    wizard.update({ historia: values })
    wizard.next()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* campos */}
    </form>
  )
}
```

**Por que não usar RHF em todos os steps:** Steps como `StepUniverso` (seleção visual de cards) e `StepGaleria` (drag-and-drop) têm estado mais complexo que um formulário — gerenciar com RHF seria mais código, não menos.

---

## REF-04 — RLS em `storage.objects`

**Problema:** Tabelas do banco têm RLS, mas o bucket `fotos` no Supabase Storage não tem políticas de row-level. Qualquer usuário autenticado consegue acessar fotos de outros usuários.

**O que fazer — migration SQL:**

```sql
-- Adicionar ao final de migration 009 ou criar 010_storage_rls.sql

-- Habilitar RLS no bucket fotos
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Dono pode fazer upload
CREATE POLICY storage_fotos_insert_dono ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'fotos'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM presentes
      WHERE dono_id = auth.uid()
      AND id::text = (storage.foldername(name))[1]
      LIMIT 1
    )
  );

-- Dono pode listar/ler
CREATE POLICY storage_fotos_select_dono ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'fotos'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM presentes
      WHERE dono_id = auth.uid()
      AND id::text = (storage.foldername(name))[1]
      LIMIT 1
    )
  );

-- Dono pode deletar
CREATE POLICY storage_fotos_delete_dono ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'fotos'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM presentes
      WHERE dono_id = auth.uid()
      AND id::text = (storage.foldername(name))[1]
      LIMIT 1
    )
  );

-- Destinatário pode ler (presente desbloqueado)
CREATE POLICY storage_fotos_select_destinatario ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'fotos'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM presentes
      WHERE status_ativo = true
      AND id::text = (storage.foldername(name))[1]
      LIMIT 1
    )
  );
```

**Nota:** `storage.foldername(name)[1]` extrai o primeiro segmento do path — assumindo que fotos são salvas como `{presenteId}/{filename}`.

---

## REF-05 — `lib/validations.ts` centralizado

**Problema:** Schemas Zod duplicados em cada rota API. `zDiaMes`, `zDataISO`, `zTelefone` reescritos em cada arquivo.

**O que fazer:**

```typescript
// lib/validations.ts
import { z } from 'zod'

export const zDiaMes = z
  .string()
  .regex(/^\d{2}-\d{2}$/, 'Formato esperado: MM-DD')
  .nullable()

export const zDataISO = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado: YYYY-MM-DD')
  .nullable()

export const zTelefone = z
  .string()
  .regex(/^\+?[\d\s\-()]{8,20}$/, 'Telefone inválido')
  .nullable()

export const zNome = z.string().min(1).max(100)

export const zUniversoId = z.enum(['romantico', 'cosmos', 'luxo', 'vintage', 'garden'])

export const zMomentoTipo = z.enum([
  'aniversario', 'semaniversario', 'declaracao',
  'surpresa', 'pedido', 'outro'
]).nullable()

// Schema completo para criar presente v2
export const presenteCreateSchema = z.object({
  schema_version: z.literal(2),
  nome_criador: zNome,
  nome_destinatario: zNome,
  apelido_destinatario: z.string().max(50).nullable(),
  universo_principal: zUniversoId,
  personalidades: z.array(z.string()).max(3).default([]),
  hobbies: z.array(z.string()).max(5).default([]),
  momento_tipo: zMomentoTipo,
  marca_zero: zDataISO,
  data_entrega: zDataISO,
  como_conheceram: z.string().max(500).nullable(),
  cidade: z.string().max(100).nullable(),
  signo_criador: z.string().nullable(),
  signo_destinatario: z.string().nullable(),
  texto_carta: z.string().max(3000).nullable(),
  plano_tipo: z.enum(['basico', 'completo', 'premium']),
})

// Schema para patch de perfil
export const profilePatchSchema = z.object({
  full_name: zNome.optional(),
  telefone: zTelefone.optional(),
  nascimento: zDataISO.optional(),
})

export type PresenteCreateInput = z.infer<typeof presenteCreateSchema>
export type ProfilePatchInput = z.infer<typeof profilePatchSchema>
```

---

## REF-06 — `fotoUrl()` helper + transforms de imagem

**Problema:** Fotos servidas em tamanho original (4-8MB). Supabase suporta transforms via `/render/image/public/` mas nenhum arquivo usa.

**O que fazer:**

```typescript
// components/experiencia/templates/context.ts (novo arquivo)

/**
 * Converte URL de storage para URL com transform do Supabase.
 * Só aplica transform se a URL for do Supabase Storage.
 */
export function fotoUrl(url: string, width: number, quality = 80): string {
  if (!url.includes('/object/public/')) return url
  return url.replace('/object/public/', '/render/image/public/')
    + `?width=${width}&quality=${quality}&resize=cover`
}

// Tamanhos recomendados:
// thumbnail grid: fotoUrl(url, 400)
// hero/destaque:  fotoUrl(url, 800)
// fullscreen:     fotoUrl(url, 1080)
// lista pequena:  fotoUrl(url, 200)
```

**Na rota de upload, gerar também o thumb:**
```typescript
// app/api/presentes/[id]/fotos/registrar/route.ts (nova rota só para metadata)
// O upload em si acontece client-side

export async function POST(req: Request) {
  const { path, width, height, size } = await req.json()
  // só registra metadados, não faz upload
  await supabaseAdmin()
    .from('fotos')
    .insert({ presente_id, path, width, height, size_bytes: size })
}
```

---

## REF-07 — Upload client-side (fix do bug de corrupção)

**Problema:** Upload via API route Node.js corrompe arquivo para 15 bytes (supabase/storage Issue #86). Toda galeria criada está corrompida em produção.

**O que fazer — substituir por upload direto do browser:**

```typescript
// hooks/useUploadFoto.ts

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export function useUploadFoto(presenteId: string) {
  const supabase = createClientComponentClient()

  async function uploadFoto(file: File): Promise<string> {
    // 1. Comprimir antes do upload
    const compressed = await compressImage(file, { maxWidth: 1920, quality: 0.85 })

    // 2. Upload direto para Storage (sem passar pela API route)
    const ext = 'webp'
    const path = `${presenteId}/${crypto.randomUUID()}.${ext}`

    const { error } = await supabase.storage
      .from('fotos')
      .upload(path, compressed, {
        contentType: 'image/webp',
        cacheControl: '31536000', // 1 ano
      })

    if (error) throw new Error(error.message)

    // 3. Registrar metadados na API (só metadata, não o arquivo)
    await fetch(`/api/presentes/${presenteId}/fotos/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, size: compressed.size }),
    })

    // 4. Retornar URL pública
    const { data } = supabase.storage.from('fotos').getPublicUrl(path)
    return data.publicUrl
  }

  return { uploadFoto }
}
```

**Por que isso funciona:** O cliente Supabase JS usa a Fetch API do browser, que lida corretamente com multipart/binary. A API route Node.js converte o stream em Buffer, processo que introduz o bug de corrupção.

---

## REF-08 — `compressImage()` com canvas → WebP

**Problema:** Sem compressão antes do upload, fotos de câmera (4-8MB HEIC/JPEG) são enviadas inteiras.

**O que fazer:**

```typescript
// lib/imageUtils.ts

interface CompressOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number  // 0-1
}

export async function compressImage(
  file: File,
  opts: CompressOptions = {}
): Promise<Blob> {
  const { maxWidth = 1920, maxHeight = 1920, quality = 0.85 } = opts

  // Validar tamanho antes de comprimir
  const MAX_SIZE = 5 * 1024 * 1024 // 5MB
  if (file.size > MAX_SIZE) {
    throw new Error(`Arquivo muito grande (máx ${MAX_SIZE / 1024 / 1024}MB)`)
  }

  // Só comprimir imagens
  if (!file.type.startsWith('image/')) {
    throw new Error('Arquivo não é uma imagem')
  }

  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)

      // Calcular dimensões mantendo aspect ratio
      let { width, height } = img
      if (width > maxWidth) { height = (height * maxWidth) / width; width = maxWidth }
      if (height > maxHeight) { width = (width * maxHeight) / height; height = maxHeight }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error('Falha na compressão')),
        'image/webp',
        quality
      )
    }

    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Falha ao carregar imagem')) }
    img.src = url
  })
}

export function validarArquivo(file: File): void {
  const TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
  const MAX_SIZE = 5 * 1024 * 1024

  if (!TIPOS_ACEITOS.includes(file.type)) {
    throw new Error('Formato não suportado. Use JPEG, PNG, WebP ou HEIC.')
  }
  if (file.size > MAX_SIZE) {
    throw new Error('Arquivo muito grande. Máximo 5MB por foto.')
  }
}
```

---

## REF-09 — Zod nos responses do PagBank

**Problema:** `pagbankFetch<T>` usa `res.json() as Promise<T>` sem validação. Response inesperado do PagBank (erro 402, estrutura diferente) vai falhar silenciosamente ou causar erro de runtime sem contexto.

**O que fazer:**

```typescript
// lib/pagbankClient.ts (novo arquivo, substitui lib/pagbank.ts)
import { z } from 'zod'

const pagBankChargeSchema = z.object({
  id: z.string(),
  status: z.enum(['AUTHORIZED', 'PAID', 'IN_ANALYSIS', 'DECLINED', 'CANCELLED']),
  payment_method: z.object({
    type: z.enum(['PIX', 'CREDIT_CARD', 'BOLETO']),
    pix: z.object({
      qr_code: z.string(),
      qr_code_image: z.string().url(),
      expiration_date: z.string(),
    }).optional(),
  }),
  amount: z.object({
    value: z.number().int(),
    currency: z.literal('BRL'),
  }),
})

const pagBankOrderSchema = z.object({
  id: z.string(),
  reference_id: z.string(),
  status: z.enum(['WAITING', 'PAID', 'IN_ANALYSIS', 'DECLINED', 'CANCELLED']),
  charges: z.array(pagBankChargeSchema),
  created_at: z.string(),
  updated_at: z.string(),
})

type PagBankOrder = z.infer<typeof pagBankOrderSchema>

async function pagbankFetch<T>(
  path: string,
  options: RequestInit,
  schema: z.ZodType<T>
): Promise<T> {
  const baseUrl = process.env.PAGBANK_ENV === 'production'
    ? 'https://api.pagseguro.com'
    : 'https://sandbox.api.pagseguro.com'

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.PAGBANK_TOKEN}`,
      ...options.headers,
    },
  })

  const body = await res.json()

  if (!res.ok) {
    throw new Error(`PagBank ${res.status}: ${JSON.stringify(body)}`)
  }

  // Validação Zod no response
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw new Error(`PagBank response inesperado: ${parsed.error.message}`)
  }

  return parsed.data
}

export async function criarOrdem(payload: unknown): Promise<PagBankOrder> {
  return pagbankFetch('/orders', { method: 'POST', body: JSON.stringify(payload) }, pagBankOrderSchema)
}
```

**Nota sobre PAGBANK_ENV:** Usar variável de ambiente explícita em vez de `NODE_ENV === 'production'` permite ter staging no Vercel (que é `NODE_ENV=production`) rodando contra sandbox.

---

## REF-10 — `templateRouter.tsx` com `next/dynamic`

**Problema:** `REGRAS-templates-presentes.md` usa `React.lazy` no exemplo — não funciona no App Router do Next.js 15. Template router ainda não existe.

**O que fazer:**

```typescript
// components/experiencia/templateRouter.tsx
'use client'

import dynamic from 'next/dynamic'
import type { PresenteContext, TemplateCallbacks } from './templates/context'

// Skeleton mostrado durante carregamento do template
function TemplateSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      <div className="animate-pulse text-center">
        <div className="w-16 h-16 rounded-full mx-auto mb-4" style={{ backgroundColor: 'var(--wiz-rose-light)' }} />
        <p style={{ color: 'var(--wiz-muted)' }}>Carregando seu presente...</p>
      </div>
    </div>
  )
}

// next/dynamic com ssr: false — OBRIGATÓRIO para templates com animações/browser APIs
const TEMPLATES: Record<string, ReturnType<typeof dynamic>> = {
  romantico: dynamic(() => import('./templates/romantico'), {
    ssr: false,
    loading: () => <TemplateSkeleton />,
  }),
  cosmos: dynamic(() => import('./templates/cosmos'), {
    ssr: false,
    loading: () => <TemplateSkeleton />,
  }),
  // adicionar novos templates aqui
}

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function TemplateRouter({ ctx, callbacks }: Props) {
  const universo = ctx.universo.principal
  const Template = TEMPLATES[universo] ?? TEMPLATES['romantico'] // fallback seguro

  return <Template ctx={ctx} callbacks={callbacks} />
}
```

**Por que `ssr: false`:** Templates usam Framer Motion, canvas, `window.matchMedia` — APIs inexistentes no servidor. `React.lazy` não tem equivalente de `ssr: false` no App Router.

---

## REF-11 — Migration 009 segura (sem risco de ADD CONSTRAINT)

**Problema:** O Plano Técnico usa `DROP CONSTRAINT IF EXISTS` + `ADD CONSTRAINT` para adicionar enum em `tipo_presente`. Se houver dados com valores fora do novo enum, o ALTER falha em produção com lock na tabela.

**Opção A — Bloco DO para migrar outliers antes (se mantiver CHECK):**

```sql
-- supabase/migrations/009_wizard_v2.sql
-- Parte do enum tipo_presente

BEGIN;

-- 1. Migrar valores inválidos ANTES de adicionar a constraint
DO $$
BEGIN
  UPDATE presentes
  SET tipo_presente = 'outro'
  WHERE tipo_presente NOT IN (
    'aniversario', 'semaniversario', 'declaracao',
    'surpresa', 'pedido', 'outro'
  )
  AND tipo_presente IS NOT NULL;
END $$;

-- 2. Agora é seguro adicionar a constraint
ALTER TABLE presentes
  DROP CONSTRAINT IF EXISTS presentes_tipo_presente_check;

ALTER TABLE presentes
  ADD CONSTRAINT presentes_tipo_presente_check
  CHECK (tipo_presente IN (
    'aniversario', 'semaniversario', 'declaracao',
    'surpresa', 'pedido', 'outro'
  ));

-- ... resto das colunas v2

COMMIT;
```

**Opção B — Remover CHECK completamente (recomendado pelo Skill seção 3.3):**

```sql
-- Skill seção 3.3: "validação de enum no banco via CHECK é redundante se Zod já valida na entrada"
-- Remover o CHECK e deixar a validação no zodResolver

ALTER TABLE presentes
  DROP CONSTRAINT IF EXISTS presentes_tipo_presente_check;

-- Sem ADD CONSTRAINT — Zod valida em presenteCreateSchema
```

**Recomendação:** Opção B. Dois guardrails (Zod + CHECK) criam divergência quando o enum cresce — o banco exige re-migration, o Zod só precisa de uma linha. Skill seção 3.3 é explícito sobre isso.

---

## MATRIZ DE IMPACTO × ESFORÇO

| REF | Problema resolvido | Impacto | Esforço | Quando fazer |
|---|---|---|---|---|
| REF-07 | Upload corrompido | CRÍTICO | Médio | Imediato |
| REF-10 | templateRouter funcional | CRÍTICO | Baixo | Imediato |
| REF-11 | Migration 009 segura | CRÍTICO | Baixo | Imediato |
| REF-04 | RLS storage.objects | Alto | Baixo | Com migration 009 |
| REF-06 | fotoUrl() + transforms | Alto | Baixo | Com fix de upload |
| REF-08 | compressImage + validação | Alto | Médio | Com fix de upload |
| REF-09 | Zod em PagBank response | Alto | Médio | Sprint 2 |
| REF-05 | lib/validations.ts | Médio | Baixo | Sprint 2 |
| REF-03 | RHF em StepHistoria | Médio | Médio | Fase 2 (wizard v2) |
| REF-02 | localStorage TTL + deepMerge | Médio | Baixo | Fase 1 |
| REF-01 | motionTokens + acessibilidade | Baixo | Baixo | Fase 4 (refinamento) |

---

*Análise realizada em 2026-05-24. Codebase em commit f2a5a88.*

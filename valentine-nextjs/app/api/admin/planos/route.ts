import { z } from 'zod'
import { NextRequest } from 'next/server'
import { revalidateTag } from 'next/cache'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

// Edição dos planos de presente + matriz de recursos (incluído/upsell/off) + preços
// de upsell. F1 mantém tipo 1..3 (criar planos novos = F3). Fonte: tabelas planos/
// recursos/plano_recursos (036). Após salvar, revalida a tag 'planos' (loader).

const ModoEnum = z.enum(['off', 'incluido', 'upsell'])

const Body = z.object({
  planos: z.array(z.object({
    tipo: z.number().int().min(1).max(3),
    nome: z.string().min(1).max(60),
    preco: z.number().min(0).max(100000),
    limite_fotos: z.number().int().min(0).max(100),
    limite_playlist: z.number().int().min(0).max(100),
    validade_meses: z.number().int().min(1).max(120),
    ativo: z.boolean(),
    ordem: z.number().int().min(0).max(100),
  })).min(1),
  matriz: z.array(z.object({
    plano_tipo: z.number().int().min(1).max(3),
    recurso: z.string().min(1).max(40),
    modo: ModoEnum,
  })),
  recursos: z.array(z.object({
    key: z.string().min(1).max(40),
    preco_upsell: z.number().min(0).max(100000),
  })).optional(),
})

export const GET = withApi('admin-planos', async () => {
  await requireAdmin()
  const db = supabaseAdmin()
  const [planosR, recursosR, matrizR] = await Promise.all([
    db.from('planos').select('*').order('ordem'),
    db.from('recursos').select('*').order('key'),
    db.from('plano_recursos').select('*'),
  ])
  if (planosR.error) throw errors.internal(planosR.error.message)
  if (recursosR.error) throw errors.internal(recursosR.error.message)
  if (matrizR.error) throw errors.internal(matrizR.error.message)
  return jsonOk({ planos: planosR.data ?? [], recursos: recursosR.data ?? [], matriz: matrizR.data ?? [] })
})

export const PUT = withApi('admin-planos', async (req: NextRequest) => {
  await requireAdmin()
  const body = Body.parse(await req.json())
  const db = supabaseAdmin()

  const now = new Date().toISOString()
  const up1 = await db.from('planos').upsert(
    body.planos.map((p) => ({ ...p, updated_at: now })),
    { onConflict: 'tipo' },
  )
  if (up1.error) throw errors.internal(up1.error.message)

  if (body.matriz.length > 0) {
    const up2 = await db.from('plano_recursos').upsert(body.matriz, { onConflict: 'plano_tipo,recurso' })
    if (up2.error) throw errors.internal(up2.error.message)
  }

  if (body.recursos?.length) {
    for (const r of body.recursos) {
      const up3 = await db.from('recursos').update({ preco_upsell: r.preco_upsell }).eq('key', r.key)
      if (up3.error) throw errors.internal(up3.error.message)
    }
  }

  revalidateTag('planos')
  return jsonOk({ saved: true })
})

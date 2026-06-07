import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

const codigoField = z
  .string()
  .min(3)
  .max(30)
  .transform((s) => s.trim().toUpperCase())
  .refine((s) => /^[A-Z0-9]+$/.test(s), 'código: apenas letras e números')

// Não exportar de uma route.ts: o Next 15 valida que route handlers só exportam
// os métodos HTTP + configs de segmento. Exportar este schema quebrava o build
// ("Route does not match the required types"). É usado só aqui — const local.
const CupomCreateSchema = z
  .object({
    codigo: codigoField,
    descricao: z.string().max(200).nullable().optional(),
    tipo: z.enum(['percentual', 'fixo']),
    valor: z.number().positive(),
    minimo_compra: z.number().min(0).default(0),
    limite_global: z.number().int().min(-1).default(-1),
    limite_por_usuario: z.number().int().min(-1).default(1),
    valido_de: z.string().optional(),
    valido_ate: z.string().nullable().optional(),
    planos_validos: z.array(z.string()).default(['1', '2', '3']),
    ativo: z.boolean().default(true),
  })
  .refine((c) => c.tipo !== 'percentual' || c.valor <= 100, {
    message: 'cupom percentual deve ser entre 0 e 100',
    path: ['valor'],
  })

export const GET = withApi('admin-cupons', async () => {
  await requireAdmin()
  const db = supabaseAdmin()
  const [cuponsR, usoR] = await Promise.all([
    db.from('cupons').select('*').order('created_at', { ascending: false }),
    db.from('uso_cupons').select('cupom_id'),
  ])
  if (cuponsR.error) throw errors.internal(cuponsR.error.message)
  if (usoR.error) throw errors.internal(usoR.error.message)
  const uso = new Map<string, number>()
  for (const u of usoR.data ?? []) uso.set(u.cupom_id, (uso.get(u.cupom_id) ?? 0) + 1)
  const cupons = (cuponsR.data ?? []).map((c) => ({ ...c, usos: uso.get(c.id) ?? 0 }))
  return jsonOk({ cupons })
})

export const POST = withApi('admin-cupons', async (req: NextRequest) => {
  await requireAdmin()
  const body = CupomCreateSchema.parse(await req.json())
  const { data, error } = await supabaseAdmin().from('cupons').insert(body).select('id').single()
  if (error) {
    if (error.code === '23505') throw errors.conflict('Já existe um cupom com esse código')
    throw errors.internal(error.message)
  }
  return jsonOk({ id: data.id })
})

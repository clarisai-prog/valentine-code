import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

// Client mínimo p/ a tabela nova (ainda fora dos db-types gerados).
interface ConfigDb {
  from: (t: string) => {
    select: (c: string) => Promise<{ data: unknown; error: { message: string } | null }>
    upsert: (row: Record<string, unknown>, opts?: { onConflict: string }) => Promise<{ error: { message: string } | null }>
  }
}
const db = (): ConfigDb => supabaseAdmin() as unknown as ConfigDb

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'cor hex inválida')
const BodySchema = z.object({
  universo: z.string().min(1).max(40),
  tema: z.enum(['noite', 'espaco', 'creme', 'rose']),
  cor_criador: hex,
  cor_destinatario: hex,
  mag_digital: z.number().min(1).max(8.5),
  mag_impressao: z.number().min(1).max(8.5),
})

export const GET = withApi('admin-universo-mapa-config', async () => {
  await requireAdmin()
  const { data, error } = await db().from('universo_mapa_config').select('*')
  if (error) throw errors.internal(error.message)
  return jsonOk({ configs: data ?? [] })
})

export const PUT = withApi('admin-universo-mapa-config', async (req: NextRequest) => {
  await requireAdmin()
  const body = BodySchema.parse(await req.json())
  const { error } = await db()
    .from('universo_mapa_config')
    .upsert({ ...body, updated_at: new Date().toISOString() }, { onConflict: 'universo' })
  if (error) throw errors.internal(error.message)
  return jsonOk({ saved: body.universo })
})

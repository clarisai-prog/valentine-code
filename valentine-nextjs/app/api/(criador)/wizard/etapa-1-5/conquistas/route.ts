import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

const Schema = z.object({
  presente_id: z.string().uuid(),
  conquistas: z.array(z.object({
    titulo_conquista: z.string().min(1).max(200),
    icone_url: z.string().url().nullable().optional(),
    is_personalizada: z.boolean().optional(),
  })).max(8),
})

export const POST = withApi('wizard:conquistas', async (req: NextRequest) => {
  const user = await requireUser()
  const { presente_id, conquistas } = Schema.parse(await req.json())

  const presente = await getPresenteById(presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const db = supabaseAdmin()

  // Pós-pagamento: remove todas (automáticas + personalizadas) e reinsere lista completa do frontend
  await db.from('conquistas').delete().eq('presente_id', presente_id)

  if (conquistas.length > 0) {
    const { error } = await db.from('conquistas').insert(
      conquistas.map((c) => ({
        presente_id,
        titulo_conquista: c.titulo_conquista,
        is_personalizada: c.is_personalizada ?? true,
        icone_url: c.icone_url ?? null,
      }))
    )
    if (error) throw errors.internal('Falha ao salvar conquistas')
  }

  return jsonOk()
})

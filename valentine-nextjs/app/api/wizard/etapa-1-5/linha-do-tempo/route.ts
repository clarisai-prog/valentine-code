import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

const MarcoSchema = z.object({
  data_marco: z.string().min(1).max(50),
  titulo_evento: z.string().min(1).max(300),
  foto_url: z.string().url().nullable().optional(),
  icone: z.string().max(10).nullable().optional(),
  ordem: z.number().int().min(0).optional(),
})

const Schema = z.object({
  presente_id: z.string().uuid(),
  // 4 = piso estético do template · 12 = teto atual (controle p/ futuros tiers)
  marcos: z.array(MarcoSchema).min(4).max(12),
})

export const POST = withApi('wizard:linha-do-tempo', async (req: NextRequest) => {
  const user = await requireUser()
  const { presente_id, marcos } = Schema.parse(await req.json())

  const presente = await getPresenteById(presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const db = supabaseAdmin()

  // Replace-all: frontend envia lista completa (inclui auto-gerados editados + novos)
  await db.from('linha_tempo').delete().eq('presente_id', presente_id)
  const { error } = await db.from('linha_tempo').insert(
    marcos.map((m, i) => ({
      presente_id,
      data_marco: m.data_marco,
      titulo_evento: m.titulo_evento,
      foto_url: m.foto_url ?? null,
      icone: m.icone ?? null,
      ordem: m.ordem ?? i,
    }))
  )

  if (error) throw errors.internal('Falha ao salvar linha do tempo')

  return jsonOk()
})

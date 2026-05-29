import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

const Schema = z.object({
  presente_id: z.string().uuid(),
  pergunta: z.string().min(1).max(500),
  label_sim: z.string().min(1).max(100),
  label_nao: z.string().min(1).max(100),
  msg_sucesso: z.string().max(500).optional(),
})

export const PATCH = withApi('wizard:proposta', async (req: NextRequest) => {
  const user = await requireUser()
  const { presente_id, pergunta, label_sim, label_nao, msg_sucesso } = Schema.parse(await req.json())

  const presente = await getPresenteById(presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')
  if ((presente.plano_tipo ?? 1) < 3) throw errors.forbidden('Proposta requer Plano Amor Eterno')

  const db = supabaseAdmin()

  const { data: existente } = await db
    .from('propostas')
    .select('id')
    .eq('presente_id', presente_id)
    .maybeSingle()

  if (existente) {
    await db.from('propostas').update({ pergunta, label_sim, label_nao, msg_sucesso: msg_sucesso ?? null })
      .eq('id', existente.id)
  } else {
    await db.from('propostas').insert({
      presente_id,
      pergunta,
      label_sim,
      label_nao,
      msg_sucesso: msg_sucesso ?? null,
      foi_respondida: false,
    })
  }

  return jsonOk()
})

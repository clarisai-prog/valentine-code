import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById, updatePresente } from '@/lib/repositories/presenteRepository'
import { errors } from '@/lib/errors'
import type { Json } from '@/lib/db-types'

const Schema = z.object({
  presente_id: z.string().uuid(),
  texto: z.string().max(5000),
  assinatura: z.string().max(100).optional(),
})

export const PATCH = withApi('wizard:carta-final', async (req: NextRequest) => {
  const user = await requireUser()
  const { presente_id, texto, assinatura } = Schema.parse(await req.json())

  const presente = await getPresenteById(presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const atual = (presente.modulos_ativos as Record<string, unknown>) ?? {}
  const cartaFinalAtual = (atual.carta_final as Record<string, unknown>) ?? {}

  const novo = {
    ...atual,
    carta_final: {
      ...cartaFinalAtual,
      ativa: true,
      texto,
      assinatura: assinatura ?? '',
    },
  }

  await updatePresente(presente_id, { modulos_ativos: novo as Json })

  return jsonOk()
})

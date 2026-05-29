import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'
import { aplicarCupom } from '@/lib/pagamento/cupomService'

export const runtime = 'nodejs'

const bodySchema = z.object({
  codigo: z.string().min(1),
  valorOriginal: z.number().positive(),
  planoTipo: z.union([z.literal(1), z.literal(2), z.literal(3)]),
})

export const POST = withApi('cupom.validar', async (req: NextRequest) => {
  const user = await requireUser()
  await enforceRateLimitDistributed(`cupom:validar:${user.id}`, 20, 60_000)
  const body = bodySchema.parse(await req.json())

  const resultado = await aplicarCupom(
    body.codigo,
    body.valorOriginal,
    body.planoTipo,
    user.id,
  )

  if (!resultado) {
    return jsonOk({ valido: false, mensagem: 'Cupom inválido, expirado ou não aplicável.' })
  }

  return jsonOk({
    valido: true,
    cupom: {
      codigo: resultado.cupom.codigo,
      tipo: resultado.cupom.tipo,
      valor: resultado.cupom.valor,
      descricao: resultado.cupom.descricao,
    },
    valorOriginal: resultado.valorOriginal,
    valorDesconto: resultado.valorDesconto,
    valorFinal: resultado.valorFinal,
  })
})

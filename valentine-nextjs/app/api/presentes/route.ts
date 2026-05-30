import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { createPresente, getPresentesByUsuario } from '@/lib/repositories/presenteRepository'
import { presenteCreateSchema } from '@/lib/validations'
import { calcularSigno } from '@/lib/astrologia/calcularSigno'

export const POST = withApi('presentes:create', async (req: NextRequest) => {
  const user = await requireUser()
  enforceRateLimit(`presentes:create:${user.id}`, 10, 60_000)
  const body = presenteCreateSchema.parse(await req.json())

  const presente = await createPresente({
    usuario_id: user.id,
    nome_criador: body.nome_criador,
    nome_destinatario: body.nome_destinatario,
    nasc_criador: body.nasc_criador ?? null,
    nasc_destinatario: body.nasc_destinatario ?? null,
    // Signo materializado a partir do aniversário (server-authoritative).
    signo_criador: body.nasc_criador ? (calcularSigno(body.nasc_criador)?.nome ?? null) : (body.signo_criador ?? null),
    signo_destinatario: body.nasc_destinatario ? (calcularSigno(body.nasc_destinatario)?.nome ?? null) : (body.signo_destinatario ?? null),
    marco_zero_data: body.marco_zero_data ?? null,
    apelido_destinatario: body.apelido_destinatario ?? null,
    momento_tipo: body.momento_tipo ?? null,
    data_entrega: body.data_entrega ?? null,
    schema_version: 2,
    config_universo: {} as import('@/lib/db-types').Json,
    metadados_casal: {} as import('@/lib/db-types').Json,
    textos_abertos: {} as import('@/lib/db-types').Json,
    modulos_ativos: {} as import('@/lib/db-types').Json,
    status_ativo: false,
  })

  return jsonOk({ presente })
})

export const GET = withApi('presentes:list', async (_req: NextRequest) => {
  const user = await requireUser()
  const presentes = await getPresentesByUsuario(user.id)
  return jsonOk({ presentes })
})

import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { createPresente, getPresentesByUsuario } from '@/lib/presenteRepository'
import { errors } from '@/lib/errors'

const CreateSchema = z.object({
  nome_criador: z.string().min(1).max(100),
  nome_destinatario: z.string().min(1).max(100),
  nasc_criador: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).nullable().optional(),
  nasc_destinatario: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).nullable().optional(),
  signo_criador: z.string().nullable().optional(),
  signo_destinatario: z.string().nullable().optional(),
  marco_zero_data: z.string().nullable().optional(),
  data_especial: z.string().nullable().optional(),
  data_especial_tipo: z.enum(['tornamos_casal', 'aniversario_casamento', 'data_especial', 'pedido_namoro', 'pedido_casamento']).nullable().optional(),
  data_especial_motivo: z.string().max(200).nullable().optional(),
  tipo_presente: z.enum(['relacionamento', 'pedido_surpresa']).nullable().optional(),
  config_universo: z.record(z.unknown()).optional(),
  metadados_casal: z.record(z.unknown()).optional(),
  textos_abertos: z.record(z.unknown()).optional(),
})

export const POST = withApi('presentes:create', async (req: NextRequest) => {
  const user = await requireUser()
  const body = CreateSchema.parse(await req.json())

  const presente = await createPresente({
    usuario_id: user.id,
    nome_criador: body.nome_criador,
    nome_destinatario: body.nome_destinatario,
    nasc_criador: body.nasc_criador ?? null,
    nasc_destinatario: body.nasc_destinatario ?? null,
    signo_criador: body.signo_criador ?? null,
    signo_destinatario: body.signo_destinatario ?? null,
    marco_zero_data: body.marco_zero_data ?? null,
    data_especial: body.data_especial ?? null,
    data_especial_tipo: body.data_especial_tipo ?? null,
    data_especial_motivo: body.data_especial_motivo ?? null,
    tipo_presente: body.tipo_presente ?? null,
    config_universo: (body.config_universo ?? {}) as import('@/lib/db-types').Json,
    metadados_casal: (body.metadados_casal ?? {}) as import('@/lib/db-types').Json,
    textos_abertos: (body.textos_abertos ?? {}) as import('@/lib/db-types').Json,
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

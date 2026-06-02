import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById, updatePresente } from '@/lib/repositories/presenteRepository'
import { errors } from '@/lib/errors'
import type { Json } from '@/lib/db-types'

// Plano mínimo para cada módulo (1=Essencial, 2=Universo, 3=Amor Eterno)
const PLANO_MINIMO: Record<string, number> = {
  galeria: 1,
  playlist: 1,
  carta_final: 1,
  flip_cards: 2,
  curiosidades_data: 2,
  linha_do_tempo: 2,
  modo_destino: 2,
  conquistas: 2,
  pergunta_personalizada: 2,
  mapa_estrelas: 3,
  proposta: 3,
}

const ModulosSchema = z.object({
  presente_id: z.string().uuid(),
  modulos: z.object({
    galeria: z.boolean().optional(),
    playlist: z.boolean().optional(),
    carta_final: z.object({
      ativa: z.boolean(),
      texto: z.string().max(5000).optional(),
      assinatura: z.string().max(100).optional(),
    }).optional(),
    flip_cards: z.boolean().optional(),
    curiosidades_data: z.boolean().optional(),
    linha_do_tempo: z.boolean().optional(),
    modo_destino: z.boolean().optional(),
    conquistas: z.boolean().optional(),
    mapa_estrelas: z.boolean().optional(),
    pergunta_personalizada: z.object({
      ativa: z.boolean(),
      pergunta: z.string().max(500).optional(),
      formato: z.enum(['sim_nao', 'texto_livre', 'multipla_escolha']).optional(),
      opcoes: z.array(z.object({ texto: z.string().max(200) })).max(4).optional(),
      mensagem_pos: z.string().max(500).optional(),
    }).optional(),
    proposta: z.boolean().optional(),
  }),
})

export const PATCH = withApi('wizard:modulos', async (req: NextRequest) => {
  const user = await requireUser()
  const { presente_id, modulos } = ModulosSchema.parse(await req.json())

  const presente = await getPresenteById(presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const plano = presente.plano_tipo ?? 1

  // Filtra módulos que o plano não permite (nunca confiar no cliente)
  const filtrado: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(modulos)) {
    const minimo = PLANO_MINIMO[key] ?? 1
    if (plano < minimo) {
      // Força off para módulos acima do plano
      if (key === 'carta_final' && typeof val === 'object' && val !== null) {
        filtrado[key] = { ...(val as object), ativa: false }
      } else if (key === 'pergunta_personalizada' && typeof val === 'object' && val !== null) {
        filtrado[key] = { ...(val as object), ativa: false }
      } else {
        filtrado[key] = false
      }
    } else {
      filtrado[key] = val
    }
  }

  // Proposta e pergunta_personalizada são mutuamente exclusivas em Amor Eterno
  if (filtrado.proposta === true) {
    const pp = filtrado.pergunta_personalizada as { ativa?: boolean } | undefined
    if (pp) filtrado.pergunta_personalizada = { ...pp, ativa: false }
  }

  // Merge com modulos_ativos existentes
  const atual = (presente.modulos_ativos as Record<string, unknown>) ?? {}
  const novo = { ...atual, ...filtrado }

  await updatePresente(presente_id, { modulos_ativos: novo as Json })

  return jsonOk({ modulos_ativos: novo })
})

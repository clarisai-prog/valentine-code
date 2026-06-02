import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById, updatePresente } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import type { Database, Json } from '@/lib/db-types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type PresenteUpdate = Database['public']['Tables']['presentes']['Update']

// Edição inline da tela de revisão do criador (F5). SÓ campos escalares de
// texto/data/seleção. Fotos/playlist/linha do tempo/conquistas NÃO entram aqui.
//
// Cada campo é gravado no MESMO lugar que normalizePresente LÊ — evita o
// flat-vs-jsonb e o v1-vs-v2 das rotas genéricas (senão a edição some):
//   como_conheceram → textos_abertos (jsonb) · cidade → metadados_casal (jsonb)
//   universo        → config_universo.universo_principal (jsonb)
//   carta abertura  → carta_abertura_texto (v2) · proposta → propostas.pergunta
const Schema = z
  .object({
    nome_criador: z.string().min(1).max(100).optional(),
    nome_destinatario: z.string().min(1).max(100).optional(),
    apelido_destinatario: z.string().max(50).nullable().optional(),
    carta_abertura_texto: z.string().max(5000).nullable().optional(),
    carta_abertura_assinatura: z.string().max(100).nullable().optional(),
    carta_final_texto: z.string().max(5000).nullable().optional(),
    carta_final_assinatura: z.string().max(100).nullable().optional(),
    marco_zero_data: z.string().max(40).nullable().optional(),
    como_conheceram: z.string().max(2000).nullable().optional(),
    cidade_encontro: z.string().max(100).nullable().optional(),
    universo_principal: z.string().max(40).optional(),
    proposta_pergunta: z.string().max(300).optional(),
  })
  .strict()

function mergeJson(current: Json | null | undefined, patch: Record<string, unknown>): Json {
  const base = current && typeof current === 'object' && !Array.isArray(current) ? current : {}
  return { ...(base as Record<string, unknown>), ...patch } as Json
}

export const PATCH = withApi('presentes:revisar', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const body = Schema.parse(await req.json())

  const payload: PresenteUpdate = {}
  if (body.nome_criador !== undefined) payload.nome_criador = body.nome_criador
  if (body.nome_destinatario !== undefined) payload.nome_destinatario = body.nome_destinatario
  if (body.apelido_destinatario !== undefined) payload.apelido_destinatario = body.apelido_destinatario
  if (body.carta_abertura_texto !== undefined) payload.carta_abertura_texto = body.carta_abertura_texto
  if (body.carta_abertura_assinatura !== undefined) payload.carta_abertura_assinatura = body.carta_abertura_assinatura
  if (body.carta_final_texto !== undefined) payload.carta_final_texto = body.carta_final_texto
  if (body.carta_final_assinatura !== undefined) payload.carta_final_assinatura = body.carta_final_assinatura
  if (body.marco_zero_data !== undefined) payload.marco_zero_data = body.marco_zero_data

  // jsonb: lê o atual e faz merge da chave alterada (não substitui o objeto todo)
  if (body.como_conheceram !== undefined) {
    payload.textos_abertos = mergeJson(presente.textos_abertos, { como_conheceram: body.como_conheceram })
  }
  if (body.cidade_encontro !== undefined) {
    payload.metadados_casal = mergeJson(presente.metadados_casal, { cidade_encontro: body.cidade_encontro })
  }
  if (body.universo_principal !== undefined) {
    payload.config_universo = mergeJson(presente.config_universo, { universo_principal: body.universo_principal })
  }

  if (Object.keys(payload).length > 0) {
    await updatePresente(id, payload)
  }

  // Proposta vive em outra tabela; atualiza só se já existir uma linha.
  if (body.proposta_pergunta !== undefined) {
    await supabaseAdmin()
      .from('propostas')
      .update({ pergunta: body.proposta_pergunta })
      .eq('presente_id', id)
  }

  return jsonOk()
})

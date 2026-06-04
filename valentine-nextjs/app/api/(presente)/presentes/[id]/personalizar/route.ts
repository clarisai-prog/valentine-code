import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import type { Database } from '@/lib/db-types'

const MarcoSchema = z.object({
  data_marco: z.string().min(1),
  titulo_evento: z.string().min(1).max(300),
  icone: z.string().max(10).optional(),
  ordem: z.number().int().optional(),
})

const ConquistaSchema = z.object({
  titulo_conquista: z.string().min(1).max(300),
  icone_url: z.string().max(200).nullable().optional(),
  is_personalizada: z.boolean().default(true),
})

const PersonalizarSchema = z.object({
  carta_texto: z.string().max(5000).nullable().optional(),
  carta_final_texto: z.string().max(5000).nullable().optional(),
  carta_final_assinatura: z.string().max(100).nullable().optional(),
  carta_assinatura: z.string().max(100).nullable().optional(),
  // "A história de vocês" — cidade/marco alimentam o Céu Estelar.
  como_conheceram: z.string().max(2000).nullable().optional(),
  cidade_encontro: z.string().max(200).nullable().optional(),
  marco_zero_data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'data inválida').nullable().optional(),
  linha_tempo: z.array(MarcoSchema).max(12).optional(),
  conquistas: z.array(ConquistaSchema).max(8).optional(),
})

export const PATCH = withApi('presentes:personalizar', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const body = PersonalizarSchema.parse(await req.json())
  const db = supabaseAdmin()

  // Atualizar presente (cartas + história)
  const {
    carta_texto, carta_final_texto, carta_final_assinatura, carta_assinatura,
    como_conheceram, cidade_encontro, marco_zero_data,
    linha_tempo, conquistas, ...rest
  } = body
  if (Object.keys(rest).length > 0) {

    void rest
  }

  const updatePayload: Partial<Database['public']['Tables']['presentes']['Update']> = {}
  if (carta_texto !== undefined) updatePayload.carta_texto = carta_texto
  if (carta_final_texto !== undefined) updatePayload.carta_final_texto = carta_final_texto
  if (carta_final_assinatura !== undefined) updatePayload.carta_final_assinatura = carta_final_assinatura
  if (carta_assinatura !== undefined) updatePayload.carta_assinatura = carta_assinatura
  if (como_conheceram !== undefined) updatePayload.como_conheceram = como_conheceram
  if (cidade_encontro !== undefined) updatePayload.cidade_encontro = cidade_encontro
  if (marco_zero_data !== undefined) updatePayload.marco_zero_data = marco_zero_data

  if (Object.keys(updatePayload).length > 0) {
    const { error: updErr } = await db.from('presentes').update(updatePayload).eq('id', id)
    if (updErr) throw errors.internal('Falha ao atualizar cartas')
  }

  // Substituir linha do tempo
  if (linha_tempo !== undefined) {
    await db.from('linha_tempo').delete().eq('presente_id', id)
    if (linha_tempo.length > 0) {
      const { error: ltErr } = await db.from('linha_tempo').insert(
        linha_tempo.map((m, i) => ({
          presente_id: id,
          data_marco: m.data_marco,
          titulo_evento: m.titulo_evento,
          icone: m.icone ?? '❤️',
          ordem: m.ordem ?? i,
        }))
      )
      if (ltErr) throw errors.internal('Falha ao salvar linha do tempo')
    }
  }

  // Substituir conquistas
  if (conquistas !== undefined) {
    await db.from('conquistas').delete().eq('presente_id', id)
    if (conquistas.length > 0) {
      const { error: cqErr } = await db.from('conquistas').insert(
        conquistas.map((c) => ({
          presente_id: id,
          titulo_conquista: c.titulo_conquista,
          icone_url: c.icone_url ?? '🏆',
          is_personalizada: c.is_personalizada ?? true,
        }))
      )
      if (cqErr) throw errors.internal('Falha ao salvar conquistas')
    }
  }

  return jsonOk()
})

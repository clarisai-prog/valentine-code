import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { PLANO_LIMITE_PLAYLIST } from '@/lib/presente/presenteConfig'
import type { Json } from '@/lib/db-types'

const MusicaManualSchema = z.object({
  titulo: z.string().min(1).max(200),
  artista: z.string().min(1).max(200),
  motivo: z.string().max(300).optional(),
})

const YoutubeFaixaSchema = z.object({
  youtube_id: z.string().min(1).max(20),
  titulo: z.string().min(1).max(200),
  artista: z.string().max(200).default(''),
  thumb_url: z.string().url().max(500).or(z.literal('')).default(''),
  mensagem: z.string().max(300).optional(),
})

const PlaylistConfigSchema = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('link_unico'), url_original: z.string().url() }),
  z.object({ tipo: z.literal('playlist_pronta'), url_original: z.string().url(), spotify_id: z.string().optional() }),
  z.object({
    tipo: z.literal('manual'),
    musicas_manuais: z.array(MusicaManualSchema).min(1).max(20),
  }),
  z.object({
    tipo: z.literal('youtube'),
    faixas: z.array(YoutubeFaixaSchema).min(1).max(20),
  }),
])

const Schema = z.object({
  presente_id: z.string().uuid(),
  config: PlaylistConfigSchema,
})

export const POST = withApi('wizard:playlist', async (req: NextRequest) => {
  const user = await requireUser()
  const { presente_id, config } = Schema.parse(await req.json())

  const presente = await getPresenteById(presente_id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const plano = presente.plano_tipo ?? 1
  if (config.tipo === 'manual') {
    const limite = plano === 1 ? 5 : 20
    if (config.musicas_manuais.length > limite) {
      throw errors.badRequest(`Plano ${plano === 1 ? 'Essencial' : 'atual'} permite até ${limite} músicas`)
    }
  }
  if (config.tipo === 'youtube') {
    const limite = PLANO_LIMITE_PLAYLIST[plano] ?? 10
    if (config.faixas.length > limite) {
      throw errors.badRequest(`Seu plano permite até ${limite} músicas na playlist`)
    }
  }

  const db = supabaseAdmin()
  await db.from('playlist_items').delete().eq('presente_id', presente_id)
  const { error } = await db.from('playlist_items').insert({
    presente_id,
    config: config as Json,
    ordem: 0,
  })

  if (error) throw errors.internal('Falha ao salvar playlist')

  return jsonOk()
})

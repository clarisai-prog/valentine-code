import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { gerarLinkHash, gerarCodigoProtecao } from '@/lib/repositories/presenteRepository'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Params { id: string }

export const GET = withApi<Params>('admin.projetos.detail', async (_req, { params, log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { data: presente, error } = await db
    .from('presentes')
    .select('id, usuario_id, nome_destinatario, nome_criador, nasc_criador, signo_criador, nasc_destinatario, signo_destinatario, marco_zero_data, data_especial, data_especial_tipo, data_especial_motivo, tipo_presente, titulo_presente, frase_especial, config_universo, metadados_casal, textos_abertos, carta_texto, carta_assinatura, modulos_ativos, flip_cards_gerados, mapa_estrelas_url, addon_jogo, progresso_jogo, primeiro_acesso_em, plano_tipo, status_ativo, expira_em, created_at, updated_at, schema_version, momento_tipo, momento_subtipo, momento_outro_texto, data_entrega, apelido_destinatario, cidade_encontro, como_conheceram, carta_final_texto, carta_final_assinatura, addon_ceu_estelar, addon_momento_final, momento_final_pergunta, momento_final_label_sim, momento_final_label_nao, status_pagamento')
    .eq('id', params.id)
    .single()
  if (error || !presente) throw errors.notFound('Presente não encontrado')

  const [fotosRes, playlistRes, linhaTempoRes, conquistasRes, propostasRes] = await Promise.all([
    db.from('fotos').select('*').eq('presente_id', params.id).order('ordem'),
    db.from('playlist_items').select('*').eq('presente_id', params.id).order('ordem'),
    db.from('linha_tempo').select('*').eq('presente_id', params.id).order('ordem'),
    db.from('conquistas').select('*').eq('presente_id', params.id),
    db.from('propostas').select('*').eq('presente_id', params.id).maybeSingle(),
  ])

  let owner = null
  if (presente.usuario_id) {
    const { data } = await db.from('profiles').select('id, email, full_name').eq('id', presente.usuario_id).single()
    owner = data
  }

  log.info('admin.projetos.detail', { presenteId: params.id })
  return jsonOk({
    presente,
    owner,
    fotos: fotosRes.data ?? [],
    playlist_items: playlistRes.data ?? [],
    linha_tempo: linhaTempoRes.data ?? [],
    conquistas: conquistasRes.data ?? [],
    proposta: propostasRes.data ?? null,
    analytics: [], // legado descartado
  })
})

const patchSchema = z.object({
  status_ativo: z.boolean().optional(),
}).strict()

export const PATCH = withApi<Params>('admin.projetos.update', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const body = await req.json()
  const payload = patchSchema.parse(body)

  const db = supabaseAdmin()

  // Ao ativar, garante link_hash + codigo_protecao. Cobre registros legados
  // criados antes de o link nascer na criação — sem isto, "Publicar" ativaria
  // sem gerar link (continuaria "sem link"). Só preenche o que estiver nulo.
  const extra: { link_hash?: string; codigo_protecao?: string } = {}
  if (payload.status_ativo === true) {
    const { data: atual } = await db
      .from('presentes')
      .select('link_hash, codigo_protecao')
      .eq('id', params.id)
      .single()
    if (!atual?.link_hash) extra.link_hash = gerarLinkHash()
    if (!atual?.codigo_protecao) extra.codigo_protecao = gerarCodigoProtecao()
  }

  const { data, error } = await db
    .from('presentes')
    .update({ ...payload, ...extra, updated_at: new Date().toISOString() })
    .eq('id', params.id)
    .select('id, link_hash, status_ativo')
    .single()
  if (error) throw error

  // Registra a ação para auditoria
  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'update_presente',
    target_table: 'presentes',
    target_id: params.id,
    details: payload,
  })

  log.info('admin.projetos.update', { presenteId: params.id, payload })
  return jsonOk({ data })
})

export const DELETE = withApi<Params>('admin.projetos.delete', async (_req, { params, log }) => {
  const admin = await requireAdmin()
  const db = supabaseAdmin()

  const { error } = await db.from('presentes').delete().eq('id', params.id)
  if (error) throw error

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'delete_presente',
    target_table: 'presentes',
    target_id: params.id,
    details: null,
  })

  log.info('admin.projetos.delete', { presenteId: params.id })
  return jsonOk({ deleted: true })
})

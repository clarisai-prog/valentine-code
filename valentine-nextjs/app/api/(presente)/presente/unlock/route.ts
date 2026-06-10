import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'
import { sendE2DestinatarioAbriu } from '@/lib/email/email'
import { buildRecursosPayload } from '@/lib/presente/planosService'

const Schema = z.object({
  link_hash: z.string().min(1).max(20),
  codigo: z.string().min(1).max(20),
})

interface PresenteUnlock {
  id: string
  nome_destinatario: string
  nome_criador: string
  status_ativo: boolean
  expira_em: string | null
  primeiro_acesso_em: string | null
  textos_abertos: Record<string, unknown>
  metadados_casal: Record<string, unknown>
  como_conheceram: string | null
  cidade_encontro: string | null
  addon_momento_final: boolean | null
  momento_final_pergunta: string | null
  momento_final_label_sim: string | null
  momento_final_label_nao: string | null
  addon_ceu_estelar: boolean | null
  signo_criador: string | null
  modulos_ativos: Record<string, unknown>
  destino_resultado: Record<string, unknown> | null
  carta_texto: string | null
  carta_abertura_texto: string | null
  carta_abertura_assinatura: string | null
  carta_final_texto: string | null
  carta_final_assinatura: string | null
  plano_tipo: number
  data_entrega: string | null
  marco_zero_data: string | null
  signo_destinatario: string | null
  mapa_estrelas_url: string | null
  progresso_jogo: number
  addon_jogo: boolean | null
  config_universo: Record<string, unknown> | null
  created_at: string | null
}

export const POST = withApi('presente:unlock', async (req: NextRequest, { ip }) => {
  const body = Schema.parse(await req.json())

  // Máx 3 tentativas por IP + hash em 5 minutos
  await enforceRateLimitDistributed(`unlock:${ip}:${body.link_hash}`, 3, 5 * 60 * 1000)

  const db = supabaseAdmin()

  const { data: rawPresente } = await db
    .from('presentes')
    .select(`
      id,
      nome_destinatario,
      nome_criador,
      status_ativo,
      expira_em,
      primeiro_acesso_em,
      textos_abertos,
      metadados_casal,
      como_conheceram,
      cidade_encontro,
      addon_momento_final,
      momento_final_pergunta,
      momento_final_label_sim,
      momento_final_label_nao,
      addon_ceu_estelar,
      signo_criador,
      modulos_ativos,
      destino_resultado,
      carta_texto,
      carta_abertura_texto,
      carta_abertura_assinatura,
      carta_final_texto,
      carta_final_assinatura,
      plano_tipo,
      data_entrega,
      marco_zero_data,
      signo_destinatario,
      mapa_estrelas_url,
      progresso_jogo,
      addon_jogo,
      config_universo,
      created_at
    `)
    .eq('link_hash', body.link_hash)
    .maybeSingle()

  const presente = (rawPresente ?? null) as unknown as PresenteUnlock | null

  if (!presente) throw errors.notFound('link_invalido')
  if (!presente.status_ativo) throw errors.forbidden('link_expirado')
  if (presente.expira_em && new Date(presente.expira_em) < new Date()) {
    throw errors.forbidden('link_expirado')
  }

  // Buscar campos sensíveis separadamente para validação interna
  const { data: presenteAuth } = await db
    .from('presentes')
    .select('codigo_protecao, usuario_id')
    .eq('id', presente.id)
    .single()

  if (!presenteAuth?.codigo_protecao || presenteAuth.codigo_protecao.toUpperCase() !== body.codigo.toUpperCase()) {
    throw errors.forbidden('codigo_incorreto')
  }

  // Registrar primeiro acesso
  const isPrimeiroAcesso = !presente.primeiro_acesso_em
  if (isPrimeiroAcesso) {
    await db
      .from('presentes')
      .update({ primeiro_acesso_em: new Date().toISOString() })
      .eq('id', presente.id)

    // Notifica criador
    try {
      const { data: profile } = await db
        .from('profiles')
        .select('email')
        .eq('id', presenteAuth.usuario_id)
        .single()

      if (profile?.email) {
        await sendE2DestinatarioAbriu({
          criadorEmail: profile.email,
          nomeDestinatario: presente.nome_destinatario,
          presenteId: presente.id,
        })
      }
    } catch { /* email failure não bloqueia acesso */ }
  }

  // Carregar dados completos da experiência
  const [fotosRes, playlistRes, linhaTempoRes, conquistasRes, propostasRes, respostasRes] = await Promise.all([
    db.from('fotos').select('*').eq('presente_id', presente.id).order('ordem'),
    db.from('playlist_items').select('*').eq('presente_id', presente.id).order('ordem'),
    db.from('linha_tempo').select('*').eq('presente_id', presente.id).order('ordem'),
    db.from('conquistas').select('*').eq('presente_id', presente.id),
    db.from('propostas').select('*').eq('presente_id', presente.id).maybeSingle(),
    db.from('respostas_pergunta').select('resposta').eq('presente_id', presente.id).maybeSingle(),
  ])

  const safePresente = {
    id: presente.id,
    nome_destinatario: presente.nome_destinatario,
    nome_criador: presente.nome_criador,
    status_ativo: presente.status_ativo,
    primeiro_acesso_em: presente.primeiro_acesso_em,
    textos_abertos: presente.textos_abertos,
    metadados_casal: presente.metadados_casal,
    como_conheceram: presente.como_conheceram,
    cidade_encontro: presente.cidade_encontro,
    addon_momento_final: presente.addon_momento_final,
    momento_final_pergunta: presente.momento_final_pergunta,
    momento_final_label_sim: presente.momento_final_label_sim,
    momento_final_label_nao: presente.momento_final_label_nao,
    addon_ceu_estelar: presente.addon_ceu_estelar,
    signo_criador: presente.signo_criador,
    modulos_ativos: presente.modulos_ativos,
    destino_resultado: presente.destino_resultado,
    carta_texto: presente.carta_texto,
    carta_abertura_texto: presente.carta_abertura_texto,
    carta_abertura_assinatura: presente.carta_abertura_assinatura,
    carta_final_texto: presente.carta_final_texto,
    carta_final_assinatura: presente.carta_final_assinatura,
    plano_tipo: presente.plano_tipo,
    data_entrega: presente.data_entrega,
    marco_zero_data: presente.marco_zero_data,
    signo_destinatario: presente.signo_destinatario,
    mapa_estrelas_url: presente.mapa_estrelas_url,
    progresso_jogo: presente.progresso_jogo,
    addon_jogo: presente.addon_jogo,
    config_universo: presente.config_universo,
    link_hash: body.link_hash,
    created_at: presente.created_at,
  }

  const recursos = await buildRecursosPayload({
    id: presente.id,
    plano_tipo: presente.plano_tipo,
    addon_jogo: presente.addon_jogo,
    addon_ceu_estelar: presente.addon_ceu_estelar,
    addon_momento_final: presente.addon_momento_final,
  })

  return jsonOk({
    presente: safePresente,
    fotos: fotosRes.data ?? [],
    playlist: playlistRes.data?.[0] ?? null,
    linha_tempo: linhaTempoRes.data ?? [],
    conquistas: conquistasRes.data ?? [],
    proposta: propostasRes.data ?? null,
    respostas_pergunta: respostasRes.data ?? null,
    recursos,
  })
})

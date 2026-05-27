import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/infra/rateLimitRedis'
import { sendE2DestinatarioAbriu } from '@/lib/infra/email'

const Schema = z.object({
  link_hash: z.string().min(1).max(20),
  codigo: z.string().min(1).max(20),
})

export const POST = withApi('presente:unlock', async (req: NextRequest, { ip }) => {
  const body = Schema.parse(await req.json())

  // Máx 3 tentativas por IP + hash em 5 minutos
  await enforceRateLimitDistributed(`unlock:${ip}:${body.link_hash}`, 3, 5 * 60 * 1000)

  const db = supabaseAdmin()

  const { data: presente } = await db
    .from('presentes')
    .select('*')
    .eq('link_hash', body.link_hash)
    .maybeSingle()

  if (!presente) throw errors.notFound('link_invalido')
  if (!presente.status_ativo) throw errors.forbidden('link_expirado')
  if (presente.expira_em && new Date(presente.expira_em) < new Date()) {
    throw errors.forbidden('link_expirado')
  }

  if (!presente.codigo_protecao || presente.codigo_protecao.toUpperCase() !== body.codigo.toUpperCase()) {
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
        .eq('id', presente.usuario_id)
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

  return jsonOk({
    presente,
    fotos: fotosRes.data ?? [],
    playlist: playlistRes.data?.[0] ?? null,
    linha_tempo: linhaTempoRes.data ?? [],
    conquistas: conquistasRes.data ?? [],
    proposta: propostasRes.data ?? null,
    respostas_pergunta: respostasRes.data ?? null,
  })
})

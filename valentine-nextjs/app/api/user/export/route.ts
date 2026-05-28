import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseServer } from '@/lib/supabase/server'

export const runtime = 'nodejs'

export const GET = withApi('user.export', async (_req, { log }) => {
  const user = await requireUser()
  const db = await supabaseServer()

  // Busca presentes do usuário primeiro (para sub-selects)
  const { data: presenteRows } = await db
    .from('presentes')
    .select('id')
    .eq('usuario_id', user.id)

  const presenteIds = presenteRows?.map((p) => p.id) ?? []

  // Coleta todos os dados do usuário em paralelo — schema novo
  const [
    profile,
    presentes,
    subscriptions,
    uploads,
    fotos,
    playlistItems,
    linhaTempo,
    conquistas,
    propostas,
    respostas,
    mensagens,
    pagamentos,
  ] = await Promise.all([
    db.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    db.from('presentes').select('*').eq('usuario_id', user.id),
    db.from('subscriptions').select('*').eq('user_id', user.id),
    db.from('uploads').select('id, bucket, path, mime_type, size, created_at').eq('owner_id', user.id),
    db.from('fotos').select('*').in('presente_id', presenteIds),
    db.from('playlist_items').select('*').in('presente_id', presenteIds),
    db.from('linha_tempo').select('*').in('presente_id', presenteIds),
    db.from('conquistas').select('*').in('presente_id', presenteIds),
    db.from('propostas').select('*').in('presente_id', presenteIds),
    db.from('respostas_pergunta').select('*').in('presente_id', presenteIds),
    db.from('mensagens_finais').select('*').in('presente_id', presenteIds),
    db.from('pagamentos_presentes').select('*').in('presente_id', presenteIds),
  ])

  const payload = {
    exportedAt: new Date().toISOString(),
    exportVersion: '2.0',
    notice: 'Exportação gerada em conformidade com o Art. 20 da LGPD (Lei 13.709/2018)',
    profile: profile.data,
    presentes: presentes.data ?? [],
    subscriptions: (subscriptions.data ?? []).map((s) => ({
      ...s,
      pagbank_charge_id: undefined,
    })),
    uploads: uploads.data ?? [],
    fotos: fotos.data ?? [],
    playlist_items: playlistItems.data ?? [],
    linha_tempo: linhaTempo.data ?? [],
    conquistas: conquistas.data ?? [],
    propostas: propostas.data ?? [],
    respostas_pergunta: respostas.data ?? [],
    mensagens_finais: mensagens.data ?? [],
    pagamentos_presentes: (pagamentos.data ?? []).map((p) => ({
      ...p,
      gateway_raw: undefined,
    })),
  }

  log.info('data_export_ok', { userId: user.id })

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="espacoamori-data-export-${Date.now()}.json"`,
    },
  })
})

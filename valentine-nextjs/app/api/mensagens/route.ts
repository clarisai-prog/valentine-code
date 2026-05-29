import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE5MensagemRecebida } from '@/lib/email/email'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'

const Schema = z.object({
  presente_id: z.string().uuid(),
  texto: z.string().min(1).max(500),
})

export const POST = withApi('mensagens:create', async (req: NextRequest, ctx) => {
  // 5 mensagens por IP por hora, 3 por presente por hora
  await Promise.all([
    enforceRateLimitDistributed(`mensagens:ip:${ctx.ip}`, 5, 60 * 60 * 1000),
  ])

  const { presente_id, texto } = Schema.parse(await req.json())

  await enforceRateLimitDistributed(`mensagens:presente:${presente_id}`, 3, 60 * 60 * 1000)

  const db = supabaseAdmin()

  const { data: presente } = await db
    .from('presentes')
    .select('usuario_id, nome_criador, nome_destinatario, status_ativo')
    .eq('id', presente_id)
    .maybeSingle()

  if (!presente || !presente.status_ativo) throw errors.notFound('Presente não encontrado')

  const { error } = await db.from('mensagens_finais').insert({
    presente_id,
    texto,
    enviada_em: new Date().toISOString(),
  })

  if (error) throw errors.internal('Falha ao salvar mensagem')

  // Notificar criador
  try {
    const { data: profile } = await db
      .from('profiles')
      .select('email')
      .eq('id', presente.usuario_id)
      .single()

    if (profile?.email) {
      await sendE5MensagemRecebida({
        criadorEmail: profile.email,
        nomeDestinatario: presente.nome_destinatario,
        texto,
      })
    }
  } catch { /* email failure não bloqueia */ }

  return jsonOk()
})

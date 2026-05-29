import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE8LinkDestinatario } from '@/lib/email/email'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

// ⚠️ ROTA ÓRFÃ — nenhum componente frontend consome este endpoint atualmente.
// Funcionalidade de envio de link por e-mail ao destinatário. Pode ser reativada via UI futura.

const Schema = z.object({
  email: z.string().email(),
  link_hash: z.string().min(1).max(20),
})

export const PATCH = withApi('presente:email-destinatario', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  enforceRateLimit(`email-dest:user:${user.id}`, 10, 60 * 60 * 1000)

  const { email, link_hash } = Schema.parse(await req.json())

  const db = supabaseAdmin()
  const { data: presente } = await db
    .from('presentes')
    .select('id, usuario_id, nome_destinatario, codigo_protecao, status_ativo, link_hash')
    .eq('id', id)
    .maybeSingle()

  if (!presente || !presente.status_ativo) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.link_hash !== link_hash) throw errors.forbidden()

  await db.from('presentes').update({ email_destinatario: email }).eq('id', id)

  // Envia link + código por e-mail para o destinatário
  try {
    await sendE8LinkDestinatario({
      destinatarioEmail: email,
      linkHash: link_hash,
      codigoProtecao: presente.codigo_protecao ?? '',
    })
  } catch { /* email failure não bloqueia */ }

  return jsonOk()
})

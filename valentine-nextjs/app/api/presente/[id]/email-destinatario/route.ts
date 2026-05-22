import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE8LinkDestinatario } from '@/lib/email'
import { errors } from '@/lib/errors'

const Schema = z.object({
  email: z.string().email(),
  link_hash: z.string().min(1).max(20),
})

export const PATCH = withApi('presente:email-destinatario', async (req: NextRequest, ctx) => {
  const { id } = ctx.params as { id: string }
  const { email, link_hash } = Schema.parse(await req.json())

  const db = supabaseAdmin()
  const { data: presente } = await db
    .from('presentes')
    .select('id, nome_destinatario, codigo_protecao, status_ativo')
    .eq('id', id)
    .maybeSingle()

  if (!presente || !presente.status_ativo) throw errors.notFound('Presente não encontrado')

  await db.from('presentes').update({ email_destinatario: email }).eq('id', id)

  // Envia link + código por e-mail para o destinatário
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://espacoamori.com.br'
    await sendE8LinkDestinatario({
      destinatarioEmail: email,
      linkHash: link_hash,
      codigoProtecao: presente.codigo_protecao ?? '',
    })
  } catch { /* email failure não bloqueia */ }

  return jsonOk()
})

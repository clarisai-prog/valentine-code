import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getPresenteByHash } from '@/lib/repositories/presenteRepository'
import { AcceptanceSchema } from '@/lib/validations'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { requireUser } from '@/lib/auth/auth'

export const runtime = 'nodejs'

export const POST = withApi('acceptance.record', async (req, { ip }) => {
  enforceRateLimit(`acceptance:ip:${ip}`, 10, 60 * 60 * 1000)

  const data = AcceptanceSchema.parse(await readJson(req))
  enforceRateLimit(`acceptance:slug:${data.slug}`, 5, 60 * 60 * 1000)

  const presente = await getPresenteByHash(data.slug)
  if (!presente) throw errors.notFound('Presente não encontrado')

  const db = supabaseAdmin()

  // Buscar proposta existente para preservar pergunta/labels (v2 já cria proposta no webhook)
  const { data: existing } = await db
    .from('propostas')
    .select('pergunta, label_sim, label_nao')
    .eq('presente_id', presente.id)
    .maybeSingle()

  // Upsert em propostas (unique em presente_id) — idempotente
  const inserted = await db
    .from('propostas')
    .upsert(
      {
        presente_id: presente.id,
        pergunta: existing?.pergunta ?? 'Quer ser meu(minha) namorado(a)?',
        label_sim: existing?.label_sim ?? 'Sim',
        label_nao: existing?.label_nao ?? 'Não',
        resposta: data.answer === 'yes' ? 'sim' : 'nao',
        foi_respondida: true,
        respondida_em: new Date().toISOString(),
      },
      { onConflict: 'presente_id' }
    )
    .select('*')
    .maybeSingle()

  if (inserted.error) throw inserted.error

  return jsonOk({ acceptance: inserted.data }, { status: 201 })
})

export const GET = withApi('acceptance.read', async (req) => {
  const user = await requireUser()
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('slug é obrigatório')

  const presente = await getPresenteByHash(slug)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const result = await supabaseAdmin()
    .from('propostas')
    .select('*')
    .eq('presente_id', presente.id)
    .maybeSingle()

  if (result.error) throw result.error

  // Compatibilidade: mapear proposta para formato antigo de acceptance
  const proposta = result.data
  const mapped = proposta
    ? {
        id: proposta.id,
        project_id: proposta.presente_id,
        answer: proposta.resposta === 'sim' ? 'yes' : 'no',
        message: null, // novo schema não guarda mensagem do destinatário aqui
        answered_at: proposta.respondida_em,
        created_at: proposta.created_at,
      }
    : null

  return jsonOk({ acceptance: mapped })
})

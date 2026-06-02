import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser, isAdmin } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { aprovarPreview } from '@/lib/presente/aprovacao'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Params {
  id: string
}

// Aprova o preview dos dados de um presente (etapa de inspeção).
// Autorização: DONO do presente OU admin (suporte destravando).
// F3: só grava preview_aprovado_em; o gate de publicação entra na F4.
export const POST = withApi<Params>('presentes:aprovar-preview', async (_req, { params, log }) => {
  const user = await requireUser()

  const presente = await getPresenteById(params.id)
  if (!presente) throw errors.notFound('Presente não encontrado')

  const isOwner = presente.usuario_id === user.id
  const admin = isOwner ? false : await isAdmin(user.id)
  if (!isOwner && !admin) throw errors.forbidden()

  const result = await aprovarPreview(presente)

  // Auditoria quando um admin (não o dono) destrava — trilha p/ suporte.
  if (admin && !result.jaEstavaAprovado) {
    await supabaseAdmin().from('admin_action_logs').insert({
      admin_id: user.id,
      action: 'aprovar_preview',
      target_table: 'presentes',
      target_id: params.id,
      details: { preview_aprovado_em: result.previewAprovadoEm },
    })
  }

  log.info('presentes.aprovar-preview', {
    presenteId: params.id,
    porAdmin: admin,
    jaEstavaAprovado: result.jaEstavaAprovado,
    ativadoAgora: result.ativadoAgora,
  })
  return jsonOk(result as unknown as Record<string, unknown>)
})

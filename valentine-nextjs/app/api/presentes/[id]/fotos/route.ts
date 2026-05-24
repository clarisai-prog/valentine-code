import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { getPresenteById } from '@/lib/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

// Upload de fotos é feito client-side via useUploadFoto (supabase/storage Issue #86).
// Esta rota mantém apenas GET (listar) e DELETE (remover).
// Para upload use: POST /api/presentes/[id]/fotos/registrar

export const GET = withApi('presentes:fotos:list', async (_req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const { data: fotos } = await supabaseAdmin()
    .from('fotos')
    .select('*')
    .eq('presente_id', id)
    .order('ordem')

  return jsonOk({ fotos: fotos ?? [] })
})

export const DELETE = withApi('presentes:fotos:delete', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const url = new URL(req.url)
  const fotoId = url.searchParams.get('fotoId')
  if (!fotoId) throw errors.badRequest('fotoId obrigatório')

  await supabaseAdmin().from('fotos').delete().eq('id', fotoId).eq('presente_id', id)

  return jsonOk()
})

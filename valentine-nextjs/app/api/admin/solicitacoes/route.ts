import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const querySchema = z.object({
  status: z.enum(['pendente', 'aprovado', 'rejeitado']).optional(),
})

export const GET = withApi('admin.solicitacoes.list', async (req, { log }) => {
  const admin = await requireAdmin()
  enforceRateLimit(`admin-solicitacoes-${admin.id}`, 60, 60_000)

  const { searchParams } = new URL(req.url)
  const { status } = querySchema.parse({
    status: searchParams.get('status') ?? undefined,
  })

  const db = supabaseAdmin()

  let query = db
    .from('solicitacoes_usuario')
    .select('id, pagamento_id, usuario_id, tipo, motivo, status, created_at, resolved_at, resolved_by')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data, error } = await query

  if (error) {
    // Se a tabela não existir, retorna array vazio sem quebrar
    if (error.code === '42P01') {
      log.warn('admin.solicitacoes.table_missing')
      return NextResponse.json({ data: [] })
    }
    throw error
  }

  const usuarioIds = [...new Set((data ?? []).map((s) => s.usuario_id))]
  const usersRes = usuarioIds.length > 0
    ? await db.from('profiles').select('id, email').in('id', usuarioIds)
    : { data: [] }

  const emailMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))

  const enriched = (data ?? []).map((s) => ({
    ...s,
    usuario_email: emailMap.get(s.usuario_id) ?? null,
  }))

  return NextResponse.json({ data: enriched })
})

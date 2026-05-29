import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { updateProfileMetadata } from '@/lib/admin/metadata'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

/**
 * ⚠️ IMPERSONATE — ESTADO ATUAL (Opção A) E COMO COMPLETAR (Opção B)
 * ─────────────────────────────────────────────────────────────────────────────
 * HOJE (Opção A, em produção):
 *   1. Este endpoint gera um `token` aleatório, grava em metadata DO ADMIN
 *      (impersonate_token / impersonate_user_id / impersonate_expires_at, TTL 5min)
 *      e registra no audit trail.
 *   2. A UI redireciona para `/dashboard?impersonate_token=<token>`.
 *   3. `GET /api/admin/impersonate/consume` valida o token e RETORNA o usuário-alvo
 *      — mas NÃO troca a sessão. Ou seja, o admin continua logado como ele mesmo;
 *      ainda não "navega como" o usuário. Serve como base/auditoria.
 *
 * PARA NAVEGAR DE FATO COMO O USUÁRIO (Opção B — follow-up):
 *   Abordagem recomendada (cookie de impersonação + render server-side):
 *     a. Ao consumir o token (passo 3), setar um cookie httpOnly ASSINADO
 *        `ori_impersonate=<userId>` com TTL curto (ex.: 30min). NÃO derrubar a
 *        sessão real do admin (mantém reversível e seguro).
 *     b. Na camada de dados (getCurrentUser / loaders do /dashboard), verificar:
 *        se a sessão real tem role=admin E existe cookie de impersonação válido,
 *        usar o `userId` impersonado (via service role) para montar a visão.
 *     c. Exibir um banner fixo "Você está vendo como <email> — Sair", cujo botão
 *        limpa o cookie e registra `user_impersonate_exit` no audit.
 *     d. Bloquear (ou logar separadamente) ações de escrita enquanto impersonando.
 *   Alternativa mais simples porém pior: `auth.admin.generateLink({ type:'magiclink' })`
 *   e consumir no browser — porém isso DESLOGA o admin da própria conta e não tem
 *   trilha de "voltar", então NÃO é a preferida.
 *
 * Segurança em ambas: só role=admin pode iniciar; TTL curto; auditar enter/exit;
 * cookie assinado + httpOnly; nunca impersonar a si mesmo (já validado abaixo).
 */
export const POST = withApi('admin.users.impersonate', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  if (admin.id === id) {
    throw errors.badRequest('Não pode impersonar a si mesmo')
  }

  enforceRateLimit(`admin-impersonate-${admin.id}`, 5, 60_000)

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('email').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  await updateProfileMetadata(admin.id, {
    impersonate_token: token,
    impersonate_user_id: id,
    impersonate_expires_at: expiresAt,
  })

  await logAdminAction(admin.id, 'user_impersonate', 'profiles', id, { expiresAt })
  log.info('admin.users.impersonate', { userId: id, adminId: admin.id })

  return NextResponse.json({
    success: true,
    token,
    userId: id,
    email: profile.email,
    expiresAt,
    message: 'Token gerado. Redirecione para /dashboard?impersonate_token=xxx para acessar como este usuário.',
  })
})

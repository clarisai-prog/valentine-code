import 'server-only'
import { supabaseAdmin } from '@/lib/supabase/admin'

export interface AuthMeta {
  /** Último login real (auth.users.last_sign_in_at). null = nunca logou. */
  lastSignInAt: string | null
  /** Email confirmado (auth.users.email_confirmed_at). null = pendente. */
  emailConfirmedAt: string | null
}

/**
 * Busca metadados de autenticação (último login, confirmação de email) para um
 * conjunto de usuários, direto da tabela `auth.users` via service role.
 *
 * Implementação: `auth.admin` não expõe busca em lote por IDs, então fazemos
 * `getUserById` em paralelo. O custo escala com o TAMANHO DA PÁGINA (≤100),
 * não com o total de usuários — o que mantém a latência estável conforme a
 * base cresce. Falhas individuais são absorvidas (retornam null) para não
 * derrubar o render da lista inteira.
 */
export async function getAuthMeta(userIds: string[]): Promise<Map<string, AuthMeta>> {
  const map = new Map<string, AuthMeta>()
  if (userIds.length === 0) return map

  const db = supabaseAdmin()

  const results = await Promise.all(
    userIds.map(async (id): Promise<readonly [string, AuthMeta]> => {
      try {
        const { data, error } = await db.auth.admin.getUserById(id)
        if (error || !data?.user) {
          return [id, { lastSignInAt: null, emailConfirmedAt: null }] as const
        }
        return [
          id,
          {
            lastSignInAt: data.user.last_sign_in_at ?? null,
            emailConfirmedAt: data.user.email_confirmed_at ?? null,
          },
        ] as const
      } catch {
        return [id, { lastSignInAt: null, emailConfirmedAt: null }] as const
      }
    })
  )

  for (const [id, meta] of results) map.set(id, meta)
  return map
}

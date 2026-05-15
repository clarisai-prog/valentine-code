import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { env } from '../env'
import type { Database } from '../db-types'

// Cliente Supabase respeitando cookies httpOnly. Usado em:
//   - route handlers (POST/PATCH/DELETE) — pode setar/expirar cookies
//   - Server Components (read-only) — falha silenciosamente em setAll, OK
//
// A refresh de token é mais robusta quando aplicada também via middleware (ver /middleware.ts).
export async function supabaseServer() {
  const store = await cookies()
  return createServerClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // Server Components não podem mutar cookies — refresh acontece via middleware.
        }
      },
    },
  })
}

import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { env } from '../env'
import type { Database } from '../db-types'

// Cliente com service_role. Bypassa RLS — usar APENAS para:
//   1. Inserts/queries onde RLS é validada manualmente (ex: dashboard agregado)
//   2. Operações com auth.uid() = null (visitante anônimo registrando evento)
//   3. Operações administrativas que precisam atravessar tabelas distintas
//
// NUNCA expor para o browser, NUNCA logar a chave.

let cached: ReturnType<typeof createClient<Database>> | null = null

export function supabaseAdmin() {
  if (cached) return cached
  cached = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: { 'x-application-name': 'espacoamori-server-admin' },
    },
    db: { schema: 'public' },
  })
  return cached
}

import 'server-only'
import type { User } from '@supabase/supabase-js'
import { supabaseServer } from './supabase/server'
import { errors } from './errors'

// getCurrentUser usa `auth.getUser()` que VALIDA o JWT contra o Supabase Auth Server.
// Nunca use `getSession()` server-side — ele lê do cookie sem validar a assinatura,
// permitindo forja de identidade caso o atacante conheça o formato do JWT.
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await supabaseServer()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  return data.user
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser()
  if (!user) throw errors.unauthenticated()
  return user
}

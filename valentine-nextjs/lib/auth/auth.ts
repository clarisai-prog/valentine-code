import 'server-only'
import type { User } from '@supabase/supabase-js'
import { supabaseServer } from '../supabase/server'
import { supabaseAdmin } from '../supabase/admin'
import { errors } from '../errors'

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

// Exige autenticação E role='admin'. Usa service_role para a leitura de perfil
// evitando depender de RLS policy para uma operação de segurança crítica.
export async function requireAdmin(): Promise<User> {
  const user = await requireUser()
  const db = supabaseAdmin()
  const { data: profile } = await db
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (!profile || profile.role !== 'admin') {
    throw errors.forbidden('Acesso restrito a administradores')
  }
  return user
}

// Versão booleana (não lança) para fluxos "dono OU admin", onde a falta de
// admin não é necessariamente um erro. Usa service_role como o requireAdmin.
export async function isAdmin(userId: string): Promise<boolean> {
  const { data: profile } = await supabaseAdmin()
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()
  return profile?.role === 'admin'
}

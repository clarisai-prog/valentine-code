import { supabaseAdmin } from '../supabase/admin'
import type { Database } from '../db-types'

export type Profile = Database['public']['Tables']['profiles']['Row']

export async function ensureUserProfile(userId: string, email: string): Promise<Profile> {
  const result = await supabaseAdmin()
    .from('profiles')
    .upsert({ id: userId, email }, { onConflict: 'id' })
    .select('*')
    .single()
  if (result.error) throw result.error
  return result.data as Profile
}

export async function getProfileById(userId: string): Promise<Profile | null> {
  const result = await supabaseAdmin()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (result.error) return null
  return (result.data as Profile | null) ?? null
}

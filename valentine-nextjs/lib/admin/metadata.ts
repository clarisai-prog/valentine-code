import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

/**
 * Atualiza metadata de um profile com optimistic locking via updated_at.
 * Evita race condition quando dois admins editam o mesmo usuário simultaneamente.
 */
export async function updateProfileMetadata(
  userId: string,
  patch: Record<string, unknown>
): Promise<void> {
  const db = supabaseAdmin()

  // Buscar metadata + updated_at atual
  const { data: profile, error: fetchError } = await db
    .from('profiles')
    .select('metadata, updated_at')
    .eq('id', userId)
    .single()

  if (fetchError || !profile) throw errors.notFound('Usuário não encontrado')

  const currentMetadata = (profile.metadata as Record<string, unknown> | null) ?? {}
  const newMetadata = { ...currentMetadata, ...patch }

  // Atualizar apenas se updated_at não mudou desde a leitura
  const { error: updateError } = await db
    .from('profiles')
    .update({ metadata: newMetadata as import('@/lib/db-types').Json })
    .eq('id', userId)
    .eq('updated_at', profile.updated_at ?? '')

  if (updateError) throw updateError
}

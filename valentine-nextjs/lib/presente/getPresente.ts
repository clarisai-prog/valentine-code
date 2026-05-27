import { unstable_cache } from 'next/cache'
import { supabaseAdmin } from '../supabase/admin'
import { cacheTags } from '../cacheTags'
import type { Database } from '../db-types'

export type PresenteDoc = Database['public']['Tables']['presentes']['Row'] & {
  fotos: Database['public']['Tables']['fotos']['Row'][]
  playlist_items: Database['public']['Tables']['playlist_items']['Row'][]
  linha_tempo: Database['public']['Tables']['linha_tempo']['Row'][]
  conquistas: Database['public']['Tables']['conquistas']['Row'][]
  propostas: Database['public']['Tables']['propostas']['Row'] | null
  respostas_pergunta: Database['public']['Tables']['respostas_pergunta']['Row'] | null
  mensagens_finais: Database['public']['Tables']['mensagens_finais']['Row'] | null
}

async function fetchPresenteByHash(hash: string): Promise<PresenteDoc | null> {
  const result = await supabaseAdmin()
    .from('presentes')
    .select(
      '*, fotos(*), playlist_items(*), linha_tempo(*), conquistas(*), propostas(*), respostas_pergunta(*), mensagens_finais(*)'
    )
    .eq('link_hash', hash)
    .maybeSingle()

  if (result.error) {
    throw result.error
  }
  return (result.data as PresenteDoc | null) ?? null
}

// Cache por link_hash com tag dinâmica. `revalidateTag(cacheTags.presente(hash))`
// dispara invalidação somente desse presente, sem efeito global.
export function getPresente(hash: string): Promise<PresenteDoc | null> {
  return unstable_cache(() => fetchPresenteByHash(hash), ['presente', hash], {
    revalidate: 300,
    tags: [cacheTags.presente(hash)],
  })()
}

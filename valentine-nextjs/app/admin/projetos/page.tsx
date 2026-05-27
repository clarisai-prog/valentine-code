import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}

const universoEmoji: Record<string, string> = {
  romantico: '🌹', luxo: '💜', vintage: '📜', cosmos: '🌑', natureza: '🌿',
  gamer: '🎮', pet: '🐾', futebol: '⚽', anime: '🎌', musica: '🎵',
}

export default async function AdminProjetos({ searchParams }: SearchProps) {
  const { q = '', status = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  let query = db
    .from('presentes')
    .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at, usuario_id', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  const safeQ = q.replace(/[(),%*\\]/g, '').trim().slice(0, 100)
  if (safeQ) query = query.or(`nome_criador.ilike.%${safeQ}%,nome_destinatario.ilike.%${safeQ}%,link_hash.ilike.%${safeQ}%`)
  if (status) {
    const active = status === 'published' || status === 'true'
    query = query.eq('status_ativo', active)
  }

  const { data: presentes, count } = await query

  // Enriquecer com email do owner e propostas aceitas
  const ownerIds = [...new Set((presentes ?? []).map((p) => p.usuario_id).filter(Boolean))] as string[]
  const presenteIds = (presentes ?? []).map((p) => p.id)

  const [ownersRes, propostasRes] = await Promise.all([
    ownerIds.length > 0
      ? db.from('profiles').select('id, email').in('id', ownerIds)
      : Promise.resolve({ data: [] }),
    presenteIds.length > 0
      ? db.from('propostas').select('presente_id').in('presente_id', presenteIds).eq('resposta', 'sim')
      : Promise.resolve({ data: [] }),
  ])

  const ownerMap = new Map((ownersRes.data ?? []).map((o) => [o.id, o.email]))
  const acceptedSet = new Set((propostasRes.data ?? []).map((a) => a.presente_id))

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  const buildLink = (overrides: Record<string, string>) => {
    const p = new URLSearchParams({ q, status, page: String(page), ...overrides })
    return `?${p.toString()}`
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Projetos</h1>
      <p className="text-white/30 text-sm mb-6">{total} presentes</p>

      <form className="flex flex-wrap gap-3 mb-6">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome ou link_hash..."
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 w-56"
        />
        <select
          name="status"
          defaultValue={status}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
        >
          <option value="">Todos os status</option>
          <option value="published">Ativo</option>
          <option value="draft">Inativo</option>
        </select>
        <button
          type="submit"
          className="bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-sm text-white hover:bg-white/15 transition-colors"
        >
          Filtrar
        </button>
      </form>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">De → Para</th>
              <th className="text-left px-4 py-3">Universo</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Criador</th>
              <th className="text-left px-4 py-3">Aceito</th>
              <th className="text-left px-4 py-3">Data</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(presentes ?? []).map((p) => {
              const config = (p.config_universo as Record<string, unknown> | null) ?? {}
              const universo = (config.principal as string) ?? 'romantico'
              return (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white">{p.nome_criador} → {p.nome_destinatario}</td>
                  <td className="px-4 py-3 text-white/50">{universoEmoji[universo] ?? '🎨'} {universo}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs
                      ${p.status_ativo ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                      {p.status_ativo ? 'ativo' : 'inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {p.usuario_id ? ownerMap.get(p.usuario_id) ?? '—' : 'anon'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {acceptedSet.has(p.id) ? '❤️' : <span className="text-white/15">—</span>}
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/projetos/${p.id}`} className="text-xs text-white/30 hover:text-white transition-colors">
                      ver →
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(presentes ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhum presente encontrado.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <Link href={buildLink({ page: String(page - 1) })} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              ← Anterior
            </Link>
          )}
          <span className="px-3 py-1.5 text-xs text-white/30">{page} / {totalPages}</span>
          {page < totalPages && (
            <Link href={buildLink({ page: String(page + 1) })} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              Próxima →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

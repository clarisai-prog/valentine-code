import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ q?: string; status?: string; theme?: string; page?: string }>
}

const THEMES = ['rose', 'purple', 'sepia', 'dark', 'garden']
const themeEmoji: Record<string, string> = {
  rose: '🌹', purple: '💜', sepia: '📜', dark: '🌑', garden: '🌿',
}

export default async function AdminProjetos({ searchParams }: SearchProps) {
  const { q = '', status = '', theme = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  let query = db
    .from('projects')
    .select('id, slug, sender_name, recipient_name, theme, status, created_at, owner_id', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (q) query = query.or(`sender_name.ilike.%${q}%,recipient_name.ilike.%${q}%,slug.ilike.%${q}%`)
  if (status) query = query.eq('status', status as 'draft' | 'published')
  if (theme) query = query.eq('theme', theme as 'rose' | 'purple' | 'sepia' | 'dark' | 'garden')

  const { data: projects, count } = await query

  // Enriquecer com email do owner e acceptances
  const ownerIds = [...new Set((projects ?? []).map((p) => p.owner_id).filter(Boolean))] as string[]
  const projectIds = (projects ?? []).map((p) => p.id)

  const [ownersRes, acceptancesRes] = await Promise.all([
    ownerIds.length > 0
      ? db.from('profiles').select('id, email').in('id', ownerIds)
      : Promise.resolve({ data: [] }),
    projectIds.length > 0
      ? db.from('project_acceptances').select('project_id').in('project_id', projectIds).eq('answer', 'yes')
      : Promise.resolve({ data: [] }),
  ])

  const ownerMap = new Map((ownersRes.data ?? []).map((o) => [o.id, o.email]))
  const acceptedSet = new Set((acceptancesRes.data ?? []).map((a) => a.project_id))

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  const buildLink = (overrides: Record<string, string>) => {
    const p = new URLSearchParams({ q, status, theme, page: String(page), ...overrides })
    return `?${p.toString()}`
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Projetos</h1>
      <p className="text-white/30 text-sm mb-6">{total} projetos</p>

      <form className="flex flex-wrap gap-3 mb-6">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome ou slug..."
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 w-56"
        />
        <select
          name="status"
          defaultValue={status}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
        >
          <option value="">Todos os status</option>
          <option value="published">Publicado</option>
          <option value="draft">Rascunho</option>
        </select>
        <select
          name="theme"
          defaultValue={theme}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
        >
          <option value="">Todos os temas</option>
          {THEMES.map((t) => (
            <option key={t} value={t}>{themeEmoji[t]} {t}</option>
          ))}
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
              <th className="text-left px-4 py-3">Tema</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Criador</th>
              <th className="text-left px-4 py-3">Aceito</th>
              <th className="text-left px-4 py-3">Data</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(projects ?? []).map((p) => (
              <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 text-white">{p.sender_name} → {p.recipient_name}</td>
                <td className="px-4 py-3 text-white/50">{themeEmoji[p.theme] ?? '🎨'} {p.theme}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs
                    ${p.status === 'published' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/30 text-xs">
                  {p.owner_id ? ownerMap.get(p.owner_id) ?? '—' : 'anon'}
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
            ))}
          </tbody>
        </table>
        {(projects ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhum projeto encontrado.</p>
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

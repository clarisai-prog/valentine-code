import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

export default async function AdminUsuarios({ searchParams }: SearchProps) {
  const { q = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  let query = db
    .from('profiles')
    .select('id, email, full_name, role, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  const safeQ = q.replace(/[(),%*\\]/g, '').trim().slice(0, 100)
  if (safeQ) query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%`)

  const { data: profiles, count } = await query

  // Conta presentes por usuário
  const ids = (profiles ?? []).map((p) => p.id)
  const { data: presentes } = ids.length > 0
    ? await db.from('presentes').select('usuario_id').in('usuario_id', ids)
    : { data: [] }

  const countMap = new Map<string, number>()
  for (const p of presentes ?? []) {
    if (p.usuario_id) countMap.set(p.usuario_id, (countMap.get(p.usuario_id) ?? 0) + 1)
  }

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Usuários</h1>
      <p className="text-white/30 text-sm mb-6">{total} cadastros</p>

      <form className="mb-6">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por email ou nome..."
          className="w-full max-w-sm bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30"
        />
      </form>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Nome</th>
              <th className="text-left px-4 py-3">Role</th>
              <th className="text-left px-4 py-3">Presentes</th>
              <th className="text-left px-4 py-3">Cadastro</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(profiles ?? []).map((u) => (
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 text-white">{u.email}</td>
                <td className="px-4 py-3 text-white/50">{u.full_name ?? '—'}</td>
                <td className="px-4 py-3">
                  {u.role === 'admin' ? (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-purple-500/20 text-purple-300">admin</span>
                  ) : (
                    <span className="text-white/20 text-xs">user</span>
                  )}
                </td>
                <td className="px-4 py-3 text-white/50">{countMap.get(u.id) ?? 0}</td>
                <td className="px-4 py-3 text-white/30 text-xs">
                  {new Date(u.created_at).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/usuarios/${u.id}`} className="text-xs text-white/30 hover:text-white transition-colors">
                    ver →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(profiles ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhum usuário encontrado.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <Link href={`?q=${q}&page=${page - 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              ← Anterior
            </Link>
          )}
          <span className="px-3 py-1.5 text-xs text-white/30">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`?q=${q}&page=${page + 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              Próxima →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function AdminUsuariosDebug() {
  try {
    const db = supabaseAdmin()

    // Query mínima
    const { data: profiles, error, count } = await db
      .from('profiles')
      .select('id, email, full_name, role, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(5)

    if (error) {
      return (
        <div className="p-8">
          <h1>Erro na query</h1>
          <pre>{JSON.stringify(error, null, 2)}</pre>
        </div>
      )
    }

    return (
      <div className="p-8">
        <h1 className="text-xl font-bold mb-4">Usuários (Debug)</h1>
        <p>Total: {count ?? 0}</p>
        <ul className="mt-4 space-y-2">
          {(profiles ?? []).map((u) => (
            <li key={u.id} className="border p-2 rounded">
              {u.email} — {u.full_name || 'sem nome'} — {u.role}
            </li>
          ))}
        </ul>
      </div>
    )
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    const stack = err instanceof Error ? err.stack : ''
    return (
      <div className="p-8">
        <h1 className="text-xl font-bold mb-4">Erro crítico</h1>
        <p className="text-red-600 mb-2">{msg}</p>
        <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto">{stack}</pre>
      </div>
    )
  }
}

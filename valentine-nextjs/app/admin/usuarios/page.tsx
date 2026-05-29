import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { AdminButton } from '@/components/admin/ui/AdminButton'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import { AdminSearch } from '@/components/admin/AdminSearch'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

import { AdminPageTransition } from '@/components/admin/ui/AdminPageTransition'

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
    <AdminPageTransition>
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Usuários</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-6">{total} cadastros</p>

      <div className="mb-6">
        <AdminSearch
          paramName="q"
          placeholder="Buscar por email ou nome..."
        />
      </div>

      <AdminTable>
        <AdminTableHead>
          <AdminTableHeaderCell>Email</AdminTableHeaderCell>
          <AdminTableHeaderCell>Nome</AdminTableHeaderCell>
          <AdminTableHeaderCell>Role</AdminTableHeaderCell>
          <AdminTableHeaderCell>Presentes</AdminTableHeaderCell>
          <AdminTableHeaderCell>Cadastro</AdminTableHeaderCell>
          <AdminTableHeaderCell align="right" />
        </AdminTableHead>
        <AdminTableBody>
          {(profiles ?? []).map((u) => (
            <AdminTableRow key={u.id}>
              <AdminTableCell className="text-[var(--color-text)]">{u.email}</AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-variant)]">{u.full_name ?? '—'}</AdminTableCell>
              <AdminTableCell>
                <AdminBadge variant={u.role === 'admin' ? 'admin' : 'user'}>
                  {u.role === 'admin' ? 'admin' : 'user'}
                </AdminBadge>
              </AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-variant)]">
                {countMap.get(u.id) ?? 0}
              </AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                {new Date(u.created_at).toLocaleDateString('pt-BR')}
              </AdminTableCell>
              <AdminTableCell align="right">
                <AdminButton href={`/admin/usuarios/${u.id}`} variant="ghost" size="sm">
                  ver →
                </AdminButton>
              </AdminTableCell>
            </AdminTableRow>
          ))}
        </AdminTableBody>
      </AdminTable>

      {(profiles ?? []).length === 0 && (
        <AdminTableEmpty
          title="Nenhum usuário encontrado"
          description="Tente ajustar o termo de busca."
        />
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <AdminButton href={`?q=${q}&page=${page - 1}`} variant="secondary" size="sm">
              ← Anterior
            </AdminButton>
          )}
          <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <AdminButton href={`?q=${q}&page=${page + 1}`} variant="secondary" size="sm">
              Próxima →
            </AdminButton>
          )}
        </div>
      )}
    </div>
    </AdminPageTransition>
  )
}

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
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}

import { AdminPageTransition } from '@/components/admin/ui/AdminPageTransition'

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
    <AdminPageTransition>
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Projetos</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-6">{total} presentes</p>

      <div className="flex flex-wrap items-end gap-3 mb-6">
        <AdminSearch
          paramName="q"
          placeholder="Buscar por nome ou link_hash..."
        />
        <form className="flex gap-2">
          <select
            name="status"
            defaultValue={status}
            className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
          >
            <option value="">Todos os status</option>
            <option value="published">Ativo</option>
            <option value="draft">Inativo</option>
          </select>
          <AdminButton type="submit" variant="secondary" size="sm">Filtrar</AdminButton>
        </form>
      </div>

      <AdminTable>
        <AdminTableHead>
          <AdminTableHeaderCell>De → Para</AdminTableHeaderCell>
          <AdminTableHeaderCell>Universo</AdminTableHeaderCell>
          <AdminTableHeaderCell>Status</AdminTableHeaderCell>
          <AdminTableHeaderCell>Criador</AdminTableHeaderCell>
          <AdminTableHeaderCell align="center">Aceito</AdminTableHeaderCell>
          <AdminTableHeaderCell>Data</AdminTableHeaderCell>
          <AdminTableHeaderCell align="right" />
        </AdminTableHead>
        <AdminTableBody>
          {(presentes ?? []).map((p) => {
            const config = (p.config_universo as Record<string, unknown> | null) ?? {}
            const universo = (config.principal as string) ?? 'romantico'
            return (
              <AdminTableRow key={p.id}>
                <AdminTableCell className="text-[var(--color-text)]">
                  {p.nome_criador} → {p.nome_destinatario}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-variant)] capitalize">
                  {universo}
                </AdminTableCell>
                <AdminTableCell>
                  <AdminBadge variant={p.status_ativo ? 'active' : 'inactive'}>
                    {p.status_ativo ? 'ativo' : 'inativo'}
                  </AdminBadge>
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                  {p.usuario_id ? ownerMap.get(p.usuario_id) ?? '—' : 'anon'}
                </AdminTableCell>
                <AdminTableCell align="center">
                  {acceptedSet.has(p.id) ? (
                    <span className="text-[var(--ori-rose-primary)]">❤️</span>
                  ) : (
                    <span className="text-[var(--color-text-muted)]">—</span>
                  )}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                  {new Date(p.created_at).toLocaleDateString('pt-BR')}
                </AdminTableCell>
                <AdminTableCell align="right">
                  <AdminButton href={`/admin/projetos/${p.id}`} variant="ghost" size="sm">
                    ver →
                  </AdminButton>
                </AdminTableCell>
              </AdminTableRow>
            )
          })}
        </AdminTableBody>
      </AdminTable>

      {(presentes ?? []).length === 0 && (
        <AdminTableEmpty
          title="Nenhum presente encontrado"
          description="Tente ajustar os filtros de busca."
        />
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <AdminButton href={buildLink({ page: String(page - 1) })} variant="secondary" size="sm">
              ← Anterior
            </AdminButton>
          )}
          <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <AdminButton href={buildLink({ page: String(page + 1) })} variant="secondary" size="sm">
              Próxima →
            </AdminButton>
          )}
        </div>
      )}
    </div>
    </AdminPageTransition>
  )
}

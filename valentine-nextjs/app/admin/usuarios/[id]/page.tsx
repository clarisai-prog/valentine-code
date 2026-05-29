import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface Props { params: Promise<{ id: string }> }

export default async function AdminUsuarioDetalhe({ params }: Props) {
  const { id } = await params
  const db = supabaseAdmin()

  const [profileRes, presentesRes] = await Promise.all([
    db.from('profiles').select('*').eq('id', id).single(),
    db.from('presentes')
      .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
      .eq('usuario_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (!profileRes.data) notFound()
  const profile = profileRes.data

  const infoCards = [
    { label: 'Role', value: profile.role },
    { label: 'Nome', value: profile.full_name ?? '—' },
    { label: 'Presentes', value: String(presentesRes.data?.length ?? 0) },
    { label: 'Cadastrado em', value: new Date(profile.created_at).toLocaleDateString('pt-BR') },
  ]

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/usuarios"
          className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] text-sm transition-colors"
        >
          <ArrowLeft size={14} /> Usuários
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">{profile.email}</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-8">ID: {profile.id}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {infoCards.map((s) => (
          <div key={s.label} className="glass rounded-xl p-4">
            <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-[var(--color-text)] font-medium">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Presentes ({presentesRes.data?.length ?? 0})
        </h2>
        <AdminTable>
          <AdminTableHead>
            <AdminTableHeaderCell>De → Para</AdminTableHeaderCell>
            <AdminTableHeaderCell>Universo</AdminTableHeaderCell>
            <AdminTableHeaderCell>Status</AdminTableHeaderCell>
            <AdminTableHeaderCell>Criado em</AdminTableHeaderCell>
            <AdminTableHeaderCell align="right" />
          </AdminTableHead>
          <AdminTableBody>
            {(presentesRes.data ?? []).map((p) => {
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
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </AdminTableCell>
                  <AdminTableCell align="right">
                    <Link
                      href={`/admin/projetos/${p.id}`}
                      className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                    >
                      ver →
                    </Link>
                  </AdminTableCell>
                </AdminTableRow>
              )
            })}
          </AdminTableBody>
        </AdminTable>
        {(presentesRes.data ?? []).length === 0 && (
          <AdminTableEmpty
            title="Nenhum presente"
            description="Este usuário ainda não criou nenhum presente."
          />
        )}
      </section>
    </div>
  )
}

import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getAuthMeta } from '@/lib/admin/authMeta'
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
import { AdminButton } from '@/components/admin/ui/AdminButton'
import UserTimeline from '@/components/admin/UserTimeline'
import UserNotas from '@/components/admin/UserNotas'
import UserDetalheActions from '@/components/admin/UserDetalheActions'
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Layers,
  CreditCard,
  ExternalLink,
  User,
  FileText,
  Clock,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

interface Props { params: Promise<{ id: string }> }

/** Mascara CPF/CNPJ preservando primeiros e últimos dígitos (LGPD). */
function maskDocument(doc: string): string {
  const d = doc.replace(/\D/g, '')
  if (d.length === 11) return `${d.slice(0, 3)}.***.***-${d.slice(9)}`
  if (d.length === 14) return `${d.slice(0, 2)}.***.***/****-${d.slice(12)}`
  return '***'
}

export default async function AdminUsuarioDetalhe({ params }: Props) {
  const { id } = await params
  const db = supabaseAdmin()

  const [profileRes, presentesRes, authMetaMap] = await Promise.all([
    db.from('profiles').select('*').eq('id', id).single(),
    db
      .from('presentes')
      .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
      .eq('usuario_id', id)
      .order('created_at', { ascending: false }),
    getAuthMeta([id]),
  ])

  if (!profileRes.data) notFound()
  if (presentesRes.error) throw presentesRes.error
  const profile = profileRes.data

  // Buscar pagamentos via presentes do usuário
  const presenteIds = (presentesRes.data ?? []).map((p) => p.id)
  const pagamentosRes = presenteIds.length > 0
    ? await db
      .from('pagamentos_presentes')
      .select('id, presente_id, valor, status, status_detail, payment_method_id, payer_document, created_at')
      .in('presente_id', presenteIds)
      .order('created_at', { ascending: false })
    : { data: [] }

  const metadata = (profile.metadata as Record<string, unknown> | null) ?? {}
  const adminNotes = (metadata.admin_notes as string) ?? ''

  const authMeta = authMetaMap.get(id)
  const emailConfirmed = !!authMeta?.emailConfirmedAt
  const lastAccessLabel = authMeta?.lastSignInAt
    ? new Date(authMeta.lastSignInAt).toLocaleString('pt-BR', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : 'nunca'

  const pagamentos = pagamentosRes.data ?? []
  const cpfRaw = pagamentos.find((p) => p.payer_document)?.payer_document ?? null
  const cpf = cpfRaw ? maskDocument(cpfRaw) : null

  // Cards de info
  const infoCards = [
    {
      label: 'Email',
      value: profile.email,
      icon: Mail,
      color: '#D18A9E',
    },
    {
      label: 'Telefone',
      value: profile.telefone ?? '—',
      icon: Phone,
      color: '#5C8BD1',
    },
    {
      label: 'Nascimento',
      value: profile.nasc_dia_mes ?? '—',
      icon: Calendar,
      color: '#2A8B7A',
    },
    {
      label: 'Role',
      value: profile.role,
      icon: User,
      color: profile.role === 'admin' ? '#C94A4A' : '#8B7CB3',
    },
    {
      label: 'CPF (pagador)',
      value: cpf ?? '—',
      icon: FileText,
      color: '#7A6BA8',
    },
    {
      label: 'Último acesso',
      value: lastAccessLabel,
      icon: Clock,
      color: '#B8860B',
    },
  ]

  const presentes = presentesRes.data ?? []
  const pagamentosAprovados = pagamentos.filter((p) => p.status === 'aprovado')
  const totalGasto = pagamentosAprovados.reduce((sum, p) => sum + Number(p.valor), 0)

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/usuarios"
          className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] text-sm transition-colors"
        >
          <ArrowLeft size={14} /> Usuários
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">
            {profile.full_name ?? profile.email}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[var(--color-text-muted)] text-sm font-mono">ID: {profile.id}</p>
            <AdminBadge variant={emailConfirmed ? 'active' : 'warning'}>
              {emailConfirmed ? 'Email verificado' : 'Email pendente'}
            </AdminBadge>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <AdminButton href={`/admin/projetos?q=${id}`} variant="secondary" size="sm">
            <Layers size={12} className="mr-1" /> Presentes
          </AdminButton>
          <AdminButton href={`/admin/pagamentos?q=${id}`} variant="secondary" size="sm">
            <CreditCard size={12} className="mr-1" /> Pagamentos
          </AdminButton>
          <UserDetalheActions
            userId={id}
            email={profile.email}
            isBanned={!!metadata.is_banned}
            fullName={profile.full_name}
            telefone={profile.telefone}
            role={profile.role}
          />
        </div>
      </div>

      {/* Cards de info */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {infoCards.map((s) => {
          const Icon = s.icon
          return (
            <div
              key={s.label}
              className="glass rounded-xl p-4 border-l-[3px]"
              style={{ borderLeftColor: s.color }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon size={14} style={{ color: s.color }} />
                <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider">{s.label}</p>
              </div>
              <p className="text-[var(--color-text)] font-medium text-sm">{s.value}</p>
            </div>
          )
        })}
      </div>

      {/* Resumo financeiro + notas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="glass rounded-xl p-4 border-l-[3px] border-l-[#B8860B]">
          <div className="flex items-center gap-2 mb-1.5">
            <CreditCard size={14} className="text-[#B8860B]" />
            <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider">Total gasto</p>
          </div>
          <p className="text-[var(--color-text)] font-medium text-xl">
            R$ {totalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[var(--color-text-muted)] text-xs mt-1">
            {pagamentosAprovados.length} pagamentos aprovados
          </p>
        </div>

        <div className="glass rounded-xl p-4 border-l-[3px] border-l-[#8B7CB3]">
          <div className="flex items-center gap-2 mb-1.5">
            <Layers size={14} className="text-[#8B7CB3]" />
            <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider">Presentes</p>
          </div>
          <p className="text-[var(--color-text)] font-medium text-xl">{presentes.length}</p>
          <p className="text-[var(--color-text-muted)] text-xs mt-1">
            {presentes.filter((p) => p.status_ativo).length} ativos
          </p>
        </div>

        <div className="lg:row-span-2">
          <UserNotas userId={id} initialNotas={adminNotes} />
        </div>
      </div>

      {/* Timeline */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-4">
          Timeline de atividade
        </h2>
        <UserTimeline
          createdAt={profile.created_at}
          updatedAt={profile.updated_at}
          presentes={presentes}
          pagamentos={pagamentos}
        />
      </section>

      {/* Presentes */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-4">
          Presentes ({presentes.length})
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
            {presentes.map((p) => {
              const config = (p.config_universo as Record<string, unknown> | null) ?? {}
              const universo = (config.principal as string) ?? 'romantico'
              return (
                <AdminTableRow key={p.id} className="hover:bg-[rgba(212,115,126,0.04)] transition-colors">
                  <AdminTableCell className="text-[var(--color-text)] text-sm">
                    {p.nome_criador} → {p.nome_destinatario}
                  </AdminTableCell>
                  <AdminTableCell className="text-[var(--color-text-variant)] capitalize text-sm">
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
                    <div className="flex items-center gap-1">
                      <AdminButton href={`/admin/projetos/${p.id}`} variant="ghost" size="sm">
                        <ExternalLink size={12} />
                      </AdminButton>
                    </div>
                  </AdminTableCell>
                </AdminTableRow>
              )
            })}
          </AdminTableBody>
        </AdminTable>
        {presentes.length === 0 && (
          <AdminTableEmpty
            title="Nenhum presente"
            description="Este usuário ainda não criou nenhum presente."
          />
        )}
      </section>

      {/* Pagamentos */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-4">
          Pagamentos ({pagamentos.length})
        </h2>
        <AdminTable>
          <AdminTableHead>
            <AdminTableHeaderCell>Valor</AdminTableHeaderCell>
            <AdminTableHeaderCell>Método</AdminTableHeaderCell>
            <AdminTableHeaderCell>Status</AdminTableHeaderCell>
            <AdminTableHeaderCell>Detalhe</AdminTableHeaderCell>
            <AdminTableHeaderCell>Data</AdminTableHeaderCell>
            <AdminTableHeaderCell align="right" />
          </AdminTableHead>
          <AdminTableBody>
            {pagamentos.map((p) => (
              <AdminTableRow key={p.id} className="hover:bg-[rgba(212,115,126,0.04)] transition-colors">
                <AdminTableCell className="text-[var(--color-text)] text-sm">
                  R$ {Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-variant)] text-sm capitalize">
                  {p.payment_method_id ?? '—'}
                </AdminTableCell>
                <AdminTableCell>
                  <AdminBadge variant={p.status === 'aprovado' ? 'approved' : p.status === 'falhou' ? 'failed' : 'pending'}>
                    {p.status}
                  </AdminBadge>
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                  {p.status_detail ?? '—'}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                  {new Date(p.created_at).toLocaleDateString('pt-BR')}
                </AdminTableCell>
                <AdminTableCell align="right">
                  <AdminButton href={`/admin/pagamentos/transacao/${p.id}`} variant="ghost" size="sm">
                    <ExternalLink size={12} />
                  </AdminButton>
                </AdminTableCell>
              </AdminTableRow>
            ))}
          </AdminTableBody>
        </AdminTable>
        {pagamentos.length === 0 && (
          <AdminTableEmpty
            title="Nenhum pagamento"
            description="Este usuário ainda não realizou nenhum pagamento."
          />
        )}
      </section>
    </div>
  )
}

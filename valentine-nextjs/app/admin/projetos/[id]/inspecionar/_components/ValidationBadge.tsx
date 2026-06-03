import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/AdminBadge'
import type { FieldStatus, InspectionReport } from '@/lib/presente/inspection'

const GERAL: Record<InspectionReport['statusGeral'], { variant: BadgeVariant; label: string }> = {
  valido: { variant: 'active', label: 'Válido' },
  parcial: { variant: 'warning', label: 'Parcial' },
  invalido: { variant: 'failed', label: 'Inválido' },
}

const CAMPO: Record<FieldStatus, { variant: BadgeVariant; label: string }> = {
  ok: { variant: 'active', label: 'OK' },
  degradado: { variant: 'warning', label: 'Degradado' },
  vazio: { variant: 'failed', label: 'Vazio (bug)' },
  ausente: { variant: 'secondary', label: 'Ausente' },
  descartado: { variant: 'inactive', label: 'Descartado' },
}

/** Status geral do report + selos "Contrato OK" e "Pronto p/ publicar". */
export function ValidationBadge({
  status,
  contratoOk,
  prontoParaPublicar,
}: {
  status: InspectionReport['statusGeral']
  contratoOk: boolean
  prontoParaPublicar?: boolean
}) {
  const g = GERAL[status]
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <AdminBadge variant={g.variant}>{g.label}</AdminBadge>
      <AdminBadge variant={contratoOk ? 'active' : 'failed'}>
        {contratoOk ? 'Contrato OK' : 'Contrato quebrado'}
      </AdminBadge>
      {prontoParaPublicar !== undefined && (
        <AdminBadge variant={prontoParaPublicar ? 'active' : 'warning'}>
          {prontoParaPublicar ? 'Pronto p/ publicar' : 'Falta obrigatório'}
        </AdminBadge>
      )}
    </div>
  )
}

/** Badge do status de um campo individual na matriz de tráfego. */
export function FieldStatusBadge({ status }: { status: FieldStatus }) {
  const c = CAMPO[status]
  return <AdminBadge variant={c.variant}>{c.label}</AdminBadge>
}

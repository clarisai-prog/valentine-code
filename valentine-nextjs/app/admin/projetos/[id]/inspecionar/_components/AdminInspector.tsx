import type { InspectionReport, FieldStatus } from '@/lib/presente/inspection'
import type { RawPresentePayload } from '@/lib/presente/loadPresenteData'
import { ValidationBadge } from './ValidationBadge'
import { MapperDiagnostics } from './MapperDiagnostics'
import { TransformTable } from './TransformTable'
import { RawDataViewer } from './RawDataViewer'

function countBy(journeys: InspectionReport['entregaveis'], status: FieldStatus) {
  return journeys.filter((j) => j.status === status).length
}

/**
 * Painel admin read-only da etapa de inspeção (F2). Compõe o report do
 * `normalizePresente`: status geral + contadores + diagnóstico de mapper +
 * matriz de tráfego + JSON cru sanitizado.
 */
export function AdminInspector({
  report,
  raw,
}: {
  report: InspectionReport
  raw: RawPresentePayload
}) {
  const total = report.entregaveis.length
  const resumo = [
    { label: 'Campos', value: total, color: 'var(--color-text-muted)' },
    { label: 'OK', value: countBy(report.entregaveis, 'ok'), color: '#2A8B7A' },
    { label: 'Degradados', value: countBy(report.entregaveis, 'degradado'), color: '#B8860B' },
    { label: 'Descartados', value: countBy(report.entregaveis, 'descartado'), color: '#B8860B' },
    { label: 'Ausentes', value: report.ausentes.length, color: 'var(--color-text-muted)' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Inspeção de dados</h1>
          <p className="text-[var(--color-text-muted)] text-sm flex items-center gap-2 flex-wrap">
            <span className="capitalize">{report.universo}</span>
            <span>·</span>
            <span className="font-mono text-xs">{report.presenteId || 'sem link'}</span>
            <span>·</span>
            <span>gerado {new Date(report.geradoEm).toLocaleString('pt-BR')}</span>
          </p>
        </div>
        <ValidationBadge status={report.statusGeral} contratoOk={report.contratoOk} prontoParaPublicar={report.prontoParaPublicar} />
      </div>

      {/* Contadores */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
        {resumo.map((s) => (
          <div
            key={s.label}
            className="glass rounded-xl p-4 border-l-[3px]"
            style={{ borderLeftColor: s.color }}
          >
            <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider mb-1">
              {s.label}
            </p>
            <p className="text-2xl font-bold text-[var(--color-text)]">{s.value}</p>
          </div>
        ))}
      </div>

      <MapperDiagnostics report={report} />
      <TransformTable journeys={report.entregaveis} />
      <RawDataViewer raw={raw} />
    </div>
  )
}

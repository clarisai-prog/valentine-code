import { AlertTriangle, Wrench, EyeOff, CircleSlash } from 'lucide-react'
import type { InspectionReport } from '@/lib/presente/inspection'

/**
 * Diagnóstico do mapper: erros de contrato (Zod), correções de chave aplicadas
 * pelo normalize, features inativas por design (descartado) e campos ausentes.
 * Não renderiza nada quando está tudo limpo.
 */
export function MapperDiagnostics({ report }: { report: InspectionReport }) {
  const correcoes = report.entregaveis.filter((j) => j.observacao?.startsWith('corrigido'))
  const descartados = report.entregaveis.filter((j) => j.status === 'descartado')
  const temErros = !report.contratoOk && report.errosContrato.length > 0

  if (!temErros && correcoes.length === 0 && descartados.length === 0 && report.ausentes.length === 0) {
    return null
  }

  return (
    <section className="mb-8 space-y-3">
      <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider">
        Diagnóstico do mapper
      </h2>

      {temErros && (
        <div className="rounded-xl p-4 border border-[#C94A4A] bg-[rgba(201,74,74,0.06)]">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={15} className="text-[#C94A4A]" />
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Contrato Zod quebrado ({report.errosContrato.length})
            </p>
          </div>
          <ul className="space-y-1">
            {report.errosContrato.map((e, i) => (
              <li key={i} className="font-mono text-[11px] text-[var(--color-text-variant)]">
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}

      {correcoes.length > 0 && (
        <div className="glass rounded-xl p-4 border-l-[3px] border-l-[#2A8B7A]">
          <div className="flex items-center gap-2 mb-2">
            <Wrench size={15} className="text-[#2A8B7A]" />
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Correções de chave aplicadas ({correcoes.length})
            </p>
          </div>
          <ul className="space-y-1.5">
            {correcoes.map((j) => (
              <li key={j.campo} className="text-[11px] text-[var(--color-text-variant)]">
                <span className="font-mono text-[var(--color-text)]">{j.campo}</span> — {j.observacao}
              </li>
            ))}
          </ul>
        </div>
      )}

      {descartados.length > 0 && (
        <div className="glass rounded-xl p-4 border-l-[3px] border-l-[#B8860B]">
          <div className="flex items-center gap-2 mb-2">
            <EyeOff size={15} className="text-[#B8860B]" />
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Inativos por design ({descartados.length})
            </p>
          </div>
          <ul className="space-y-1.5">
            {descartados.map((j) => (
              <li key={j.campo} className="text-[11px] text-[var(--color-text-variant)]">
                <span className="font-mono text-[var(--color-text)]">{j.campo}</span> — {j.observacao}
              </li>
            ))}
          </ul>
        </div>
      )}

      {report.ausentes.length > 0 && (
        <div className="glass rounded-xl p-4 border-l-[3px] border-l-[var(--ori-border)]">
          <div className="flex items-center gap-2 mb-2">
            <CircleSlash size={15} className="text-[var(--color-text-muted)]" />
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Campos ausentes ({report.ausentes.length})
            </p>
          </div>
          <p className="text-[11px] text-[var(--color-text-muted)] font-mono leading-relaxed">
            {report.ausentes.join(' · ')}
          </p>
        </div>
      )}
    </section>
  )
}

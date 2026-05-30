import { Check, X } from 'lucide-react'
import type { FieldJourney } from '@/lib/presente/inspection'
import { FieldStatusBadge } from './ValidationBadge'

function Cell({ on }: { on: boolean }) {
  return on ? (
    <Check size={15} className="mx-auto text-[#2A8B7A]" aria-label="sim" />
  ) : (
    <X size={15} className="mx-auto text-[var(--color-text-muted)] opacity-50" aria-label="não" />
  )
}

/**
 * Matriz de tráfego: a jornada de cada campo nos 4 checkpoints
 * (banco → unlock → ctx → tela), com origem, status e observação do mapper.
 */
export function TransformTable({ journeys }: { journeys: FieldJourney[] }) {
  return (
    <section className="mb-8">
      <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-4">
        Matriz de tráfego ({journeys.length} campos)
      </h2>
      <div className="glass rounded-xl overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="text-[var(--color-text-muted)] text-[11px] uppercase tracking-wider border-b border-[var(--ori-border)]">
              <th className="text-left px-4 py-3 font-medium">Campo</th>
              <th className="px-2 py-3 font-medium">Banco</th>
              <th className="px-2 py-3 font-medium">Unlock</th>
              <th className="px-2 py-3 font-medium">Ctx</th>
              <th className="px-2 py-3 font-medium">Tela</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {journeys.map((j) => (
              <tr
                key={j.campo}
                className="border-b border-[var(--ori-border)] last:border-0 align-top"
              >
                <td className="px-4 py-3">
                  <p className="font-mono text-xs text-[var(--color-text)]">{j.campo}</p>
                  <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{j.origem}</p>
                  {j.observacao && (
                    <p className="text-[11px] text-[var(--color-text-variant)] mt-1 italic">
                      {j.observacao}
                    </p>
                  )}
                </td>
                <td className="px-2 py-3 text-center">
                  <Cell on={j.existeNoBanco} />
                </td>
                <td className="px-2 py-3 text-center">
                  <Cell on={j.chegouAoUnlock} />
                </td>
                <td className="px-2 py-3 text-center">
                  <Cell on={j.chegouAoCtx} />
                </td>
                <td className="px-2 py-3 text-center">
                  <Cell on={j.consumidoPelaTela} />
                </td>
                <td className="px-4 py-3">
                  <FieldStatusBadge status={j.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

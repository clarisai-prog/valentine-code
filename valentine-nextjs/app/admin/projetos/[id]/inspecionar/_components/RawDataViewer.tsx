'use client'

import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { RawPresentePayload } from '@/lib/presente/loadPresenteData'

/**
 * JSON sanitizado do payload do unlock (já sem codigo_protecao/usuario_id, pois
 * o loader espelha a whitelist do unlock). Colapsado por padrão.
 */
export function RawDataViewer({ raw }: { raw: RawPresentePayload }) {
  const [open, setOpen] = useState(false)

  return (
    <section className="mb-8">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider hover:text-[var(--color-text)] transition-colors"
      >
        <ChevronRight
          size={15}
          className={`transition-transform ${open ? 'rotate-90' : ''}`}
        />
        JSON sanitizado (payload do unlock)
      </button>

      {open && (
        <pre className="glass rounded-xl p-4 mt-3 overflow-auto max-h-[480px] text-[11px] font-mono leading-relaxed text-[var(--color-text-variant)]">
          {JSON.stringify(raw, null, 2)}
        </pre>
      )}
    </section>
  )
}

'use client'

import Link from 'next/link'
import TildaIcon from './TildaIcon'
import { ArrowRight } from 'lucide-react'

export default function EmptyStateV2() {
  return (
    <div
      className="rounded-2xl border flex flex-col md:flex-row items-center gap-8 md:gap-12 px-6 md:px-12 py-10 md:py-14"
      style={{ backgroundColor: 'var(--wiz-card)', borderColor: 'var(--wiz-border)' }}
    >
      {/* ── Ilustração ── */}
      <div className="flex-shrink-0 relative">
        <div
          className="w-40 h-40 md:w-48 md:h-48 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'var(--wiz-rose-light)' }}
        >
          <TildaIcon name="loveenvelope" size={80} className="text-rose-400" />
        </div>
        {/* Bolhas decorativas sutis */}
        <div
          className="absolute -top-1 -right-2 w-5 h-5 rounded-full opacity-40"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        />
        <div
          className="absolute bottom-3 -left-3 w-3 h-3 rounded-full opacity-30"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        />
      </div>

      {/* ── Texto ── */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4">
        <div>
          <h2
            className="font-display font-semibold leading-tight"
            style={{ fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)', color: 'var(--wiz-text)' }}
          >
            Seu primeiro presente começa aqui
          </h2>
          <p className="text-sm mt-2 leading-relaxed max-w-sm" style={{ color: 'var(--wiz-muted)' }}>
            Crie uma experiência única e surpreenda quem você ama com fotos, músicas e uma carta escrita do coração.
          </p>
        </div>

        <Link
          href="/criar"
          className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          style={{
            backgroundColor: 'var(--wiz-rose)',
            boxShadow: '0 4px 16px rgba(201,122,142,0.30)',
          }}
        >
          Criar minha primeira experiência
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            <ArrowRight size={16} />
          </span>
        </Link>

        <p className="text-xs" style={{ color: 'var(--wiz-border)' }}>
          Leva menos de 5 minutos · Sem cartão de crédito para começar
        </p>
      </div>
    </div>
  )
}

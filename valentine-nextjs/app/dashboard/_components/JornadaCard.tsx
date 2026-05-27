'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import TildaIcon from '@/components/ui/TildaIcon'
import { ArrowRight, Sparkles, CreditCard, Share2, MapPin } from 'lucide-react'

interface Phase {
  id: number
  label: string
  sublabel: string
  Icon: React.ElementType
  active: boolean
  completed: boolean
}

const PHASES: Phase[] = [
  {
    id: 0,
    label: 'Você está aqui',
    sublabel: 'Seu ateliê está pronto',
    Icon: MapPin,
    active: true,
    completed: false,
  },
  {
    id: 1,
    label: 'Criar o presente',
    sublabel: 'Fotos, músicas e carta',
    Icon: Sparkles,
    active: false,
    completed: false,
  },
  {
    id: 2,
    label: 'Ativar experiência',
    sublabel: 'Pagamento e liberação',
    Icon: CreditCard,
    active: false,
    completed: false,
  },
  {
    id: 3,
    label: 'Compartilhar',
    sublabel: 'Enviar a surpresa',
    Icon: Share2,
    active: false,
    completed: false,
  },
]

export default function JornadaCard() {
  return (
    <div className="flex flex-col gap-6">
      {/* ── Card principal de jornada ── */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--wiz-card)',
          borderColor: 'var(--wiz-border)',
          backgroundImage: `linear-gradient(180deg, var(--wiz-card) 0%, rgba(201,122,142,0.04) 100%)`,
        }}
      >
        <div className="px-6 md:px-10 pt-8 pb-6 flex flex-col md:flex-row items-start gap-8 md:gap-12">
          {/* Ilustração */}
          <div className="flex-shrink-0 relative self-center md:self-start">
            <div
              className="w-36 h-36 md:w-44 md:h-44 rounded-full flex items-center justify-center relative"
              style={{ backgroundColor: 'var(--wiz-rose-light)' }}
            >
              <TildaIcon name="present" size={72} className="text-rose-400" />
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{ border: '2px solid var(--wiz-rose)' }}
                animate={{ scale: [1, 1.06, 1], opacity: [0.3, 0.1, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
            <div
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full opacity-30"
              style={{ backgroundColor: 'var(--wiz-rose)' }}
            />
            <div
              className="absolute bottom-2 -left-2 w-3 h-3 rounded-full opacity-20"
              style={{ backgroundColor: 'var(--wiz-rose)' }}
            />
          </div>

          {/* Conteúdo */}
          <div className="flex-1 flex flex-col gap-5">
            <div>
              <h2
                className="font-display font-semibold leading-tight"
                style={{ fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)', color: 'var(--wiz-text)' }}
              >
                Sua jornada começa aqui
              </h2>
              <p className="text-sm mt-2 leading-relaxed max-w-md" style={{ color: 'var(--wiz-muted)' }}>
                Em poucos minutos você cria uma experiência única e surpreende quem você ama. Fotos, músicas e uma carta do coração.
              </p>
            </div>

            {/* Timeline vertical */}
            <div className="flex flex-col gap-0">
              {PHASES.map((phase, i) => {
                const isLast = i === PHASES.length - 1
                return (
                  <div key={phase.id} className="flex gap-3">
                    {/* Coluna do ícone + linha */}
                    <div className="flex flex-col items-center">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-all duration-300"
                        style={{
                          backgroundColor: phase.active ? 'var(--wiz-rose)' : phase.completed ? 'var(--wiz-rose-light)' : 'var(--wiz-card)',
                          borderColor: phase.active ? 'var(--wiz-rose)' : phase.completed ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                          boxShadow: phase.active ? '0 0 12px rgba(201,122,142,0.35)' : 'none',
                        }}
                      >
                        <phase.Icon
                          size={14}
                          className={phase.active || phase.completed ? 'text-white' : 'text-gray-400'}
                          fill={phase.active || phase.completed ? 'currentColor' : 'none'}
                        />
                      </div>
                      {!isLast && (
                        <div
                          className="w-0.5 flex-1 min-h-[20px]"
                          style={{ backgroundColor: phase.completed ? 'var(--wiz-rose)' : 'var(--wiz-border)' }}
                        />
                      )}
                    </div>

                    {/* Texto */}
                    <div className="pb-4">
                      <p
                        className="text-sm font-semibold leading-tight"
                        style={{ color: phase.active ? 'var(--wiz-rose-dark)' : phase.completed ? 'var(--wiz-text)' : 'var(--wiz-muted)' }}
                      >
                        {phase.label}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)', opacity: 0.8 }}>
                        {phase.sublabel}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* CTA */}
            <Link
              href="/criar"
              className="group inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg w-full md:w-auto md:self-start"
              style={{
                backgroundColor: 'var(--wiz-rose)',
                boxShadow: '0 4px 16px rgba(201,122,142,0.30)',
              }}
            >
              Começar minha surpresa
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRight size={16} />
              </span>
            </Link>

            <p className="text-xs" style={{ color: 'var(--wiz-border)' }}>
              Leva menos de 5 minutos · Sem cartão para começar
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

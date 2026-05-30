'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { PresenteContext, TemplateCallbacks } from '../../../../../lib/presente/context'
import { UNIVERSOS } from '@/lib/universos/universos-dados'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function TelaFim({ ctx, callbacks }: Props) {
  const config = UNIVERSOS[ctx.universo.principal as keyof typeof UNIVERSOS] ?? UNIVERSOS['viagem']
  const [respondido, setRespondido] = useState<'sim' | 'nao' | null>(
    (ctx.extras.proposta.resposta as 'sim' | 'nao' | null) ?? null,
  )

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20 text-center"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        className="max-w-md space-y-8"
      >
        <span className="text-4xl">{config.emoji}</span>

        <h2
          className="text-3xl font-bold leading-tight"
          style={{ color: 'var(--color-text)', fontFamily: 'Dancing Script, cursive' }}
        >
          {config.frases.telaFinal.replace('{{nome}}', ctx.destinatario.nome)}
        </h2>

        {ctx.cartaFinal.texto && (
          <div
            className="rounded-2xl p-6 text-left"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--ori-border)',
              boxShadow: '0 4px 24px rgba(91,46,62,0.06)',
            }}
          >
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>
              {ctx.cartaFinal.texto}
            </p>
            <p className="text-sm font-semibold mt-4 text-right" style={{ color: 'var(--color-text-muted)' }}>
              — {ctx.cartaFinal.assinatura || ctx.criador.nome}
            </p>
          </div>
        )}

        {ctx.extras.proposta.ativo && (
          <div className="space-y-4">
            <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {ctx.extras.proposta.texto}
            </p>
            {respondido ? (
              <p className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                {respondido === 'sim' ? 'Você disse Sim 💕' : 'Resposta registrada 💗'}
              </p>
            ) : (
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => { setRespondido('sim'); callbacks.onAceitar() }}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold transition hover:-translate-y-0.5"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
                >
                  Sim
                </button>
                <button
                  onClick={() => { setRespondido('nao'); callbacks.onRecusar() }}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold transition border"
                  style={{ borderColor: 'var(--ori-border)', color: 'var(--color-text)' }}
                >
                  Ainda não
                </button>
              </div>
            )}
          </div>
        )}

        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Criado com carinho por {ctx.criador.nome}
        </p>
      </motion.div>
    </section>
  )
}

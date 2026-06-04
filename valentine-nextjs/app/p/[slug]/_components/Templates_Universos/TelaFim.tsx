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
  const respostaInicial = ctx.extras.proposta.resposta
  const [respondido, setRespondido] = useState<'sim' | 'nao' | null>(
    respostaInicial === 'sim' || respostaInicial === 'nao' ? respostaInicial : null,
  )
  const [enviando, setEnviando] = useState<'sim' | 'nao' | null>(null)
  const [erro, setErro] = useState(false)

  // Só marca como respondido DEPOIS que o callback persistiu (não-otimista):
  // se a API falhar, mostra o erro e mantém os botões pra tentar de novo.
  async function handleResposta(resposta: 'sim' | 'nao') {
    if (enviando) return
    setEnviando(resposta)
    setErro(false)
    try {
      await (resposta === 'sim' ? callbacks.onAceitar() : callbacks.onRecusar())
      setRespondido(resposta)
    } catch {
      setErro(true)
    } finally {
      setEnviando(null)
    }
  }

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
              <>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => handleResposta('sim')}
                    disabled={enviando !== null}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold transition hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
                    style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}
                  >
                    {enviando === 'sim' ? 'Enviando…' : 'Sim'}
                  </button>
                  <button
                    onClick={() => handleResposta('nao')}
                    disabled={enviando !== null}
                    className="px-6 py-2.5 rounded-xl text-sm font-semibold transition border disabled:opacity-60 disabled:cursor-not-allowed"
                    style={{ borderColor: 'var(--ori-border)', color: 'var(--color-text)' }}
                  >
                    {enviando === 'nao' ? 'Enviando…' : 'Ainda não'}
                  </button>
                </div>
                {erro && (
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    Não consegui registrar sua resposta. Tente de novo.
                  </p>
                )}
              </>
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

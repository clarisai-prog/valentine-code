'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import type { PresenteContext, TemplateCallbacks } from '../../../../../lib/presente/context'
import { UNIVERSOS } from '@/lib/universos/universos-dados'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function Fim({ ctx, callbacks }: Props) {
  const [respondido, setRespondido] = useState(ctx.extras.proposta.jaRespondeu)
  const [escolha, setEscolha] = useState<string | null>(ctx.extras.proposta.resposta)
  const config = UNIVERSOS[ctx.universo.principal as keyof typeof UNIVERSOS] ?? UNIVERSOS['viagem']

  const handleResposta = async (resp: 'sim' | 'nao') => {
    if (respondido) return
    
    setRespondido(true)
    setEscolha(resp)
    
    if (resp === 'sim') {
      await callbacks.onAceitar()
    } else {
      await callbacks.onRecusar()
    }
  }

  return (
    <section className="py-24 px-6 bg-gray-50 flex flex-col items-center justify-center min-h-screen text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-2xl w-full"
      >
        <div className="mb-16">
          <span className="text-5xl mb-6 block">{config.emoji}</span>
          <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-6">
            {config.frases.telaFinal}
          </h2>
          <div className="w-12 h-[1px] bg-gray-300 mx-auto" />
        </div>

        {ctx.cartaFinal.texto && (
          <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100 mb-16 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H14.017C13.4647 8 13.017 8.44772 13.017 9V15C13.017 17.2091 11.2261 19 9.017 19H8.017V21H9.017C12.3307 21 15.017 18.3137 15.017 15V9H18.017V15H15.017C15.017 15.5523 14.5693 16 14.017 16H11.017V18C11.017 19.6569 9.67386 21 8.017 21H14.017Z" />
              </svg>
            </div>
            <p className="text-lg text-gray-700 leading-relaxed font-serif italic mb-8">
              {ctx.cartaFinal.texto}
            </p>
            <p className="text-right font-serif text-xl text-gray-800">
              {ctx.cartaFinal.assinatura || ctx.criador.nome}
            </p>
          </div>
        )}

        {ctx.extras.proposta.ativo && (
          <div className="space-y-8">
            <h3 className="text-2xl font-serif text-gray-900">
              {ctx.extras.proposta.texto}
            </h3>
            
            {!respondido ? (
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => handleResposta('sim')}
                  className="px-12 py-4 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
                >
                  Sim
                </button>
                <button
                  onClick={() => handleResposta('nao')}
                  className="px-12 py-4 bg-white text-gray-900 border border-gray-200 rounded-full font-medium hover:bg-gray-50 transition-colors"
                >
                  Ainda não
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 bg-green-50 text-green-800 rounded-2xl border border-green-100 font-medium"
              >
                {escolha === 'sim' ? '❤️ Resposta enviada com sucesso!' : 'Sua resposta foi registrada.'}
              </motion.div>
            )}
          </div>
        )}

        <div className="mt-24 pt-12 border-t border-gray-100">
          <p className="text-xs text-gray-400 uppercase tracking-[0.4em]">
            Criado com carinho por {ctx.criador.nome}
          </p>
        </div>
      </motion.div>
    </section>
  )
}

'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import TypewriterText from '@/components/shared/TypewriterText'

interface Props {
  ctx: PresenteContext
}

export default function Carta({ ctx }: Props) {
  // Sempre aparece
  return (
    <section className="py-24 px-6 bg-white flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="max-w-2xl w-full bg-[#fdfdfd] border border-gray-100 p-8 md:p-16 shadow-sm relative"
      >
        {/* Detalhe decorativo de carta */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-100 via-blue-100 to-red-100" />
        
        <div className="mb-12">
          <span className="text-xs uppercase tracking-[0.3em] text-gray-400 font-semibold block mb-2">
            Uma mensagem especial
          </span>
          <div className="w-8 h-[1px] bg-gray-200" />
        </div>

        <div className="prose prose-gray max-w-none">
          <div className="text-lg md:text-xl text-gray-700 leading-relaxed font-serif min-h-[200px]">
            <TypewriterText text={ctx.carta.texto} speed={30} delay={500} />
          </div>
        </div>

        <div className="mt-16 text-right">
          <p className="font-serif text-xl text-gray-800 italic">
            {ctx.carta.assinatura || ctx.criador.nome}
          </p>
        </div>
      </motion.div>
    </section>
  )
}

'use client'

import { motion } from 'framer-motion'

interface Props {
  /** URL do SVG da Conexão Celestial (gerado no servidor; ver /api/mapa-estrelas).
   *  Vem por prop a partir do unlock — NÃO pelo normalize (evita conflito de schema). */
  conexaoUrl?: string | null
}

/**
 * Conexão Celestial — dois discos de céu real (um por signo do casal) + Via Láctea.
 * Gerada server-side (lib/astro/renderConnectionSky) e exibida aqui como imagem.
 * Auto-gated: só aparece quando a URL existe (add-on Céu Estelar ativo + gerada).
 */
export default function TelaConexaoCelestial({ conexaoUrl }: Props) {
  if (!conexaoUrl) return null

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20 text-center"
      style={{ backgroundColor: '#0d0d0f' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        className="max-w-3xl w-full"
      >
        {/* PNG transparente (2 discos flutuam, sem caixa) — ver /api/mapa-estrelas */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={conexaoUrl}
          alt="Conexão celestial — as constelações dos signos do casal"
          className="w-full"
        />
      </motion.div>
    </section>
  )
}

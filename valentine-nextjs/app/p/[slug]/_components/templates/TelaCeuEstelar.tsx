'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { resolverTema } from '@/lib/tema'

interface Props {
  ctx: PresenteContext
}

function fmtData(iso: string | null): string | null {
  if (!iso) return null
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * Céu Estelar (add-on). Mostra o mapa das estrelas da data em que tudo começou.
 * `starUrl` agora é um SVG vetorial gerado por nós (inclui a fase da lua e a
 * constelação do signo) — ver lib/astro/renderSkySvg + /api/mapa-estrelas.
 * `moonUrl` é fallback legado (presentes da AstronomyAPI, antes da migração F4).
 * Auto-gated: só aparece com `addon_ceu_estelar` ativo e imagem já gerada
 * (ver normalize → extras.mapaEstrelas).
 */
export default function TelaCeuEstelar({ ctx }: Props) {
  const { ativo, data, starUrl, moonUrl } = ctx.extras.mapaEstrelas
  if (!ativo || !starUrl) return null
  const tema = resolverTema(ctx.universo?.principal)

  const dataFmt = fmtData(data)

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
        className="max-w-md w-full space-y-6"
      >
        <h2
          className="text-3xl font-bold leading-tight"
          style={{ color: '#ffffff', fontFamily: tema.fonteTitulo }}
        >
          {tema.labels.ceuEstelar}
        </h2>
        {dataFmt && (
          <p className="text-sm" style={{ color: '#ffffff90' }}>{dataFmt}</p>
        )}

        {/* PNG transparente (disco flutua, sem caixa) — ver /api/mapa-estrelas */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={starUrl}
          alt="Mapa das estrelas da noite em que vocês se conheceram"
          className="w-full"
        />

        {moonUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={moonUrl} alt="Fase da lua" className="w-40 mx-auto" />
        )}

        <p className="text-xs" style={{ color: '#ffffff60' }}>
          {tema.labels.ceuEstelarDescricao}
        </p>
      </motion.div>
    </section>
  )
}

'use client'

// Polaroid do céu (Ato 2) — gancho emocional do mapa estelar.
// Busca o SVG da rota leve /api/mapa-estrelas/preview (motor real, sem gate/Storage).
// "Só o céu + legenda": foto opaca emoldurada como objeto físico, flutuando sobre o fundo vivo.
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface Props {
  /** cidade do encontro (subtítulo da legenda; vazio → fallback São Paulo no servidor) */
  cidade: string
  /** data do marco zero, YYYY-MM-DD */
  dataISO: string
  /** signo do destinatário em PT (destaca a constelação) */
  signo?: string
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
function fmtDataExtenso(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return y && m && d ? `${d} de ${MESES[m - 1]} de ${y}` : ''
}

export default function MapaPolaroid({ cidade, dataISO, signo }: Props) {
  const reduce = useReducedMotion()
  const [loaded, setLoaded] = useState(false)
  const [erro, setErro] = useState(false)

  if (!dataISO || erro) return null

  const params = new URLSearchParams({ data: dataISO })
  if (cidade) params.set('cidade', cidade)
  if (signo) params.set('signo', signo)
  const url = `/api/mapa-estrelas/preview?${params.toString()}`

  const legenda = `O céu de ${cidade.trim() || 'vocês'} · ${fmtDataExtenso(dataISO)}`

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-2 py-3"
    >
      <p className="text-xs italic" style={{ color: 'var(--wiz-muted)', fontFamily: 'Georgia, serif' }}>
        Olha como o céu estava naquela noite ✨
      </p>

      {/* Polaroid: moldura creme-branca + sombra premium + flutuação sutil em loop. */}
      <motion.div
        animate={reduce ? undefined : { y: [0, -6, 0], rotate: [-1.4, -0.6, -1.4] }}
        transition={reduce ? undefined : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: 220,
          background: 'linear-gradient(155deg, #fffefc 0%, #f6efe5 100%)',
          padding: '10px 10px 0',
          borderRadius: 3,
          boxShadow: '0 24px 46px -16px rgba(58,26,38,0.40), 0 6px 14px rgba(58,26,38,0.14)',
        }}
      >
        {/* A foto: enquanto carrega, o fundo escuro segura o lugar; o céu surge em fade. */}
        <div style={{ aspectRatio: '1000 / 1090', overflow: 'hidden', borderRadius: 2, background: '#0c0c12' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={legenda}
            onLoad={() => setLoaded(true)}
            onError={() => setErro(true)}
            style={{ width: '100%', display: 'block', opacity: loaded ? 1 : 0, transition: 'opacity 0.6s ease' }}
          />
        </div>
        <div style={{ padding: '10px 4px 12px', textAlign: 'center', fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 11.5, color: '#4B1C32', letterSpacing: 0.2 }}>
          {legenda}
        </div>
      </motion.div>
    </motion.div>
  )
}

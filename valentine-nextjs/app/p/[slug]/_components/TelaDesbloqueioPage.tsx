'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { PresenteContext } from '../../../../lib/presente/context'
import { normalizePresente } from '@/lib/presente/normalize'
import TemplateRouter from './templateRouter'
import { UNIVERSOS } from '@/lib/universos/universos-dados'

interface Props {
  linkHash: string
  teaser?: {
    nome_criador: string
    nome_destinatario: string
    config_universo: { universo_principal?: string } | null
  } | null
}

// Extrai a URL da Conexão Celestial do mapa_estrelas_url (JSON {stars, conexao, ...}).
// Feito aqui (não no normalize) p/ não conflitar com o branch de schema.
function parseConexaoUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  try {
    const p = JSON.parse(raw) as { conexao?: unknown }
    return typeof p?.conexao === 'string' ? p.conexao : null
  } catch {
    return null
  }
}

export default function TelaDesbloqueioPage({ linkHash, teaser }: Props) {
  const [codigo, setCodigo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ctx, setCtx] = useState<PresenteContext | null>(null)
  const [presenteId, setPresenteId] = useState<string | null>(null)
  const [conexaoUrl, setConexaoUrl] = useState<string | null>(null)

  const universoKey = (teaser?.config_universo?.universo_principal ?? 'viagem') as keyof typeof UNIVERSOS
  const config = UNIVERSOS[universoKey] ?? UNIVERSOS['viagem']

  async function handleUnlock() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/presente/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ link_hash: linkHash, codigo: codigo.trim() }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error?.message ?? 'Código incorreto ou link expirado.')
        return
      }
      const { ctx: parsed } = normalizePresente(json)
      setPresenteId((json?.presente?.id as string) ?? null)
      setConexaoUrl(parseConexaoUrl(json?.presente?.mapa_estrelas_url))
      setCtx(parsed)
    } catch {
      setError('Erro ao acessar o presente. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  // Registra a resposta da proposta (Momento Final). link_hash prova posse do link.
  async function responderProposta(resposta: 'sim' | 'nao') {
    if (!presenteId) return
    try {
      await fetch(`/api/proposta/${presenteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resposta, link_hash: linkHash }),
      })
    } catch {
      /* feedback é otimista na TelaFim; falha de rede não bloqueia a experiência */
    }
  }

  if (ctx) {
    return (
      <TemplateRouter
        ctx={ctx}
        conexaoUrl={conexaoUrl}
        callbacks={{
          onAceitar: () => responderProposta('sim'),
          onRecusar: () => responderProposta('nao'),
          onResponderPergunta: async () => {},
        }}
      />
    )
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-sm text-center space-y-8 z-10"
      >
        <div className="space-y-2">
          <span className="text-4xl">{config.emoji}</span>
          <h1
            className="text-2xl font-bold leading-tight"
            style={{ color: 'var(--color-text)', fontFamily: 'Dancing Script, cursive' }}
          >
            Uma surpresa especial
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            {teaser?.nome_criador ?? 'Alguém especial'} preparou uma experiência única para{' '}
            <strong style={{ color: 'var(--color-text)' }}>{teaser?.nome_destinatario ?? 'você'}</strong>.
          </p>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Digite o código de acesso"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-center text-sm border outline-none transition-all"
            style={{
              backgroundColor: 'var(--color-surface-container)',
              borderColor: 'var(--ori-border)',
              color: 'var(--color-text)',
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleUnlock() }}
          />

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-sm text-red-500"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            onClick={handleUnlock}
            disabled={loading || codigo.length < 4}
            className="w-full rounded-xl py-3 text-sm font-semibold transition disabled:opacity-40"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
            }}
          >
            {loading ? 'Abrindo surpresa…' : 'Desbloquear presente'}
          </button>
        </div>

        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          O código foi enviado separadamente para manter a surpresa.
        </p>
      </motion.div>
    </div>
  )
}

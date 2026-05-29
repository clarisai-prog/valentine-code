'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { PresenteContext } from '../../../../lib/presente/context'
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

export default function TelaDesbloqueioPage({ linkHash, teaser }: Props) {
  const [codigo, setCodigo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ctx, setCtx] = useState<PresenteContext | null>(null)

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
      const parsed = apiToContext(json)
      setCtx(parsed)
    } catch {
      setError('Erro ao acessar o presente. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (ctx) {
    return (
      <TemplateRouter
        ctx={ctx}
        callbacks={{
          onAceitar: async () => {},
          onRecusar: async () => {},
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

// Converte resposta da API /api/presente/unlock em PresenteContext
function apiToContext(json: unknown): PresenteContext {
  const data = json as Record<string, unknown>
  const presente = data.presente as Record<string, unknown>
  const fotos = (data.fotos as Array<Record<string, unknown>>) ?? []
  const playlist = (data.playlist as Array<Record<string, unknown>>) ?? []
  const linhaTempo = (data.linha_tempo as Array<Record<string, unknown>>) ?? []
  const conquistas = (data.conquistas as Array<Record<string, unknown>>) ?? []
  const proposta = data.proposta as Record<string, unknown> | null

  return {
    criador: { nome: String(presente.nome_criador ?? ''), nascDiaMes: null },
    destinatario: { nome: String(presente.nome_destinatario ?? ''), apelido: null },
    universo: {
      principal: String((presente.config_universo as Record<string, unknown> | null)?.universo_principal ?? 'viagem'),
      personalidades: [],
      hobbies: [],
    },
    historia: {
      marcaZero: String(presente.marco_zero_data ?? new Date().toISOString()),
      dataEntrega: null,
      comoConheceram: String(presente.como_conheceram ?? ''),
      cidade: String(presente.cidade_encontro ?? ''),
      momentoTipo: null,
    },
    carta: {
      texto: String(presente.carta_abertura_texto ?? presente.carta_texto ?? ''),
      assinatura: String(presente.carta_abertura_assinatura ?? presente.carta_assinatura ?? ''),
    },
    cartaFinal: {
      texto: String(presente.carta_final_texto ?? ''),
      assinatura: String(presente.carta_final_assinatura ?? presente.carta_assinatura ?? ''),
    },
    galeria: { fotos: fotos.map((f) => String(f.url_storage ?? '')).filter(Boolean) },
    playlist: {
      items: playlist.map((m) => ({
        titulo: String(m.titulo ?? ''),
        artista: String(m.artista ?? ''),
        urlOriginal: '',
      })),
    },
    flipCards: [],
    linhaTempo: linhaTempo.map((m) => ({
      titulo: String(m.titulo ?? ''),
      data: String(m.data ?? ''),
      icone: m.icone ? String(m.icone) : null,
    })),
    conquistas: conquistas.map((c) => ({
      titulo: String(c.titulo ?? ''),
      descricao: String(c.descricao ?? ''),
      icone: c.icone ? String(c.icone) : null,
    })),
    extras: {
      destino: { ativo: false, signoCriador: null, signoDestinatario: null },
      mapaEstrelas: { ativo: false, data: null },
      jogo: { ativo: false },
      proposta: {
        ativo: !!proposta,
        texto: proposta?.texto ? String(proposta.texto) : null,
        tipo: (proposta?.tipo as 'sim_nao' | 'pergunta_personalizada') ?? 'sim_nao',
        jaRespondeu: false,
        resposta: null,
      },
      momentoFinal: { ativo: false },
    },
    meta: {
      versao: 'v2',
      hash: String(presente.link_hash ?? ''),
      criadoEm: String(presente.created_at ?? new Date().toISOString()),
    },
  }
}

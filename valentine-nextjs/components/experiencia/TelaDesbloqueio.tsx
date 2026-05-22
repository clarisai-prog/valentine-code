'use client'

import { useState } from 'react'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import { cn } from '@/lib/utils'

interface Props {
  linkHash: string
  nomeDestinatario: string
  universoId: string | null
  onUnlock: (data: unknown) => void
}

export default function TelaDesbloqueio({ linkHash, nomeDestinatario, universoId, onUnlock }: Props) {
  const [fase, setFase] = useState<'teaser' | 'codigo'>('teaser')
  const [codigo, setCodigo] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [tentativas, setTentativas] = useState(0)

  const universo = universoId ? UNIVERSOS[universoId as UniversoId] : null
  const bgColor = universo?.paleta.background ?? '#0d0d0f'
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  async function verificarCodigo() {
    if (!codigo.trim()) {
      setErro('Insira o código para continuar.')
      return
    }
    setLoading(true)
    setErro(null)
    try {
      const res = await fetch('/api/presente/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ link_hash: linkHash, codigo: codigo.trim().toUpperCase() }),
      })
      const json = await res.json()
      if (!res.ok) {
        const novasTentativas = tentativas + 1
        setTentativas(novasTentativas)
        if (json.error === 'codigo_incorreto' || json.code === 'FORBIDDEN') {
          setErro(novasTentativas >= 3
            ? 'Muitas tentativas. Aguarde alguns minutos.'
            : 'Código incorreto. Tente novamente.')
        } else if (json.error === 'link_expirado' || json.code === 'FORBIDDEN') {
          setErro('Esse presente expirou.')
        } else {
          setErro('Esse link não existe ou foi removido.')
        }
        return
      }
      onUnlock(json)
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden"
      style={{ background: bgColor }}
    >
      {/* Partículas decorativas */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full opacity-20 animate-pulse"
            style={{
              background: primaryColor,
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.4}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-sm text-center space-y-8">
        {/* Logo */}
        <p className="text-xs text-white/30 tracking-widest uppercase">Espaço AmOri</p>

        {/* Ori placeholder */}
        <div
          className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-4xl shadow-xl"
          style={{ background: `${primaryColor}20`, border: `2px solid ${primaryColor}40` }}
        >
          {universo?.ori.capa ?? '✦'}
        </div>

        {fase === 'teaser' ? (
          <>
            <div className="space-y-3">
              <p className="text-white/50 text-sm">Uma surpresa foi preparada para você,</p>
              <p className="text-2xl font-bold text-white">✨ {nomeDestinatario} ✨</p>
              <p className="text-white/40 text-sm italic">
                &ldquo;Eu guardei cada detalhe com cuidado. Pronto para descobrir?&rdquo;
              </p>
            </div>

            <button
              onClick={() => setFase('codigo')}
              className="w-full py-4 rounded-2xl font-semibold text-white text-lg transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg"
              style={{ background: primaryColor, boxShadow: `0 8px 30px ${primaryColor}40` }}
            >
              Abrir meu presente
            </button>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-white/70 text-base">Para abrir, insira o código</p>
              <p className="text-white/40 text-sm">que você recebeu de quem enviou</p>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                inputMode="text"
                autoCapitalize="characters"
                placeholder="AMOR2024"
                maxLength={12}
                value={codigo}
                onChange={(e) => {
                  setCodigo(e.target.value.toUpperCase())
                  setErro(null)
                }}
                onKeyDown={(e) => e.key === 'Enter' && verificarCodigo()}
                className={cn(
                  'w-full bg-white/5 border rounded-2xl px-6 py-4 text-white text-center text-2xl tracking-widest font-mono placeholder-white/20 focus:outline-none transition',
                  erro ? 'border-red-400/60 animate-shake' : 'border-white/10 focus:border-white/30'
                )}
              />

              {erro && (
                <p className="text-sm text-red-400 text-center">{erro}</p>
              )}

              <button
                onClick={verificarCodigo}
                disabled={loading || tentativas >= 3}
                className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
                style={{ background: primaryColor, boxShadow: `0 8px 30px ${primaryColor}40` }}
              >
                {loading ? 'Verificando…' : 'Entrar'}
              </button>
            </div>

            <p className="text-xs text-white/25">
              Não sabe o código? Peça para quem enviou o link.
            </p>

            <button
              onClick={() => setFase('teaser')}
              className="text-xs text-white/30 hover:text-white/50 transition"
            >
              ← Voltar
            </button>
          </>
        )}
      </div>
    </div>
  )
}
